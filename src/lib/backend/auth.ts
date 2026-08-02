import { hashPassword, randomToken, verifyPassword, type PasswordRecord } from './crypto';
import { read, write, remove } from './store';
import { handleSchema, signInSchema, signUpSchema, type SignInInput, type SignUpInput } from './schemas';

// Accounts live in this browser only. See docs/SECURITY.md for what that does
// and does not buy you, and what changes when a real backend is plugged in.

export type Plan = 'free' | 'pro';

// Two separate identities on purpose:
//   name   is the display name, changed as often as you like
//   handle is the farm identifier shown in the marketplace, unique and with a
//          hard limit on renames so buyers can rely on it
export interface User {
  id: string;
  name: string;
  email: string;
  handle: string | null;
  handleChangesLeft: number;
  plan: Plan;
  createdAt: string;
}

export const HANDLE_CHANGE_ALLOWANCE = 2;

interface StoredUser extends User {
  password: PasswordRecord;
}

interface Session {
  token: string;
  userId: string;
  expiresAt: number;
}

interface Throttle {
  failures: number;
  lockedUntil: number;
}

const SESSION_DAYS = 7;
const MAX_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

const usersKey = 'users';
const sessionKey = 'session';
const throttleKey = 'login-throttle';

const loadUsers = () => read<StoredUser[]>(usersKey, []);
const saveUsers = (users: StoredUser[]) => write(usersKey, users);

const publicUser = ({ password, ...rest }: StoredUser): User => rest;

export class AuthError extends Error {
  field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.name = 'AuthError';
    this.field = field;
  }
}

// ---- login throttling -------------------------------------------------------

const loadThrottle = () => read<Record<string, Throttle>>(throttleKey, {});

const throttleFor = (email: string) => loadThrottle()[email];

const recordFailure = (email: string) => {
  const all = loadThrottle();
  const current = all[email] ?? { failures: 0, lockedUntil: 0 };
  current.failures += 1;
  if (current.failures >= MAX_FAILURES) {
    current.lockedUntil = Date.now() + LOCKOUT_MS;
    current.failures = 0;
  }
  all[email] = current;
  write(throttleKey, all);
};

const clearFailures = (email: string) => {
  const all = loadThrottle();
  delete all[email];
  write(throttleKey, all);
};

export const lockoutRemainingMs = (email: string) => {
  const entry = throttleFor(email.trim().toLowerCase());
  if (!entry) return 0;
  return Math.max(0, entry.lockedUntil - Date.now());
};

// ---- session ----------------------------------------------------------------

const startSession = (userId: string) => {
  const session: Session = {
    token: randomToken(32),
    userId,
    expiresAt: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  };
  write(sessionKey, session);
  return session;
};

export const currentUser = (): User | null => {
  const session = read<Session | null>(sessionKey, null);
  if (!session) return null;

  if (session.expiresAt <= Date.now()) {
    remove(sessionKey);
    return null;
  }

  const found = loadUsers().find((u) => u.id === session.userId);
  if (!found) {
    // The account is gone, so the token should not keep working.
    remove(sessionKey);
    return null;
  }

  return publicUser(found);
};

export const signOut = () => remove(sessionKey);

// ---- registration and login -------------------------------------------------

export const signUp = async (input: SignUpInput): Promise<User> => {
  const parsed = signUpSchema.parse(input);
  const users = loadUsers();

  if (users.some((u) => u.email === parsed.email)) {
    throw new AuthError('อีเมลนี้ถูกใช้งานแล้ว', 'email');
  }

  const user: StoredUser = {
    id: randomToken(16),
    name: parsed.name,
    email: parsed.email,
    // Picked on the next screen, so the sign up form stays short.
    handle: null,
    handleChangesLeft: HANDLE_CHANGE_ALLOWANCE,
    plan: 'free',
    createdAt: new Date().toISOString(),
    password: await hashPassword(parsed.password),
  };

  saveUsers([...users, user]);
  startSession(user.id);
  return publicUser(user);
};

export const signIn = async (input: SignInInput): Promise<User> => {
  const parsed = signInSchema.parse(input);

  const waiting = lockoutRemainingMs(parsed.email);
  if (waiting > 0) {
    const minutes = Math.ceil(waiting / 60000);
    throw new AuthError(`ลองผิดหลายครั้งเกินไป กรุณารออีก ${minutes} นาที`);
  }

  const found = loadUsers().find((u) => u.email === parsed.email);

  // Hash even when the email is unknown, so a missing account and a wrong
  // password take about the same time and the message stays identical.
  const record: PasswordRecord = found?.password ?? {
    algorithm: 'PBKDF2-SHA256',
    iterations: 210_000,
    salt: 'AAAAAAAAAAAAAAAAAAAAAA==',
    hash: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
  };
  const ok = await verifyPassword(parsed.password, record);

  if (!found || !ok) {
    recordFailure(parsed.email);
    throw new AuthError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  }

  clearFailures(parsed.email);
  startSession(found.id);
  return publicUser(found);
};

// ---- profile ----------------------------------------------------------------

export const updateUser = (userId: string, patch: Partial<Pick<User, 'name' | 'plan'>>) => {
  const users = loadUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError('ไม่พบบัญชีผู้ใช้');

  users[index] = { ...users[index], ...patch };
  saveUsers(users);
  return publicUser(users[index]);
};

export const changePassword = async (userId: string, currentPassword: string, nextPassword: string) => {
  const users = loadUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError('ไม่พบบัญชีผู้ใช้');

  const ok = await verifyPassword(currentPassword, users[index].password);
  if (!ok) throw new AuthError('รหัสผ่านปัจจุบันไม่ถูกต้อง', 'currentPassword');

  users[index] = { ...users[index], password: await hashPassword(nextPassword) };
  saveUsers(users);

  // Any other tab holding the old session should be pushed back to the login
  // screen, so replace the token rather than keeping it alive.
  startSession(userId);
};

export const handleIsAvailable = (handle: string, exceptUserId?: string) => {
  const parsed = handleSchema.safeParse(handle);
  if (!parsed.success) return false;
  return !loadUsers().some((u) => u.handle === parsed.data && u.id !== exceptUserId);
};

// Used once at sign up, when there is no handle yet and nothing to spend.
export const claimHandle = (userId: string, handle: string) => {
  const parsed = handleSchema.parse(handle);
  const users = loadUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError('ไม่พบบัญชีผู้ใช้');
  if (users[index].handle) throw new AuthError('บัญชีนี้มีชื่อฟาร์มแล้ว');

  if (users.some((u) => u.handle === parsed)) {
    throw new AuthError('ชื่อฟาร์มนี้มีคนใช้แล้ว', 'handle');
  }

  users[index] = { ...users[index], handle: parsed };
  saveUsers(users);
  return publicUser(users[index]);
};

// Renaming costs one of a small, fixed number of changes. Buyers in the market
// identify a grower by this, so it cannot be a free-for-all.
export const changeHandle = (userId: string, handle: string) => {
  const parsed = handleSchema.parse(handle);
  const users = loadUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new AuthError('ไม่พบบัญชีผู้ใช้');

  const user = users[index];
  if (user.handle === parsed) throw new AuthError('เป็นชื่อเดิมอยู่แล้ว', 'handle');
  if (user.handleChangesLeft <= 0) {
    throw new AuthError('คุณเปลี่ยนชื่อฟาร์มครบจำนวนครั้งที่กำหนดแล้ว', 'handle');
  }
  if (users.some((u) => u.handle === parsed && u.id !== userId)) {
    throw new AuthError('ชื่อฟาร์มนี้มีคนใช้แล้ว', 'handle');
  }

  users[index] = { ...user, handle: parsed, handleChangesLeft: user.handleChangesLeft - 1 };
  saveUsers(users);
  return publicUser(users[index]);
};

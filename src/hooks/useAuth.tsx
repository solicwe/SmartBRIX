import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  currentUser,
  signIn as backendSignIn,
  signOut as backendSignOut,
  signUp as backendSignUp,
  claimHandle as backendClaimHandle,
  changeHandle as backendChangeHandle,
  updateUser,
  type User,
} from '@/lib/backend/auth';
import { getSubscription, type Subscription } from '@/lib/backend/billing';
import type { SignInInput, SignUpInput } from '@/lib/backend/schemas';

interface AuthContextValue {
  user: User | null;
  subscription: Subscription | null;
  loading: boolean;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => void;
  updateProfile: (patch: { name?: string }) => void;
  claimHandle: (handle: string) => void;
  changeHandle: (handle: string) => void;
  refresh: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    const found = currentUser();
    setUser(found);
    setSubscription(found ? getSubscription(found.id) : null);
  }, []);

  useEffect(() => {
    refresh();
    setLoading(false);
  }, [refresh]);

  // Signing out in one tab should not leave another tab sitting on the
  // dashboard, so follow changes to our own storage keys.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key?.startsWith('smartbrix.')) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  const signIn = useCallback(async (input: SignInInput) => {
    await backendSignIn(input);
    refresh();
  }, [refresh]);

  const signUp = useCallback(async (input: SignUpInput) => {
    await backendSignUp(input);
    refresh();
  }, [refresh]);

  const signOut = useCallback(() => {
    backendSignOut();
    refresh();
  }, [refresh]);

  const updateProfile = useCallback((patch: { name?: string }) => {
    if (!user) return;
    updateUser(user.id, patch);
    refresh();
  }, [user, refresh]);

  const claimHandle = useCallback((handle: string) => {
    if (!user) return;
    backendClaimHandle(user.id, handle);
    refresh();
  }, [user, refresh]);

  const changeHandle = useCallback((handle: string) => {
    if (!user) return;
    backendChangeHandle(user.id, handle);
    refresh();
  }, [user, refresh]);

  const value = useMemo(
    () => ({
      user, subscription, loading, signIn, signUp, signOut,
      updateProfile, claimHandle, changeHandle, refresh,
    }),
    [user, subscription, loading, signIn, signUp, signOut,
     updateProfile, claimHandle, changeHandle, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

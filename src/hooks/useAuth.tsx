import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  currentUser,
  signIn as backendSignIn,
  signOut as backendSignOut,
  signUp as backendSignUp,
  claimHandle as backendClaimHandle,
  changeHandle as backendChangeHandle,
  handleIsAvailable,
  updateUser,
  type User,
} from '@/lib/backend/auth';
import { randomToken } from '@/lib/backend/crypto';
import { saveListing, saveShop, shopOf } from '@/lib/backend/market';
import { getSubscription, type Subscription } from '@/lib/backend/billing';
import type { SignInInput, SignUpInput } from '@/lib/backend/schemas';

interface AuthContextValue {
  user: User | null;
  subscription: Subscription | null;
  loading: boolean;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => void;
  // One tap into a ready demo farm, for showing the app to people.
  startDemo: () => Promise<void>;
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

  const startDemo = useCallback(async () => {
    // The demo account lives only in this browser, so its password is made
    // here on first use and kept next to it, rather than written in the source.
    const passKey = 'smartbrix.demo-pass';
    let password = localStorage.getItem(passKey);
    if (!password) {
      password = `Demo-${randomToken(16)}-1`;
      localStorage.setItem(passKey, password);
    }
    const demo = { name: 'Demo Farm', email: 'demo@smartbrix.test', password };
    let signedIn;
    try {
      signedIn = await backendSignIn({ email: demo.email, password: demo.password });
    } catch {
      signedIn = await backendSignUp(demo);
    }
    if (!signedIn.handle) {
      // Another demo account may already own the name on this browser.
      const free = ['demo_farm', 'demo_farm_2', 'demo_farm_3'].find((h) => handleIsAvailable(h));
      backendClaimHandle(signedIn.id, free ?? `demo_${Date.now().toString(36)}`);
    }
    localStorage.setItem(`smartbrix.onboarded.${signedIn.id}`, 'true');
    // The demo farm also runs a small shop, so the seller side has something to show.
    if (!shopOf(signedIn.id)) {
      const names = ['Demo Farm Shop', 'Demo Farm Shop 2', `Demo Farm ${Date.now().toString(36)}`];
      for (const name of names) {
        try {
          saveShop(signedIn.id, { name, logo: '🍈', description: 'ฟาร์มสาธิตของ SmartBrix ปลูกเมลอนในโรงเรือน', province: 'นครปฐม' });
          break;
        } catch {
          // Name taken by another demo account on this browser; try the next.
        }
      }
      saveListing(signedIn.id, {
        name: 'เมลอนหวาน 15 Brix สูตรโรงเรือน',
        description: 'สูตรที่ใช้ในฟาร์มสาธิต ลดน้ำช่วงสุดท้ายก่อนเก็บ 10 วัน',
        crop: 'melon',
        price: 79,
        targetBrix: 15,
        stressLevel: 60,
        moistureTarget: 40,
        published: true,
      });
    }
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
      user, subscription, loading, signIn, signUp, signOut, startDemo,
      updateProfile, claimHandle, changeHandle, refresh,
    }),
    [user, subscription, loading, signIn, signUp, signOut, startDemo,
     updateProfile, claimHandle, changeHandle, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

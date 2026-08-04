import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export interface AppUser {
  id: string;
  email: string;
  displayName?: string;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  continueAsDemo: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_USER_KEY = 'forkful_demo_user_v1';

function getStoredDemoUser(): AppUser | null {
  try {
    const value = localStorage.getItem(DEMO_USER_KEY);
    return value ? JSON.parse(value) as AppUser : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(() =>
    isSupabaseConfigured ? null : getStoredDemoUser(),
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const authUser = data.session?.user;
      setUser(authUser ? {
        id: authUser.id,
        email: authUser.email ?? '',
        displayName: authUser.user_metadata.display_name as string | undefined,
      } : null);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user;
      setUser(authUser ? {
        id: authUser.id,
        email: authUser.email ?? '',
        displayName: authUser.user_metadata.display_name as string | undefined,
      } : null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      const demoUser = { id: 'demo-user', email, displayName: 'Demo Chef' };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    if (!supabase) {
      const demoUser = { id: 'demo-user', email, displayName: displayName || 'Demo Chef' };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (error) throw error;
  }, []);

  const continueAsDemo = useCallback(() => {
    const demoUser = { id: 'demo-user', email: 'demo@forkful.local', displayName: 'Demo Chef' };
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } else {
      localStorage.removeItem(DEMO_USER_KEY);
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    isDemoMode: !isSupabaseConfigured,
    signIn,
    signUp,
    continueAsDemo,
    signOut,
  }), [continueAsDemo, loading, signIn, signOut, signUp, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}

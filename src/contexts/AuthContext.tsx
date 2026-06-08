import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { User, Session } from '@supabase/supabase-js';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const HARDCODED_ADMINS = [
  'venuvenuv696@gmail.com',
  'venuvvenuv696@gmail.com',
  'official.layerfabix@gmail.com'
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  // STEP 1: Auth listener - ONLY sets user/session, never queries database
  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        console.log('Auth event:', event, newSession?.user?.email);
        setSession(newSession);
        setUser(newSession?.user ?? null);
        if (!newSession?.user) {
          setIsAdmin(false);
        }
        setLoading(false);
      }
    );

    subscriptionRef.current = subscription;

    supabase.auth.getSession()
      .then(({ data: { session: initialSession } }) => {
        setSession(initialSession);
        setUser(initialSession?.user ?? null);
        setLoading(false);
      })
      .catch((err) => {
        console.warn('Supabase auth session fetch failed (possibly offline or sandboxed):', err);
        setLoading(false);
      });

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
        subscriptionRef.current = null;
      }
    };
  }, []);

  // STEP 2: Admin check - runs SEPARATELY after user is set, never inside auth callback
  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    const isHardcoded = HARDCODED_ADMINS.includes(user.email?.toLowerCase() || '');
    if (isHardcoded) {
      setIsAdmin(true);
      return;
    }

    const checkRole = async () => {
      if (!supabase) return;
      try {
        const { data } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();
        setIsAdmin(data?.role === 'admin');
      } catch (e) {
        console.warn('Admin check failed:', e);
        setIsAdmin(false);
      }
    };

    checkRole();
  }, [user?.id]);

  const signOut = async () => {
    if (!supabase) return;
    try {
      setSession(null);
      setUser(null);
      setIsAdmin(false);
      await supabase.auth.signOut();
      toast.success('👋 Goodbye!', {
        description: 'You have been logged out safely',
        duration: 3000
      });
    } catch (error: any) {
      setSession(null);
      setUser(null);
      setIsAdmin(false);
      toast.success('👋 Goodbye!', {
        description: 'You have been logged out safely',
        duration: 3000
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

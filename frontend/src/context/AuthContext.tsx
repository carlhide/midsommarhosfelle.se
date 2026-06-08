import { createContext, useContext, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { Profile } from '../types/database';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updatePassword: (newPassword: string) => Promise<{ error: Error | null }>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user for testing (bypass Supabase auth)
const MOCK_USER: User = {
  id: '00000000-0000-0000-0000-000000000000',
  email: 'admin@midsommar.local',
  role: 'authenticated',
  aud: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
} as unknown as User;

const MOCK_PROFILE: Profile = {
  id: '00000000-0000-0000-0000-000000000000',
  email: 'admin@midsommar.local',
  display_name: 'Admin',
  avatar_url: null,
  role: 'admin',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(false);

  // Always return mock admin user (bypass auth for testing)
  const signUp = async () => ({ error: null });
  const signIn = async () => ({ error: null });
  const signOut = async () => {};
  const updatePassword = async () => ({ error: null });
  const updateProfile = async () => ({ error: null });
  const refreshProfile = async () => {};

  return (
    <AuthContext.Provider
      value={{
        user: MOCK_USER,
        profile: MOCK_PROFILE,
        session: null,
        loading,
        signUp,
        signIn,
        signOut,
        updatePassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth måste användas inom AuthProvider');
  return context;
}
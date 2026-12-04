import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { apiRequest } from '../services/api';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  refreshProfile: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const syncProfile = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    try {
      // Verify token with backend, check admin phone claim, and retrieve/create Firestore profile
      const data = await apiRequest<{ profile: UserProfile; isAdmin: boolean }>(
        '/auth/session',
        { method: 'POST' }
      );
      setProfile(data.profile);
      setIsAdmin(data.isAdmin);
    } catch {
      // Fallback to token claims if backend is temporarily unreachable
      const tokenResult = await firebaseUser.getIdTokenResult();
      const claimAdmin = tokenResult.claims?.role === 'admin';
      setIsAdmin(claimAdmin);
      setProfile({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'JM Client',
        phoneNumber: firebaseUser.phoneNumber || '',
        email: firebaseUser.email || '',
        address: '',
        city: '',
        state: '',
        photoURL: firebaseUser.photoURL || '',
        role: claimAdmin ? 'admin' : 'client',
      });
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await syncProfile(firebaseUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [syncProfile]);

  const refreshProfile = useCallback(async () => {
    await syncProfile(user);
  }, [syncProfile, user]);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, isAdmin, loading, refreshProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

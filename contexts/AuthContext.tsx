// Authentication Context for Firebase Auth
import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '@/services/firebaseConfig';
import { DatabaseService } from '@/services/databaseService';
import { User } from '@/types/user';

const GUEST_USER_ID_KEY = '@guest_user_id';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signInAsGuest: (name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('Setting up auth state listener');
    
    // Add a timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      console.log('Auth timeout reached, setting loading to false');
      setLoading(false);
    }, 5000); // 5 second timeout
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Auth state changed:', { firebaseUser: !!firebaseUser, uid: firebaseUser?.uid });
      clearTimeout(timeout); // Clear timeout since we got a response
      setFirebaseUser(firebaseUser);
      
      if (firebaseUser) {
        try {
          console.log('Loading user data for:', firebaseUser.uid);
          // Get user data from Firestore
          const userData = await DatabaseService.getUser(firebaseUser.uid);
          if (userData) {
            console.log('User data found:', userData.name);
            setUser(userData);
            // Clear guest user ID if Firebase user exists
            await AsyncStorage.removeItem(GUEST_USER_ID_KEY);
          } else {
            console.log('Creating new user');
            // Create new user if doesn't exist
            const newUser: User = {
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: firebaseUser.displayName || 'User',
              createdAt: new Date(),
              preferences: {
                notifications: true,
                moodTracking: true,
                difficulty: 'adaptive'
              },
              progress: {
                level: 1,
                totalGamesPlayed: 0,
                streak: 0,
                achievements: [],
                skillLevels: [],
                moodHistory: []
              }
            };
            
            await DatabaseService.createUser(newUser);
            // Clear homeOnboardingCompleted for new users so they see the initial welcome screen
            await AsyncStorage.removeItem('homeOnboardingCompleted');
            setUser(newUser);
            // Clear guest user ID if Firebase user exists
            await AsyncStorage.removeItem(GUEST_USER_ID_KEY);
            console.log('New user created');
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          // Still set loading to false even if there's an error
          setLoading(false);
        }
      } else {
        console.log('No Firebase user, checking for guest user');
        // Check for guest user in AsyncStorage
        try {
          const guestUserId = await AsyncStorage.getItem(GUEST_USER_ID_KEY);
          if (guestUserId) {
            console.log('Loading guest user:', guestUserId);
            const guestUserData = await DatabaseService.getUser(guestUserId);
            if (guestUserData && guestUserData.isGuest) {
              console.log('Guest user found:', guestUserData.name);
              setUser(guestUserData);
            } else {
              // Guest user not found, clear stored ID
              await AsyncStorage.removeItem(GUEST_USER_ID_KEY);
              setUser(null);
            }
          } else {
            setUser(null);
          }
        } catch (error) {
          console.error('Error loading guest user:', error);
          setUser(null);
        }
      }
      
      console.log('Auth loading complete');
      setLoading(false);
      console.log('Auth state changed:', { loading: false, user: !!user });
    });

    return () => {
      clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw error;
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user profile without onboarding completed
      const newUser: User = {
        id: result.user.uid,
        email: result.user.email || '',
        name,
        createdAt: new Date(),
        onboardingCompleted: false, // New users haven't completed onboarding
        preferences: {
          notifications: true,
          moodTracking: true,
          difficulty: 'adaptive'
        },
        progress: {
          level: 1,
          totalGamesPlayed: 0,
          streak: 0,
          achievements: [],
          skillLevels: [],
          moodHistory: []
        }
      };
      
      await DatabaseService.createUser(newUser);
      // Clear homeOnboardingCompleted for new users so they see the initial welcome screen
      await AsyncStorage.removeItem('homeOnboardingCompleted');
      setUser(newUser); // Set user immediately after creation
    } catch (error) {
      throw error;
    }
  };

  const signInAsGuest = async (name: string) => {
    try {
      // Generate a unique guest ID
      const guestId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      
      // Create guest user profile
      const guestUser: User = {
        id: guestId,
        email: '',
        name: name.trim() || 'Guest',
        createdAt: new Date(),
        isGuest: true, // Mark as guest user
        onboardingCompleted: false,
        preferences: {
          notifications: true,
          moodTracking: true,
          difficulty: 'adaptive'
        },
        progress: {
          level: 1,
          totalGamesPlayed: 0,
          streak: 0,
          achievements: [],
          skillLevels: [],
          moodHistory: []
        }
      };
      
      await DatabaseService.createUser(guestUser);
      // Store guest user ID in AsyncStorage for persistence
      await AsyncStorage.setItem(GUEST_USER_ID_KEY, guestId);
      // Clear homeOnboardingCompleted for new guest users so they see the initial welcome screen
      await AsyncStorage.removeItem('homeOnboardingCompleted');
      setUser(guestUser);
      setFirebaseUser(null); // No Firebase user for guests
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Only sign out from Firebase if there's a Firebase user
      if (firebaseUser) {
        await signOut(auth);
      } else {
        // For guest users, clear the user state and remove from AsyncStorage
        await AsyncStorage.removeItem(GUEST_USER_ID_KEY);
        setUser(null);
        setFirebaseUser(null);
      }
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    firebaseUser,
    loading,
    signIn,
    signUp,
    signInAsGuest,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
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

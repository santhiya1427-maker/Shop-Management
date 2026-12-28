import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured, missingFirebaseEnvKeys } from '../firebase';

const AuthContext = createContext(null);

function getAuthErrorMessage(error, fallback = 'Authentication failed. Please try again.') {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email address or password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign back in before changing your password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the administrator.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet. Enable it in Firebase Console → Authentication → Sign-in method.';
    case 'auth/unauthorized-domain':
      return 'This website domain is not authorized for Firebase Authentication. Add it in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid':
      return 'The Firebase API key is invalid. Check the VITE_FIREBASE_* values in your Vercel project settings and redeploy.';
    case 'auth/app-not-authorized':
      return 'This app is not authorized to use Firebase Authentication with this API key. Check your Firebase project and API key restrictions.';
    case 'auth/missing-email':
      return 'Please enter your email address.';
    case 'auth/missing-password':
      return 'Please enter your password.';
    default:
      if (code.includes('api-key-not-valid')) {
        return 'The Firebase API key is invalid. Check the VITE_FIREBASE_* values in your Vercel project settings and redeploy.';
      }
      if (code.includes('requests-from-referer')) {
        return 'This domain is blocked by your Firebase API key HTTP referrer restrictions. Allow your Vercel domain in Google Cloud Console → APIs & Services → Credentials.';
      }
      if (error) console.error('Firebase Auth error:', code || error, error?.message || '');
      return fallback;
  }
}

function mapFirebaseUser(firebaseUser) {
  if (!firebaseUser) return null;
  const email = firebaseUser.email || '';
  const displayName = (firebaseUser.displayName || '').trim() || email.split('@')[0] || 'User';
  return {
    uid: firebaseUser.uid,
    email,
    displayName,
    emailVerified: firebaseUser.emailVerified,
    creationTime: firebaseUser.metadata?.creationTime || '',
    lastSignInTime: firebaseUser.metadata?.lastSignInTime || '',
  };
}

function getMissingConfigError() {
  return `Firebase is not configured. Missing environment variables: ${missingFirebaseEnvKeys.join(', ')}`;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => isFirebaseConfigured);
  const suppressAuthStateRef = useRef(false);

  useEffect(() => {
    if (!auth) {
      setUser(null);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (suppressAuthStateRef.current) return;
      setUser(mapFirebaseUser(firebaseUser));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    if (!auth) {
      return { success: false, error: getMissingConfigError() };
    }

    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      setUser(mapFirebaseUser(credential.user));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        code: error?.code || '',
        error: getAuthErrorMessage(error, 'Unable to sign in. Please check your credentials.'),
      };
    }
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    if (!auth) {
      return { success: false, error: getMissingConfigError() };
    }

    const cleanedName = fullName.trim();
    const cleanedEmail = email.trim();
    suppressAuthStateRef.current = true;
    let createdAccount = false;

    try {
      const credential = await createUserWithEmailAndPassword(auth, cleanedEmail, password);
      createdAccount = true;
      await updateProfile(credential.user, { displayName: cleanedName });
      await signOut(auth);
      setUser(null);
      return { success: true };
    } catch (error) {
      if (createdAccount) {
        try {
          await signOut(auth);
        } catch {
          // Ignore secondary sign-out error.
        }
        setUser(null);
      }
      return {
        success: false,
        code: error?.code || '',
        error: getAuthErrorMessage(error, 'Unable to create your account. Please try again.'),
      };
    } finally {
      suppressAuthStateRef.current = false;
    }
  }, []);

  const updateUserProfile = useCallback(async (fullName) => {
    if (!auth || !auth.currentUser) {
      return { success: false, error: 'You must be signed in to update your profile.' };
    }

    const cleanedName = String(fullName || '').trim();
    if (!cleanedName) {
      return { success: false, error: 'Full name is required.' };
    }

    try {
      await updateProfile(auth.currentUser, { displayName: cleanedName });
      setUser(mapFirebaseUser(auth.currentUser));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        code: error?.code || '',
        error: getAuthErrorMessage(error, 'Unable to update your profile. Please try again.'),
      };
    }
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    if (!auth || !auth.currentUser) {
      return { success: false, error: 'You must be signed in to change your password.' };
    }

    const currentUser = auth.currentUser;
    if (!currentUser.email) {
      return { success: false, error: 'No email address is linked to this account.' };
    }

    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
      return { success: true };
    } catch (error) {
      const code = error?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        return { success: false, code, error: 'Current password is incorrect.' };
      }
      return {
        success: false,
        code,
        error: getAuthErrorMessage(error, 'Unable to update password. Please try again.'),
      };
    }
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!auth) {
      return { success: false, error: getMissingConfigError() };
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
      return {
        success: true,
        message: 'If an account exists for this email, a password reset link has been sent.',
      };
    } catch (error) {
      return {
        success: false,
        code: error?.code || '',
        error: getAuthErrorMessage(error, 'Unable to send password reset email. Please try again.'),
      };
    }
  }, []);

  const logout = useCallback(async () => {
    if (!auth) {
      setUser(null);
      return { success: true };
    }

    try {
      await signOut(auth);
      setUser(null);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: getAuthErrorMessage(error, 'Unable to sign out right now. Please try again.'),
      };
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      session: user,
      loading,
      isFirebaseConfigured,
      login,
      register,
      updateUserProfile,
      changePassword,
      resetPassword,
      logout,
    }),
    [user, loading, login, register, updateUserProfile, changePassword, resetPassword, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

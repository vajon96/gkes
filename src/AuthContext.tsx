import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db, onAuthStateChanged, User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  userProfile: any | null;
  loading: boolean;
  isAuthReady: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  isAuthReady: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        // Default role is 'user' unless it's the specific admin email
        const defaultRole = user.email === 'sajondey102@gmail.com' ? 'admin' : 'user';

        if (!userDoc.exists()) {
          const newProfile = {
            uid: user.uid,
            displayName: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            role: defaultRole,
            createdAt: serverTimestamp(),
          };
          await setDoc(userDocRef, newProfile);
          setUserProfile(newProfile);
        } else {
          const existingProfile = userDoc.data();
          // Force admin role if email matches, even if it was stored as 'user' before
          if (user.email === 'sajondey102@gmail.com' && existingProfile.role !== 'admin') {
            await setDoc(userDocRef, { ...existingProfile, role: 'admin' }, { merge: true });
            setUserProfile({ ...existingProfile, role: 'admin' });
          } else {
            setUserProfile(existingProfile);
          }
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, isAuthReady }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

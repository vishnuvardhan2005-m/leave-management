import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut 
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (email, password) => {
    // Check if it's Warden, HOD or Principal login
    if (email === 'nriwarden@gmail.com' || email === 'nrihod@gmail.com' || email === 'nriprincipal@gmail.com') {
      return await validateAdminCredentials(email, password);
    }
    
    // For students, use Firebase Auth
    return signInWithEmailAndPassword(auth, email, password);
  };

  const validateAdminCredentials = async (email, password) => {
    try {
      let role;
      if (email === 'nriprincipal@gmail.com') role = 'principal';
      else if (email === 'nriwarden@gmail.com') role = 'warden';
      else role = 'hod';
      
      const q = query(
        collection(db, 'adminCredentials'), 
        where('email', '==', email),
        where('role', '==', role)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        throw new Error('Admin credentials not found');
      }
      
      const adminDoc = querySnapshot.docs[0];
      const adminData = adminDoc.data();
      
      if (adminData.password !== password) {
        throw new Error('Invalid credentials');
      }
      
      // Create a mock user object for admin users
      const mockUser = {
        uid: adminDoc.id,
        email: email,
        emailVerified: true
      };
      
      setCurrentUser(mockUser);
      setUserRole(role);
      
      return { user: mockUser };
    } catch (error) {
      throw error;
    }
  };

  const signup = async (email, password, userData) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    await setDoc(doc(db, 'users', user.uid), {
      ...userData,
      role: 'student',
      createdAt: new Date().toISOString()
    });
    
    return userCredential;
  };

  const logout = () => {
    // For admin users, just clear the state
    if (userRole === 'warden' || userRole === 'hod' || userRole === 'principal') {
      setCurrentUser(null);
      setUserRole(null);
      return Promise.resolve();
    }
    
    // For students, use Firebase signOut
    return signOut(auth);
  };

  const getUserRole = async (uid) => {
    const userDoc = await getDoc(doc(db, 'users', uid));
    return userDoc.exists() ? userDoc.data().role : null;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const role = await getUserRole(user.uid);
        setUserRole(role);
      } else {
        // Only clear role if it's not an admin user
        if (userRole !== 'warden' && userRole !== 'hod' && userRole !== 'principal') {
          setUserRole(null);
        }
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    login,
    signup,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
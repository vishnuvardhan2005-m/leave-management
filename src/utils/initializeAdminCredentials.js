import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

export const initializeAdminCredentials = async () => {
  try {
    // Check if admin credentials already exist
    const adminCredentials = [
      {
        email: 'nriwarden@gmail.com',
        password: 'Warden@123',
        role: 'warden',
        name: 'Warden',
        createdAt: new Date().toISOString()
      },
      {
        email: 'nriprincipal@gmail.com',
        password: 'Principal@123',
        role: 'principal',
        name: 'Principal',
        createdAt: new Date().toISOString()
      },
      {
        email: 'nrihod@gmail.com',
        password: 'Hod@123',
        role: 'hod',
        name: 'Head of Department',
        createdAt: new Date().toISOString()
      }
    ];

    for (const credential of adminCredentials) {
      // Check if this admin already exists
      const q = query(
        collection(db, 'adminCredentials'),
        where('email', '==', credential.email),
        where('role', '==', credential.role)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        // Add the admin credential if it doesn't exist
        await addDoc(collection(db, 'adminCredentials'), credential);
        console.log(`Added ${credential.role} credentials to database`);
      } else {
        console.log(`${credential.role} credentials already exist in database`);
      }
    }
  } catch (error) {
    console.error('Error initializing admin credentials:', error);
  }
};
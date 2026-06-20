import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDocFromServer, 
  collection, 
  getDocs, 
  setDoc,
  query,
  limit
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { INITIAL_CATEGORIES, INITIAL_SHIPPING_PRICES, INITIAL_PRODUCTS } from './data';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Custom high-fidelity error handling system conforming to FirestoreErrorInfo
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Dry run connection validation
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'categories', 'test-connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('offline')) {
      console.warn("Firebase client reports being offline. Using offline/local cache cache pools.");
    }
  }
}
testConnection();

// Auto-seeding core database
export async function seedDatabaseIfEmpty() {
  try {
    // 1. Seed Categories if empty
    const catSnap = await getDocs(query(collection(db, 'categories'), limit(1)));
    if (catSnap.empty) {
      console.log('Seeding initial categories...');
      for (const cat of INITIAL_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), {
          name: cat.name,
          image: cat.image || ''
        });
      }
    }

    // 2. Seed Shipping prices if empty
    const shipSnap = await getDocs(query(collection(db, 'shippingPrices'), limit(1)));
    if (shipSnap.empty) {
      console.log('Seeding initial shipping prices...');
      for (const s of INITIAL_SHIPPING_PRICES) {
        await setDoc(doc(db, 'shippingPrices', s.id), {
          wilaya: s.wilaya,
          price: s.price
        });
      }
    }

    // 3. Seed Products if empty
    const prodSnap = await getDocs(query(collection(db, 'products'), limit(1)));
    if (prodSnap.empty) {
      console.log('Seeding initial products...');
      for (const prod of INITIAL_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), {
          name: prod.name,
          description: prod.description,
          price: prod.price,
          category_id: prod.category_id,
          stock: prod.stock,
          featured: prod.featured,
          images: prod.images
        });
      }
    }

    // 4. Seed Settings if empty
    const settingsSnap = await getDocs(query(collection(db, 'settings'), limit(1)));
    if (settingsSnap.empty) {
      console.log('Seeding initial store settings...');
      await setDoc(doc(db, 'settings', 'store'), {
        brand_name: 'EL-DJAZAÏR RETAIL',
        logo_url: '',
        facebook_url: '#',
        instagram_url: '#',
        tiktok_url: '#',
        whatsapp_number: '+213555555555',
        location_text: 'Full Algiers Office Delivery'
      });
    }
    
    // 5. Seed current store owner in Admins collection if they log in
    if (auth.currentUser) {
      const userEmail = auth.currentUser.email;
      if (userEmail === 'tadjeldinez2@gmail.com') {
        const adminDocRef = doc(db, 'admins', auth.currentUser.uid);
        await setDoc(adminDocRef, {
          email: userEmail
        }, { merge: true });
        console.log('Admin bootstrapped in Firestore:', userEmail);
      }
    }
  } catch (error) {
    console.error('Initial seeding was skipped or failed (unauth context):', error);
  }
}

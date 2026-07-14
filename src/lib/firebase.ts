import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy,
  deleteDoc
} from 'firebase/firestore';
import { Product, ProductComment, ProductQuestion, Order, SupportTicket, UserProfile, UserRole } from '../types';
import { MOCK_PRODUCTS, MOCK_COMMENTS, MOCK_QUESTIONS } from '../data/mockData';

// Firebase Config values from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyAG5aGlTaBo6PG_8nOINR5U6ETlw9zYJ1I",
  authDomain: "lively-direction-rszp9.firebaseapp.com",
  projectId: "lively-direction-rszp9",
  storageBucket: "lively-direction-rszp9.firebasestorage.app",
  messagingSenderId: "731599718437",
  appId: "1:731599718437:web:0ecdb9fde8949d5d0397cc"
};

// Initialize App
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore with specific database ID from configuration
export const db = getFirestore(app, "ai-studio-3b398c4a-37ff-4e5a-a261-b7691563dab2");

// --- USER PROFILE & ROLES HELPERS ---

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userDocRef = doc(db, 'users', uid);
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
  } catch (error) {
    console.warn("Firebase error fetching user profile, falling back to local storage:", error);
  }
  
  // Fallback to local storage for robust experience
  const localUsers = localStorage.getItem('store_users_profiles');
  if (localUsers) {
    const parsed = JSON.parse(localUsers);
    if (parsed[uid]) return parsed[uid];
  }
  return null;
}

export async function createUserProfile(uid: string, data: Partial<UserProfile>): Promise<UserProfile> {
  const defaultProfile: UserProfile = {
    uid,
    email: data.email || '',
    fullName: data.fullName || 'کاربر جدید',
    role: data.role || 'Customer',
    walletBalance: data.walletBalance ?? 20000000, // ۲۰ میلیون ریال هدیه ثبت نام اولیه
    addresses: data.addresses || [],
    notifications: data.notifications || [
      {
        id: 'n_welcome',
        title: 'به فروشگاه بزرگ مدرن خوش آمدید',
        message: 'ثبت‌نام شما با موفقیت انجام شد. اعتبار هدیه خرید اولیه به کیف پول شما اضافه شد!',
        date: new Date().toLocaleDateString('fa-IR'),
        read: false
      }
    ],
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'users', uid), defaultProfile);
  } catch (error) {
    console.warn("Firebase error creating user profile, saving locally:", error);
  }

  // Sync to local storage
  const localUsers = localStorage.getItem('store_users_profiles') ? JSON.parse(localStorage.getItem('store_users_profiles')!) : {};
  localUsers[uid] = defaultProfile;
  localStorage.setItem('store_users_profiles', JSON.stringify(localUsers));

  return defaultProfile;
}

export async function updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
  try {
    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, updates);
  } catch (error) {
    console.warn("Firebase error updating profile, updating locally:", error);
  }

  const localUsers = localStorage.getItem('store_users_profiles') ? JSON.parse(localStorage.getItem('store_users_profiles')!) : {};
  if (localUsers[uid]) {
    localUsers[uid] = { ...localUsers[uid], ...updates };
    localStorage.setItem('store_users_profiles', JSON.stringify(localUsers));
  }
}


// --- PRODUCTS OPERATIONS ---

export async function getProducts(): Promise<Product[]> {
  try {
    const productsColRef = collection(db, 'products');
    const q = query(productsColRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const list: Product[] = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as Product);
      });
      return list;
    }
  } catch (error) {
    console.warn("Firestore error reading products, using seeded mock data:", error);
  }

  // Fallback / Seeding check
  let localProducts = localStorage.getItem('store_products');
  if (!localProducts) {
    // Seed initial mock products to Firestore if possible, otherwise save locally
    localStorage.setItem('store_products', JSON.stringify(MOCK_PRODUCTS));
    
    // Attempt background write to firestore
    MOCK_PRODUCTS.forEach(async (p) => {
      try {
        await setDoc(doc(db, 'products', p.id), p);
      } catch (err) {
        // Safe to ignore, fallback covers it
      }
    });
    
    return MOCK_PRODUCTS;
  }
  
  return JSON.parse(localProducts);
}

export async function addProduct(product: Omit<Product, 'id' | 'createdAt'>): Promise<Product> {
  const newProduct: Product = {
    ...product,
    id: 'p_' + Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'products', newProduct.id), newProduct);
  } catch (error) {
    console.warn("Firestore error adding product, writing locally:", error);
  }

  // Update local storage
  const current = await getProducts();
  const updated = [newProduct, ...current];
  localStorage.setItem('store_products', JSON.stringify(updated));

  return newProduct;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  try {
    const productRef = doc(db, 'products', id);
    await updateDoc(productRef, updates);
  } catch (error) {
    console.warn("Firestore error updating product, writing locally:", error);
  }

  const current = await getProducts();
  const updated = current.map(p => p.id === id ? { ...p, ...updates } : p);
  localStorage.setItem('store_products', JSON.stringify(updated));
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    console.warn("Firestore error deleting product, writing locally:", error);
  }

  const current = await getProducts();
  const updated = current.filter(p => p.id !== id);
  localStorage.setItem('store_products', JSON.stringify(updated));
}


// --- COMMENTS & REVIEWS ---

export async function getProductComments(productId: string): Promise<ProductComment[]> {
  try {
    const commentsColRef = collection(db, 'comments');
    const q = query(commentsColRef, where('productId', '==', productId));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const list: ProductComment[] = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as ProductComment);
      });
      return list;
    }
  } catch (error) {
    console.warn("Firestore error fetching comments, using local storage/mocks:");
  }

  // Fallback
  let localComments = localStorage.getItem('store_comments');
  if (!localComments) {
    localStorage.setItem('store_comments', JSON.stringify(MOCK_COMMENTS));
    return MOCK_COMMENTS.filter(c => c.productId === productId && c.status === 'approved');
  }
  const parsed: ProductComment[] = JSON.parse(localComments);
  return parsed.filter(c => c.productId === productId && c.status === 'approved');
}

export async function addProductComment(productId: string, comment: Omit<ProductComment, 'id' | 'date' | 'status' | 'likes' | 'dislikes'>): Promise<ProductComment> {
  const newComment: ProductComment = {
    ...comment,
    id: 'c_' + Math.random().toString(36).substr(2, 9),
    productId,
    date: new Date().toLocaleDateString('fa-IR'),
    status: 'approved', // Auto approve for demo smoothness, normally 'pending'
    likes: 0,
    dislikes: 0
  };

  try {
    await setDoc(doc(db, 'comments', newComment.id), newComment);
    
    // Update commentsCount on product
    const prodRef = doc(db, 'products', productId);
    const prodDoc = await getDoc(prodRef);
    if (prodDoc.exists()) {
      const p = prodDoc.data() as Product;
      await updateDoc(prodRef, { commentsCount: (p.commentsCount || 0) + 1 });
    }
  } catch (error) {
    console.warn("Firestore error saving comment, saving locally:", error);
  }

  // Update local storage
  let localComments = localStorage.getItem('store_comments') ? JSON.parse(localStorage.getItem('store_comments')!) : MOCK_COMMENTS;
  localComments.push(newComment);
  localStorage.setItem('store_comments', JSON.stringify(localComments));

  // Update product comment count locally
  const products = await getProducts();
  const updatedProducts = products.map(p => p.id === productId ? { ...p, commentsCount: p.commentsCount + 1 } : p);
  localStorage.setItem('store_products', JSON.stringify(updatedProducts));

  return newComment;
}


// --- QUESTIONS & ANSWERS ---

export async function getProductQuestions(productId: string): Promise<ProductQuestion[]> {
  try {
    const qColRef = collection(db, 'questions');
    const q = query(qColRef, where('productId', '==', productId));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const list: ProductQuestion[] = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as ProductQuestion);
      });
      return list;
    }
  } catch (error) {
    console.warn("Firestore error loading questions, using local fallback:");
  }

  let localQuestions = localStorage.getItem('store_questions');
  if (!localQuestions) {
    localStorage.setItem('store_questions', JSON.stringify(MOCK_QUESTIONS));
    return MOCK_QUESTIONS.filter(q => q.productId === productId);
  }
  const parsed: ProductQuestion[] = JSON.parse(localQuestions);
  return parsed.filter(q => q.productId === productId);
}

export async function addProductQuestion(productId: string, userId: string, userName: string, questionText: string): Promise<ProductQuestion> {
  const newQ: ProductQuestion = {
    id: 'q_' + Math.random().toString(36).substr(2, 9),
    productId,
    userId,
    userName,
    question: questionText,
    date: new Date().toLocaleDateString('fa-IR')
  };

  try {
    await setDoc(doc(db, 'questions', newQ.id), newQ);
  } catch (error) {
    console.warn("Firestore error saving question:", error);
  }

  let localQs = localStorage.getItem('store_questions') ? JSON.parse(localStorage.getItem('store_questions')!) : MOCK_QUESTIONS;
  localQs.push(newQ);
  localStorage.setItem('store_questions', JSON.stringify(localQs));

  return newQ;
}


// --- ORDERS & TRANSACTIONS ---

export async function getOrders(userId?: string): Promise<Order[]> {
  try {
    const ordersColRef = collection(db, 'orders');
    const qSnapshot = await getDocs(ordersColRef);
    if (!qSnapshot.empty) {
      const list: Order[] = [];
      qSnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as Order);
      });
      if (userId) {
        return list.filter(o => o.userId === userId);
      }
      return list;
    }
  } catch (error) {
    console.warn("Firestore error fetching orders, reading locally:");
  }

  const localOrders = localStorage.getItem('store_orders') ? JSON.parse(localStorage.getItem('store_orders')!) : [];
  if (userId) {
    return localOrders.filter((o: Order) => o.userId === userId);
  }
  return localOrders;
}

export async function createOrder(orderData: Omit<Order, 'id' | 'date' | 'status' | 'trackingCode'>): Promise<Order> {
  const trackingCode = 'DKP-' + Math.floor(10000000 + Math.random() * 90000000);
  const newOrder: Order = {
    ...orderData,
    id: 'order_' + Math.random().toString(36).substr(2, 9),
    status: 'pending',
    date: new Date().toLocaleDateString('fa-IR'),
    trackingCode
  };

  try {
    await setDoc(doc(db, 'orders', newOrder.id), newOrder);
  } catch (error) {
    console.warn("Firestore error saving order, saving locally:", error);
  }

  // Update local storage
  const localOrders = localStorage.getItem('store_orders') ? JSON.parse(localStorage.getItem('store_orders')!) : [];
  localOrders.push(newOrder);
  localStorage.setItem('store_orders', JSON.stringify(localOrders));

  return newOrder;
}


// --- SUPPORT TICKETS & CHATS ---

export async function getTickets(userId?: string): Promise<SupportTicket[]> {
  try {
    const ticketsColRef = collection(db, 'tickets');
    const qSnapshot = await getDocs(ticketsColRef);
    if (!qSnapshot.empty) {
      const list: SupportTicket[] = [];
      qSnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as SupportTicket);
      });
      if (userId) {
        return list.filter(t => t.userId === userId);
      }
      return list;
    }
  } catch (error) {
    console.warn("Firestore error fetching tickets, reading locally:");
  }

  const localTickets = localStorage.getItem('store_tickets') ? JSON.parse(localStorage.getItem('store_tickets')!) : [];
  if (userId) {
    return localTickets.filter((t: SupportTicket) => t.userId === userId);
  }
  return localTickets;
}

export async function createTicket(userId: string, userName: string, subject: string, initialMessage: string): Promise<SupportTicket> {
  const newTicket: SupportTicket = {
    id: 't_' + Math.random().toString(36).substr(2, 9),
    userId,
    userName,
    subject,
    status: 'open',
    date: new Date().toLocaleDateString('fa-IR'),
    messages: [
      {
        id: 'msg_0',
        sender: 'customer',
        senderName: userName,
        text: initialMessage,
        timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
      }
    ]
  };

  try {
    await setDoc(doc(db, 'tickets', newTicket.id), newTicket);
  } catch (error) {
    console.warn("Firestore error saving ticket, writing locally:", error);
  }

  const localTickets = localStorage.getItem('store_tickets') ? JSON.parse(localStorage.getItem('store_tickets')!) : [];
  localTickets.push(newTicket);
  localStorage.setItem('store_tickets', JSON.stringify(localTickets));

  return newTicket;
}

export async function addTicketMessage(ticketId: string, sender: 'customer' | 'support' | 'ai', senderName: string, text: string): Promise<void> {
  try {
    const tickets = await getTickets();
    const target = tickets.find(t => t.id === ticketId);
    if (target) {
      const newMsg = {
        id: 'msg_' + Date.now(),
        sender,
        senderName,
        text,
        timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
      };
      const updatedMessages = [...target.messages, newMsg];
      
      // Update in firestore
      const ticketRef = doc(db, 'tickets', ticketId);
      await updateDoc(ticketRef, { messages: updatedMessages });
    }
  } catch (error) {
    console.warn("Firestore error updating ticket message:", error);
  }

  // Update locally
  const localTickets = localStorage.getItem('store_tickets') ? JSON.parse(localStorage.getItem('store_tickets')!) : [];
  const updatedTickets = localTickets.map((t: SupportTicket) => {
    if (t.id === ticketId) {
      return {
        ...t,
        messages: [
          ...t.messages,
          {
            id: 'msg_' + Date.now(),
            sender,
            senderName,
            text,
            timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
          }
        ]
      };
    }
    return t;
  });
  localStorage.setItem('store_tickets', JSON.stringify(updatedTickets));
}

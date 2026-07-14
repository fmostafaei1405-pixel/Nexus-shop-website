import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, UserProfile, UserRole, UserAddress, Order, SupportTicket, AppNotification } from '../types';
import { 
  getProducts, 
  getUserProfile, 
  createUserProfile, 
  updateUserProfile, 
  getOrders, 
  createOrder,
  getTickets,
  createTicket as dbCreateTicket,
  addTicketMessage,
  auth
} from '../lib/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut as authSignOut } from 'firebase/auth';

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: any;
  profile: UserProfile | null;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, color?: string, size?: string) => void;
  updateCartQty: (productId: string, qty: number, color?: string, size?: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  appliedCoupon: { code: string; percent: number } | null;
  applyCouponCode: (code: string) => boolean;
  addresses: UserAddress[];
  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  orders: Order[];
  submitOrder: (addressId: string, gateway: string) => Promise<Order | null>;
  tickets: SupportTicket[];
  addTicket: (subject: string, message: string) => Promise<SupportTicket>;
  sendMessage: (ticketId: string, text: string) => Promise<void>;
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  walletBalance: number;
  addWalletBalance: (amount: number) => void;
  isLoading: boolean;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  mockLogin: (role: UserRole) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeRole, setActiveRoleState] = useState<UserRole>('Customer');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  // Toggle Theme
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    const root = window.document.documentElement;
    if (next === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  // Sync state and load initial data
  useEffect(() => {
    // Set initial dark class if matchMedia or default
    const root = window.document.documentElement;
    root.classList.remove('dark'); // start clean light mode

    const loadInitialData = async () => {
      try {
        const prodList = await getProducts();
        setProducts(prodList);
        
        // Load initial local data
        const localCart = localStorage.getItem('store_cart');
        if (localCart) setCart(JSON.parse(localCart));

        const localWishlist = localStorage.getItem('store_wishlist');
        if (localWishlist) setWishlist(JSON.parse(localWishlist));
      } catch (err) {
        console.error("Error loading initial store data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();

    // Firebase Auth State Listener
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        let userProfile = await getUserProfile(currentUser.uid);
        if (!userProfile) {
          // Create custom profile
          userProfile = await createUserProfile(currentUser.uid, {
            email: currentUser.email || '',
            fullName: currentUser.displayName || 'کاربر مهمان',
            role: 'Customer'
          });
        }
        setProfile(userProfile);
        setActiveRoleState(userProfile.role);
        
        // Load user orders and tickets
        const userOrders = await getOrders(currentUser.uid);
        setOrders(userOrders);

        const userTickets = await getTickets(currentUser.uid);
        setTickets(userTickets);
      } else {
        // Mock profile / Guest Profile for full demo experience if not logged in
        setUser(null);
        
        // Let's seed a beautiful guest session profile
        const guestUid = 'guest_session';
        let guestProfile = await getUserProfile(guestUid);
        if (!guestProfile) {
          guestProfile = await createUserProfile(guestUid, {
            email: 'guest@modernstore.ir',
            fullName: 'کاربر دمو (مهمان)',
            role: 'Customer',
            walletBalance: 25000000,
            addresses: [
              {
                id: 'addr_1',
                title: 'دفتر کار تهران',
                receiverName: 'احمد مرادی',
                receiverPhone: '09123456789',
                province: 'تهران',
                city: 'تهران',
                postalCode: '1458796325',
                fullAddress: 'بلوار نلسون ماندلا (جردن)، کوچه مروارید، پلاک ۱۵، واحد ۳'
              }
            ]
          });
        }
        setProfile(guestProfile);
        setActiveRoleState(guestProfile.role);
        
        const guestOrders = await getOrders(guestUid);
        setOrders(guestOrders);

        const guestTickets = await getTickets(guestUid);
        setTickets(guestTickets);
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync cart to local storage
  useEffect(() => {
    localStorage.setItem('store_cart', JSON.stringify(cart));
  }, [cart]);

  // Sync wishlist to local storage
  useEffect(() => {
    localStorage.setItem('store_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Change Role in UI helper (Admin, Seller, Customer etc.)
  const setActiveRole = async (role: UserRole) => {
    setActiveRoleState(role);
    if (profile) {
      const updated = { ...profile, role };
      setProfile(updated);
      await updateUserProfile(profile.uid, { role });
    }
  };

  // Cart operations
  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.productId === item.productId && 
               i.color?.name === item.color?.name && 
               i.size === item.size
      );
      if (existingIndex > -1) {
        const copy = [...prev];
        copy[existingIndex].quantity += item.quantity;
        return copy;
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (productId: string, color?: string, size?: string) => {
    setCart((prev) => 
      prev.filter(i => !(i.productId === productId && 
                        i.color?.name === color && 
                        i.size === size))
    );
  };

  const updateCartQty = (productId: string, qty: number, color?: string, size?: string) => {
    if (qty <= 0) {
      removeFromCart(productId, color, size);
      return;
    }
    setCart((prev) => 
      prev.map(i => (i.productId === productId && 
                     i.color?.name === color && 
                     i.size === size) ? { ...i, quantity: qty } : i)
    );
  };

  const clearCart = () => setCart([]);

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  // Coupons
  const applyCouponCode = (code: string): boolean => {
    const codes: { [key: string]: number } = {
      'MODERN405': 15, // 15% discount
      'WELCOME': 10,   // 10% discount
      'SUPER': 25      // 25% discount
    };
    const c = code.toUpperCase();
    if (codes[c]) {
      setAppliedCoupon({ code: c, percent: codes[c] });
      return true;
    }
    return false;
  };

  // Addresses
  const addAddress = async (addr: Omit<UserAddress, 'id'>) => {
    if (!profile) return;
    const newAddress: UserAddress = {
      ...addr,
      id: 'addr_' + Date.now()
    };
    const updatedAddresses = [...(profile.addresses || []), newAddress];
    const updated = { ...profile, addresses: updatedAddresses };
    setProfile(updated);
    await updateUserProfile(profile.uid, { addresses: updatedAddresses });
  };

  const removeAddress = async (id: string) => {
    if (!profile) return;
    const updatedAddresses = (profile.addresses || []).filter(a => a.id !== id);
    const updated = { ...profile, addresses: updatedAddresses };
    setProfile(updated);
    await updateUserProfile(profile.uid, { addresses: updatedAddresses });
  };

  // Submit Order
  const submitOrder = async (addressId: string, gateway: string): Promise<Order | null> => {
    if (!profile || cart.length === 0) return null;
    const addr = profile.addresses.find(a => a.id === addressId) || profile.addresses[0];
    if (!addr) return null;

    // Calc financial figures
    const subtotal = cart.reduce((acc, item) => acc + (item.price * (1 - item.discount / 100)) * item.quantity, 0);
    const discountAmount = appliedCoupon ? subtotal * (appliedCoupon.percent / 100) : 0;
    const shippingFee = subtotal > 5000000 ? 0 : 450000; // رایگان برای خریدهای بالای ۵ میلیون ریال
    const tax = Math.round((subtotal - discountAmount) * 0.09); // ۹ درصد مالیات بر ارزش افزوده
    const finalAmount = Math.round(subtotal - discountAmount + shippingFee + tax);

    // Guard wallet balance if paid via wallet
    if (gateway === 'wallet' && profile.walletBalance < finalAmount) {
      throw new Error('موجودی کیف پول شما کافی نیست. لطفا حساب خود را شارژ کنید یا درگاه دیگری انتخاب نمایید.');
    }

    const orderItems = cart.map(item => ({
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      price: item.price * (1 - item.discount / 100),
      quantity: item.quantity,
      color: item.color,
      size: item.size
    }));

    const newOrder = await createOrder({
      userId: profile.uid,
      userName: profile.fullName,
      items: orderItems,
      totalPrice: subtotal,
      shippingFee,
      discountAmount,
      tax,
      finalAmount,
      address: addr,
      paymentGateway: gateway
    });

    if (newOrder) {
      // Deduct wallet balance if paid via wallet
      let balanceUpdate = profile.walletBalance;
      if (gateway === 'wallet') {
        balanceUpdate = profile.walletBalance - finalAmount;
        await updateUserProfile(profile.uid, { walletBalance: balanceUpdate });
      }

      // Add a notification about order
      const newNotification: AppNotification = {
        id: 'n_order_' + Date.now(),
        title: 'سفارش شما با موفقیت ثبت شد',
        message: `سفارش به شماره ${newOrder.id} با موفقیت ثبت و پرداخت گردید. کد رهگیری مرسوله شما: ${newOrder.trackingCode}`,
        date: new Date().toLocaleDateString('fa-IR'),
        read: false
      };
      
      const updatedNotifications = [newNotification, ...(profile.notifications || [])];
      setProfile(prev => prev ? { 
        ...prev, 
        walletBalance: balanceUpdate,
        notifications: updatedNotifications 
      } : null);

      await updateUserProfile(profile.uid, { 
        walletBalance: balanceUpdate,
        notifications: updatedNotifications 
      });

      // Clear states
      clearCart();
      setAppliedCoupon(null);

      // Reload orders list
      const updatedOrders = await getOrders(profile.uid);
      setOrders(updatedOrders);
      return newOrder;
    }

    return null;
  };

  // Support Tickets
  const addTicket = async (subject: string, message: string): Promise<SupportTicket> => {
    if (!profile) throw new Error('ابتدا باید وارد حساب خود شوید.');
    const t = await dbCreateTicket(profile.uid, profile.fullName, subject, message);
    
    // Refresh tickets list
    const updatedTickets = await getTickets(profile.uid);
    setTickets(updatedTickets);

    // Call server-side Gemini bot to reply automatically as support!
    setTimeout(async () => {
      try {
        const response = await fetch('/api/gemini/chat-support', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticketSubject: subject,
            userMessage: message,
            conversationHistory: []
          })
        });
        const data = await response.json();
        if (data.reply) {
          await addTicketMessage(t.id, 'ai', 'پشتیبان هوشمند هوش مصنوعی', data.reply);
          const finalTickets = await getTickets(profile.uid);
          setTickets(finalTickets);
        }
      } catch (err) {
        console.error("Failed to trigger Gemini support response:", err);
      }
    }, 1500);

    return t;
  };

  const sendMessage = async (ticketId: string, text: string) => {
    if (!profile) return;
    await addTicketMessage(ticketId, 'customer', profile.fullName, text);
    
    const updatedTickets1 = await getTickets(profile.uid);
    setTickets(updatedTickets1);

    // Query ticket messages to send history to Gemini
    const ticket = updatedTickets1.find(t => t.id === ticketId);
    if (!ticket) return;

    // Call server-side Gemini AI for automatic reply
    setTimeout(async () => {
      try {
        const response = await fetch('/api/gemini/chat-support', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticketSubject: ticket.subject,
            userMessage: text,
            conversationHistory: ticket.messages.slice(-5) // Send last 5 messages for context
          })
        });
        const data = await response.json();
        if (data.reply) {
          await addTicketMessage(ticketId, 'ai', 'پشتیبان هوشمند هوش مصنوعی', data.reply);
          const finalTickets = await getTickets(profile.uid);
          setTickets(finalTickets);
        }
      } catch (err) {
        console.error("Failed to trigger Gemini support response:", err);
      }
    }, 1200);
  };

  // Notifications
  const markNotificationRead = async (id: string) => {
    if (!profile) return;
    const updatedNotifs = (profile.notifications || []).map(n => n.id === id ? { ...n, read: true } : n);
    setProfile(prev => prev ? { ...prev, notifications: updatedNotifs } : null);
    await updateUserProfile(profile.uid, { notifications: updatedNotifs });
  };

  // Wallet
  const addWalletBalance = async (amount: number) => {
    if (!profile) return;
    const newBal = profile.walletBalance + amount;
    
    const newNotif: AppNotification = {
      id: 'n_wallet_' + Date.now(),
      title: 'افزایش موجودی کیف پول',
      message: `کیف پول شما با موفقیت به مبلغ ${amount.toLocaleString('fa-IR')} ریال شارژ شد.`,
      date: new Date().toLocaleDateString('fa-IR'),
      read: false
    };

    const updatedNotifs = [newNotif, ...(profile.notifications || [])];
    setProfile(prev => prev ? { ...prev, walletBalance: newBal, notifications: updatedNotifs } : null);
    await updateUserProfile(profile.uid, { walletBalance: newBal, notifications: updatedNotifs });
  };

  // Mock Login / Role switcher
  const mockLogin = async (role: UserRole) => {
    setIsLoading(true);
    // Log out current if any, then simulate specific profile
    const uid = 'user_' + role.toLowerCase().replace(' ', '_');
    const email = `${uid}@modernstore.ir`;
    let userProfile = await getUserProfile(uid);
    if (!userProfile) {
      userProfile = await createUserProfile(uid, {
        email,
        fullName: `کاربر شبیه‌سازی (${role})`,
        role: role,
        walletBalance: 30000000,
        addresses: [
          {
            id: 'addr_demo',
            title: 'محل تحویل پیش‌فرض',
            receiverName: 'امیر قاسمی',
            receiverPhone: '09129876543',
            province: 'تهران',
            city: 'تهران',
            postalCode: '1987654321',
            fullAddress: 'خیابان ولیعصر، بالاتر از میدان ونک، پلاک ۲۵، طبقه ۴'
          }
        ]
      });
    } else {
      // update role to match clicked
      userProfile.role = role;
      await updateUserProfile(uid, { role });
    }
    setProfile(userProfile);
    setActiveRoleState(role);
    
    // reload orders & tickets
    const uOrders = await getOrders(uid);
    setOrders(uOrders);
    const uTickets = await getTickets(uid);
    setTickets(uTickets);

    setIsLoading(false);
  };

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      user,
      profile,
      activeRole,
      setActiveRole,
      products,
      setProducts,
      cart,
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      wishlist,
      toggleWishlist,
      appliedCoupon,
      applyCouponCode,
      addresses: profile?.addresses || [],
      addAddress,
      removeAddress,
      orders,
      submitOrder,
      tickets,
      addTicket,
      sendMessage,
      notifications: profile?.notifications || [],
      markNotificationRead,
      walletBalance: profile?.walletBalance || 0,
      addWalletBalance,
      isLoading,
      selectedProductId,
      setSelectedProductId,
      mockLogin
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

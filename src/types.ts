export type UserRole = 'Super Admin' | 'Admin' | 'Manager' | 'Seller' | 'Support' | 'Customer';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  walletBalance: number;
  addresses: UserAddress[];
  notifications: AppNotification[];
  createdAt: string;
}

export interface UserAddress {
  id: string;
  title: string;
  receiverName: string;
  receiverPhone: string;
  province: string;
  city: string;
  postalCode: string;
  fullAddress: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface ProductColor {
  name: string;
  code: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  englishName?: string;
  description: string;
  price: number;
  discount: number; // percentage, e.g. 15 for 15%
  rating: number;
  category: string;
  brand: string;
  images: string[];
  stock: number;
  colors: ProductColor[];
  sizes: string[];
  specs: ProductSpec[];
  sellerId: string;
  sellerName: string;
  commentsCount: number;
  createdAt: string;
  isSpecial?: boolean; // برای شگفت‌انگیزها
}

export interface ProductComment {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  likes: number;
  dislikes: number;
}

export interface ProductQuestion {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  question: string;
  answer?: string;
  answerDate?: string;
  date: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  discount: number;
  quantity: number;
  color?: ProductColor;
  size?: string;
  sellerName: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  color?: ProductColor;
  size?: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: OrderItem[];
  totalPrice: number;
  shippingFee: number;
  discountAmount: number;
  tax: number;
  finalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  date: string;
  address: UserAddress;
  trackingCode?: string;
  paymentGateway?: string;
}

export interface SupportTicketMessage {
  id: string;
  sender: 'customer' | 'support' | 'ai';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  status: 'open' | 'closed';
  date: string;
  messages: SupportTicketMessage[];
}

export interface SellerDashboardInfo {
  sellerId: string;
  shopName: string;
  earnings: number;
  balance: number;
  ordersCount: number;
  productsCount: number;
}

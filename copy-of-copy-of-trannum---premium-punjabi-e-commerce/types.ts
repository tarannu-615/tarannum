
export type OrderStatus = 'pending' | 'accepted' | 'processing' | 'shipped' | 'delivered';

export interface ProductVariant {
  color: string;
  sizes: string[];
  images: string[];
}

export interface Product {
  id: string;
  name: string;
  name_bn: string;
  description: string;
  description_bn: string;
  price: number;
  discount_price?: number;
  image_url: string; // Primary image
  variants: ProductVariant[];
  stock: number;
  low_stock_threshold: number;
  category: string;
  show_on_home: boolean;
  is_new_arrival: boolean;
  is_active: boolean;
  created_at?: string;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  latitude?: number;
  longitude?: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  product?: Product;
}

export interface ChatMessage {
  id: string;
  order_id?: string;
  sender_type: 'admin' | 'customer';
  message: string;
  created_at: string;
  session_id: string;
}

export interface HeroContent {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  button_text: string;
}

export interface SiteSettings {
  id: string;
  key: string;
  value: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

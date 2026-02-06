
import React from 'react';
import { 
  ShoppingBag, 
  Home, 
  Search, 
  User, 
  Package, 
  MessageCircle, 
  Settings, 
  LayoutDashboard,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Trash2,
  Plus,
  Minus,
  Check,
  AlertCircle,
  MapPin
} from 'lucide-react';
import { Product } from './types';

export const ICONS = {
  Cart: ShoppingBag,
  Home: Home,
  Search: Search,
  User: User,
  Orders: Package,
  Chat: MessageCircle,
  Settings: Settings,
  Dashboard: LayoutDashboard,
  Logout: LogOut,
  ChevronRight: ChevronRight,
  Menu: Menu,
  X: X,
  Trash: Trash2,
  Plus: Plus,
  Minus: Minus,
  Check: Check,
  Alert: AlertCircle,
  Location: MapPin
};

export const BANGLADESH_DIVISIONS = [
  { en: 'Dhaka', bn: 'ঢাকা' },
  { en: 'Chattogram', bn: 'চট্টগ্রাম' },
  { en: 'Rajshahi', bn: 'রাজশাহী' },
  { en: 'Khulna', bn: 'খুলনা' },
  { en: 'Barishal', bn: 'বরিশাল' },
  { en: 'Sylhet', bn: 'সিলেট' },
  { en: 'Rangpur', bn: 'রংপুর' },
  { en: 'Mymensingh', bn: 'ময়মনসিংহ' }
];

export const CATEGORIES = [
  { 
    id: 'all', 
    en: 'All Collections', 
    bn: 'সব কালেকশন',
    description: 'Explore our full repertoire of artisanal craftsmanship and premium textiles.',
    description_bn: 'কারিগরী দক্ষতা এবং প্রিমিয়াম ফ্যাব্রিকের পূর্ণ সম্ভার দেখুন।',
    image: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&q=80&w=1200'
  },
  { 
    id: 'signature', 
    en: 'Signature Series', 
    bn: 'সিগনেচার সিরিজ',
    description: 'Minimalist luxury defined by superior cotton blends and contemporary refined cuts.',
    description_bn: 'সেরা কটন ব্লেন্ড এবং মার্জিত কাটের মিনিমালিস্ট ডিজাইন।',
    image: 'https://images.unsplash.com/photo-1610398041455-8bc268e05e83?auto=format&fit=crop&q=80&w=1200'
  },
  { 
    id: 'heritage', 
    en: 'Heritage Silk', 
    bn: 'হেরিটেজ সিল্ক',
    description: 'Opulent silk ensembles featuring intricate hand embroidery for prestigious celebrations.',
    description_bn: 'বিশেষ অনুষ্ঠানের জন্য হাতে তৈরি গর্জাস সিল্ক পাঞ্জাবি।',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=1200'
  },
  { 
    id: 'wedding', 
    en: 'Grand Wedding', 
    bn: 'ওয়েডিং স্পেশাল',
    description: 'Regal masterpieces crafted with gold-toned Zari threads and high-grade silk.',
    description_bn: 'সোনালী সুতোর কাজ এবং রাজকীয় ফ্যাব্রিকে তৈরি বিশেষ কালেকশন।',
    image: 'https://images.unsplash.com/photo-1594938384824-022767a58e01?auto=format&fit=crop&q=80&w=1200'
  }
];

export const DUMMY_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Midnight Onyx Signature',
    name_bn: 'মিডনাইট অনিক্স সিগনেচার',
    description: 'A masterpiece of understatement. This deep black premium cotton Punjabi features subtle self-textured patterns and a tailored silhouette for minimalist luxury.',
    description_bn: 'সূক্ষ্ম সেলফ-টেক্সচার্ড প্যাটার্ন সহ একটি গাঢ় কালো প্রিমিয়াম কটন পাঞ্জাবি। মিনিমালিস্ট আভিজাত্যের সেরা উদাহরণ।',
    price: 3800,
    discount_price: 3450,
    image_url: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&q=80&w=800',
    stock: 25,
    low_stock_threshold: 5,
    category: 'signature',
    show_on_home: true,
    is_new_arrival: true,
    is_active: true,
    variants: [
      { color: 'Onyx Black', sizes: ['M', 'L', 'XL'], images: ['https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&q=80&w=800'] }
    ]
  },
  {
    id: '2',
    name: 'Ivory Heritage Silk',
    name_bn: 'আইভরি হেরিটেজ সিল্ক',
    description: 'Lustrous ivory silk with a heavy fall, adorned with delicate hand-stitched silver thread work on the collar, placket, and cuffs.',
    description_bn: 'কলা এবং কাফে সূক্ষ্ম রূপালী সুতোর কাজ করা চমৎকার আইভরি সিল্ক পাঞ্জাবি।',
    price: 6500,
    discount_price: 5900,
    image_url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
    stock: 12,
    low_stock_threshold: 3,
    category: 'heritage',
    show_on_home: true,
    is_new_arrival: true,
    is_active: true,
    variants: [
      { color: 'Ivory', sizes: ['S', 'M', 'L'], images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800'] }
    ]
  },
  {
    id: '3',
    name: 'Royal Crimson Wedding Ensembles',
    name_bn: 'রয়্যাল ক্রিমসন ওয়েডিং এন্সিম্বল',
    description: 'Exquisite hand-worked Zari embroidery on a deep crimson red Jamdani-silk blend. A grand choice for the modern groom.',
    description_bn: 'গাঢ় লাল ফ্যাব্রিকে সোনালী সুতোর গর্জাস এমব্রয়ডারি। বরদের জন্য বিশেষভাবে ডিজাইন করা।',
    price: 12500,
    discount_price: 10800,
    image_url: 'https://images.unsplash.com/photo-1594938384824-022767a58e01?auto=format&fit=crop&q=80&w=800',
    stock: 8,
    low_stock_threshold: 2,
    category: 'wedding',
    show_on_home: true,
    is_new_arrival: false,
    is_active: true,
    variants: [
      { color: 'Crimson Red', sizes: ['M', 'L', 'XL'], images: ['https://images.unsplash.com/photo-1594938384824-022767a58e01?auto=format&fit=crop&q=80&w=800'] }
    ]
  },
  {
    id: '4',
    name: 'Emerald Forest Linen',
    name_bn: 'এমারেল্ড ফরেস্ট লিনেন',
    description: 'Stay cool with our premium breathable linen Punjabi in a rich emerald forest shade. Features natural wooden buttons and side-slit pockets.',
    description_bn: 'চমৎকার এমারেল্ড গ্রিন শেডের আরামদায়ক লিনেন পাঞ্জাবি। গ্রীষ্মের বিকেলের জন্য উপযুক্ত।',
    price: 2950,
    image_url: 'https://images.unsplash.com/photo-1610398041455-8bc268e05e83?auto=format&fit=crop&q=80&w=800',
    stock: 30,
    low_stock_threshold: 10,
    category: 'signature',
    show_on_home: false,
    is_new_arrival: false,
    is_active: true,
    variants: [
      { color: 'Emerald Green', sizes: ['M', 'L', 'XL', 'XXL'], images: ['https://images.unsplash.com/photo-1610398041455-8bc268e05e83?auto=format&fit=crop&q=80&w=800'] }
    ]
  },
  {
    id: '5',
    name: 'Saffron Dusk Artisan',
    name_bn: 'স্যাফ্রন ডাস্ক কারিগরী',
    description: 'Hand-loomed textured cotton with a unique saffron hue inspired by the desert dusk. Each piece carries a unique weave footprint.',
    description_bn: 'কাঠের বোতাম সহ অনন্য জাফরান শেডের হাতে তৈরি সুতির পাঞ্জাবি।',
    price: 2600,
    discount_price: 2250,
    image_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800',
    stock: 15,
    low_stock_threshold: 5,
    category: 'signature',
    show_on_home: true,
    is_new_arrival: true,
    is_active: true,
    variants: [
      { color: 'Saffron', sizes: ['S', 'M', 'L'], images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800'] }
    ]
  },
  {
    id: '6',
    name: 'Indigo Night Micro-Striped',
    name_bn: 'ইন্ডিগো নাইট স্ট্রাইপড',
    description: 'Contemporary indigo blue Punjabi with vertical micro-stripes and a Mandarin collar. Engineered for a sharp, modern slim-fit profile.',
    description_bn: 'লম্বা এবং স্লিম লুকের জন্য ভার্টিক্যাল মাইক্রো-স্ট্রাইপ সহ আধুনিক ইন্ডিগো ব্লু পাঞ্জাবি।',
    price: 3400,
    image_url: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&q=80&w=800',
    stock: 20,
    low_stock_threshold: 5,
    category: 'signature',
    show_on_home: false,
    is_new_arrival: true,
    is_active: true,
    variants: [
      { color: 'Indigo', sizes: ['M', 'L', 'XL'], images: ['https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&q=80&w=800'] }
    ]
  }
];

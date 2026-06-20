export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category_id: string;
  stock: number;
  featured: boolean;
  images: string[];
  created_at?: any;
}

export interface Category {
  id: string;
  name: string;
  image?: string;
}

export type OrderStatus = 'New' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  customer_name: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  notes?: string;
  product_id: string;
  product_name?: string;
  quantity: number;
  shipping_price: number;
  total_price: number;
  status: OrderStatus;
  created_at?: any;
}

export interface ShippingPrice {
  id: string;
  wilaya: string;
  price: number;
}

export interface StoreSettings {
  id: string;
  brand_name: string;
  logo_url?: string;
  facebook_url?: string;
  instagram_url?: string;
  tiktok_url?: string;
  whatsapp_number?: string;
  location_text?: string;
  hero_title?: string;
  hero_subtitle?: string;
  hero_product_id?: string;
}

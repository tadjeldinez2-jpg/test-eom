import { db } from './firebase';
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { createClient } from '@supabase/supabase-js';
import { Product, Category, Order, ShippingPrice, StoreSettings } from './types';

// Detect Supabase config - will be injected by Netlify during build
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = () => {
  return !!(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('https://'));
};

export const supabase = isSupabaseConfigured() 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// Helper to normalize timestamps for client sorting / rendering
export function normalizeTimestamp(val: any) {
  if (!val) return { seconds: Math.floor(Date.now() / 1000) };
  if (typeof val === 'object' && val !== null && 'seconds' in val) return val;
  if (val instanceof Date) return { seconds: Math.floor(val.getTime() / 1000) };
  if (typeof val === 'string') return { seconds: Math.floor(new Date(val).getTime() / 1000) };
  return { seconds: Math.floor(Date.now() / 1000) };
}

// Global API Service bridging Firestore and Supabase
export const dbService = {
  // ---- CONNECTION INFO ----
  getDatabaseEngine(): 'Supabase' | 'Firestore' {
    return isSupabaseConfigured() ? 'Supabase' : 'Firestore';
  },

  // ---- CATEGORIES ----
  async getCategories(): Promise<Category[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('categories').select('*');
      if (error) throw error;
      return (data || []) as Category[];
    } else {
      const snap = await getDocs(collection(db, 'categories'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Category));
    }
  },

  async addCategory(id: string, name: string, image: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('categories').insert([{ id, name, image }]);
      if (error) throw error;
    } else {
      await setDoc(doc(db, 'categories', id), { name, image });
    }
  },

  async deleteCategory(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
    } else {
      await deleteDoc(doc(db, 'categories', id));
    }
  },

  // ---- SHIPPING PRICES ----
  async getShippingPrices(): Promise<ShippingPrice[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('shipping_prices').select('*');
      if (error) throw error;
      return (data || []) as ShippingPrice[];
    } else {
      const snap = await getDocs(collection(db, 'shippingPrices'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as ShippingPrice));
    }
  },

  async addShippingPrice(shipping: Omit<ShippingPrice, 'id'>): Promise<void> {
    const id = 'ship-' + Math.floor(Math.random() * 100000);
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('shipping_prices').insert([{ id, wilaya: shipping.wilaya, price: shipping.price }]);
      if (error) throw error;
    } else {
      await setDoc(doc(db, 'shippingPrices', id), shipping);
    }
  },

  async updateShippingPrice(id: string, shipping: Partial<ShippingPrice>): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('shipping_prices').update(shipping).eq('id', id);
      if (error) throw error;
    } else {
      await updateDoc(doc(db, 'shippingPrices', id), shipping);
    }
  },

  async deleteShippingPrice(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('shipping_prices').delete().eq('id', id);
      if (error) throw error;
    } else {
      await deleteDoc(doc(db, 'shippingPrices', id));
    }
  },

  // ---- PRODUCTS ----
  async getProducts(): Promise<Product[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('products').select('*');
      if (error) throw error;
      return (data || []).map(p => ({
        ...p,
        images: Array.isArray(p.images) ? p.images : JSON.parse(p.images || '[]'),
        created_at: normalizeTimestamp(p.created_at)
      })) as Product[];
    } else {
      const snap = await getDocs(collection(db, 'products'));
      return snap.docs.map(d => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          created_at: normalizeTimestamp(data.created_at)
        } as Product;
      });
    }
  },

  async addProduct(product: Omit<Product, 'id'>): Promise<string> {
    const id = 'prod-' + Math.floor(Math.random() * 100000);
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('products').insert([{
        id,
        name: product.name,
        description: product.description,
        price: product.price,
        category_id: product.category_id,
        stock: product.stock,
        featured: product.featured,
        images: product.images,
        created_at: new Date().toISOString()
      }]);
      if (error) throw error;
      return id;
    } else {
      await setDoc(doc(db, 'products', id), {
        ...product,
        created_at: new Date()
      });
      return id;
    }
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const dataToUpdate: any = { ...product };
      delete dataToUpdate.id;
      // If array is passed directly, keep it as is (Supabase automatically encodes JSON arrays)
      const { error } = await supabase.from('products').update(dataToUpdate).eq('id', id);
      if (error) throw error;
    } else {
      await updateDoc(doc(db, 'products', id), product);
    }
  },

  async deleteProduct(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
    } else {
      await deleteDoc(doc(db, 'products', id));
    }
  },

  // ---- SETTINGS ----
  async getSettings(): Promise<StoreSettings | null> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('settings').select('*').eq('id', 'store').maybeSingle();
      if (error) throw error;
      return data as StoreSettings | null;
    } else {
      const settingsSnap = await getDocs(collection(db, 'settings'));
      const list = settingsSnap.docs.map(d => ({ id: d.id, ...d.data() } as StoreSettings));
      return list.find(s => s.id === 'store') || list[0] || null;
    }
  },

  async saveSettings(settings: StoreSettings): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('settings').upsert([settings]);
      if (error) throw error;
    } else {
      await setDoc(doc(db, 'settings', settings.id), settings);
    }
  },

  // ---- ORDERS ----
  async getOrders(): Promise<Order[]> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.from('orders').select('*');
      if (error) throw error;
      return (data || []).map(o => ({
        ...o,
        created_at: normalizeTimestamp(o.created_at)
      })) as Order[];
    } else {
      const snap = await getDocs(collection(db, 'orders'));
      return snap.docs.map(d => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          created_at: normalizeTimestamp(data.created_at)
        } as Order;
      });
    }
  },

  async addOrder(order: Omit<Order, 'id'>): Promise<string> {
    const id = 'ord-' + Math.floor(100000 + Math.random() * 90000);
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('orders').insert([{
        id,
        customer_name: order.customer_name,
        phone: order.phone,
        wilaya: order.wilaya,
        commune: order.commune,
        address: order.address,
        notes: order.notes,
        product_id: order.product_id,
        product_name: order.product_name,
        quantity: order.quantity,
        shipping_price: order.shipping_price,
        total_price: order.total_price,
        status: order.status,
        created_at: new Date().toISOString()
      }]);
      if (error) throw error;
      return id;
    } else {
      await setDoc(doc(db, 'orders', id), {
        ...order,
        created_at: new Date()
      });
      return id;
    }
  },

  async updateOrderStatus(id: string, status: Order['status']): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('orders').update({ status }).eq('id', id);
      if (error) throw error;
    } else {
      await updateDoc(doc(db, 'orders', id), { status });
    }
  },

  async deleteOrder(id: string): Promise<void> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
    } else {
      await deleteDoc(doc(db, 'orders', id));
    }
  }
};

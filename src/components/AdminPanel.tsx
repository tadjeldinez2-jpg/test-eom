import React, { useState, useEffect } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, seedDatabaseIfEmpty, handleFirestoreError, OperationType } from '../firebase';
import { dbService, isSupabaseConfigured } from '../db';
import { Product, Category, Order, ShippingPrice, OrderStatus, StoreSettings } from '../types';
import ImageUploadCompressor from './ImageUploadCompressor';
import GalleryUploadCompressor from './GalleryUploadCompressor';
import { 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  TrendingUp, 
  Package, 
  Tag, 
  ClipboardList, 
  Map, 
  DollarSign, 
  Save, 
  X, 
  RefreshCw,
  LogOut,
  AlertCircle,
  ShieldCheck,
  Star,
  SlidersHorizontal,
  MapPin,
  Database
} from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  categories: Category[];
  orders: Order[];
  shippingPrices: ShippingPrice[];
  onRefreshData: () => Promise<void>;
  isAdminUser: boolean;
  onLoginSuccess: () => void;
  onLogoutSuccess: () => void;
  storeSettings?: StoreSettings | null;
}

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'shipping' | 'settings';

export default function AdminPanel({
  products,
  categories,
  orders,
  shippingPrices,
  onRefreshData,
  isAdminUser,
  onLoginSuccess,
  onLogoutSuccess,
  storeSettings
}: AdminPanelProps) {
  // Tabs & loading
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Login UI states
  const [authError, setAuthError] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Forms states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: 0,
    category_id: '',
    stock: 5,
    featured: false,
    images: ['']
  });

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryImage, setNewCategoryImage] = useState('tag');

  const [editingShipping, setEditingShipping] = useState<ShippingPrice | null>(null);
  const [shippingForm, setShippingForm] = useState({
    wilaya: '',
    price: 0
  });

  // Filters for orders
  const [orderFilter, setOrderFilter] = useState<string>('All');
  const [orderSearch, setOrderSearch] = useState('');

  // Store Settings Form State
  const [settingsForm, setSettingsForm] = useState({
    brand_name: 'EL-DJAZAÏR RETAIL',
    logo_url: '',
    facebook_url: '#',
    instagram_url: '#',
    tiktok_url: '#',
    whatsapp_number: '+213555555555',
    location_text: 'Full Algiers Office Delivery',
    hero_title: '',
    hero_subtitle: '',
    hero_product_id: '',
  });

  useEffect(() => {
    if (storeSettings) {
      setSettingsForm({
        brand_name: storeSettings.brand_name || 'EL-DJAZAÏR RETAIL',
        logo_url: storeSettings.logo_url || '',
        facebook_url: storeSettings.facebook_url || '#',
        instagram_url: storeSettings.instagram_url || '#',
        tiktok_url: storeSettings.tiktok_url || '',
        whatsapp_number: storeSettings.whatsapp_number || '',
        location_text: storeSettings.location_text || 'Full Algiers Office Delivery',
        hero_title: storeSettings.hero_title || '',
        hero_subtitle: storeSettings.hero_subtitle || '',
        hero_product_id: storeSettings.hero_product_id || '',
      });
    }
  }, [storeSettings]);

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await dbService.saveSettings({
        id: 'store',
        brand_name: settingsForm.brand_name.trim(),
        logo_url: settingsForm.logo_url.trim(),
        facebook_url: settingsForm.facebook_url.trim(),
        instagram_url: settingsForm.instagram_url.trim(),
        tiktok_url: settingsForm.tiktok_url.trim(),
        whatsapp_number: settingsForm.whatsapp_number.trim(),
        location_text: settingsForm.location_text.trim(),
        hero_title: settingsForm.hero_title.trim(),
        hero_subtitle: settingsForm.hero_subtitle.trim(),
        hero_product_id: settingsForm.hero_product_id,
      });
      setSuccessMsg('Store brand parameters and settings updated successfully!');
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update store settings.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-clear notifications
  useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(''), 4000);
      return () => clearTimeout(t);
    }
  }, [successMsg]);

  useEffect(() => {
    if (errorMsg) {
      const t = setTimeout(() => setErrorMsg(''), 4000);
      return () => clearTimeout(t);
    }
  }, [errorMsg]);

  const handleCredentialsLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (usernameInput === 'admin' && passwordInput === 'admin123') {
      onLoginSuccess();
    } else {
      setAuthError('Invalid administrator credentials.');
    }
  };

  // Google Login Auth handler
  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user.email;
      if (email === 'tadjeldinez2@gmail.com') {
        // Bootstrap in db if running on Firebase
        if (!isSupabaseConfigured()) {
          try {
            const { doc, setDoc } = await import('firebase/firestore');
            const { db } = await import('../firebase');
            await setDoc(doc(db, 'admins', result.user.uid), { email }, { merge: true });
          } catch (e) {
            console.warn('Skipping admin bootstrap registration during login: ', e);
          }
        }
        onLoginSuccess();
      } else {
        await signOut(auth);
        setAuthError('Unauthorized: Access to this console is restricted to the Store Owner (tadjeldinez2@gmail.com).');
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed. Please try again.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      onLogoutSuccess();
    } catch (err) {
      console.error(err);
    }
  };

  // Seeding trigger
  const handleTriggerSeed = async () => {
    setLoading(true);
    try {
      await seedDatabaseIfEmpty();
      await onRefreshData();
      setSuccessMsg('Store database reset and successfully seeded with defaults!');
    } catch (err: any) {
      setErrorMsg('Failed to seed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Format currency
  const formatDZD = (num: number) => {
    return num.toLocaleString() + ' DZD';
  };

  // Summary Metrics
  const totalRevenue = orders
    .filter(o => o.status === 'Confirmed' || o.status === 'Delivered' || o.status === 'Shipped')
    .reduce((sum, o) => sum + (o.total_price || 0), 0);

  const pendingOrdersCount = orders.filter(o => o.status === 'New').length;
  const lowStockCount = products.filter(p => p.stock <= 3).length;

  // PRODUCT CRUD
  const initProductForm = (prod: Product | null) => {
    if (prod) {
      setEditingProduct(prod);
      setProductForm({
        name: prod.name,
        description: prod.description || '',
        price: prod.price,
        category_id: prod.category_id,
        stock: prod.stock,
        featured: prod.featured || false,
        images: prod.images && prod.images.length > 0 ? [...prod.images] : ['']
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        price: 0,
        category_id: categories[0]?.id || '',
        stock: 5,
        featured: false,
        images: ['']
      });
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name || productForm.price <= 0) return;

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const activeImages = productForm.images.filter(img => img.trim() !== '');
    if (activeImages.length === 0) {
      activeImages.push('https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80');
    }

    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: Number(productForm.price),
      category_id: productForm.category_id,
      stock: Number(productForm.stock),
      featured: Boolean(productForm.featured),
      images: activeImages
    };

    try {
      if (editingProduct) {
        // Edit Mode
        await dbService.updateProduct(editingProduct.id, payload);
        setSuccessMsg(`Product "${payload.name}" updated successfully.`);
      } else {
        // Add Mode
        await dbService.addProduct(payload);
        setSuccessMsg(`New product "${payload.name}" launched!`);
      }
      setEditingProduct(null);
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg('Error saving product: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this product listing? This action cannot be undone.')) return;
    setLoading(true);
    try {
      await dbService.deleteProduct(id);
      setSuccessMsg('Product successfully deleted.');
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg('Error deleting: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // CATEGORY ACTIONS
  const handleCategoryCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setLoading(true);
    try {
      const customId = 'cat-' + newCategoryName.trim().toLowerCase().replace(/\s+/g, '-');
      await dbService.addCategory(customId, newCategoryName.trim(), newCategoryImage);
      setSuccessMsg(`Category "${newCategoryName}" created!`);
      setNewCategoryName('');
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg('Category save failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category? Associated products will have undefined categories.')) return;
    setLoading(true);
    try {
      await dbService.deleteCategory(id);
      setSuccessMsg('Category deleted.');
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg('Category deletion failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // SHIPPING RATE ACTIONS
  const handleShippingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingForm.wilaya || shippingForm.price < 0) return;
    setLoading(true);
    try {
      if (editingShipping) {
        await dbService.updateShippingPrice(editingShipping.id, {
          wilaya: shippingForm.wilaya,
          price: Number(shippingForm.price)
        });
        setSuccessMsg(`Shipping cost for ${shippingForm.wilaya} updated.`);
      } else {
        await dbService.addShippingPrice({
          wilaya: shippingForm.wilaya,
          price: Number(shippingForm.price)
        });
        setSuccessMsg(`Created shipping price for ${shippingForm.wilaya}`);
      }
      setEditingShipping(null);
      setShippingForm({ wilaya: '', price: 0 });
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg('Shipping update failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteShipping = async (id: string) => {
    if (!window.confirm('Delete this shipping rate mapping?')) return;
    setLoading(true);
    try {
      await dbService.deleteShippingPrice(id);
      setSuccessMsg('Shipping price rate removed.');
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ORDER ACTIONS
  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setLoading(true);
    try {
      await dbService.updateOrderStatus(orderId, status);
      setSuccessMsg(`Order marked as ${status}.`);
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg('Status update failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to delete this customer order history?')) return;
    setLoading(true);
    try {
      await dbService.deleteOrder(orderId);
      setSuccessMsg('Order removed from records.');
      await onRefreshData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // LOGIN WALL
  if (!isAdminUser) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white border border-slate-200 rounded-2xl shadow-xl text-center space-y-md">
        <div className="w-16 h-16 bg-blue-50 text-primary rounded-full flex items-center justify-center mx-auto border border-blue-100 mb-2">
          <SecurityIcon className="w-8 h-8" />
        </div>
        <h2 className="font-headline-sm text-headline-sm font-bold text-slate-800 tracking-tight">
          Store Administration Portal
        </h2>
        <p className="font-body-md text-slate-500 text-sm leading-relaxed">
          Access is restricted strictly to verified store administrators. Login using Google or the temporary test credentials.
        </p>

        {authError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded text-xs font-semibold text-left flex items-start gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <button 
          onClick={handleGoogleLogin}
          type="button"
          className="w-full flex items-center justify-center gap-3 bg-slate-900 override-bg-black-hover-target hover:bg-black text-white py-3 px-4 rounded-lg font-bold transition-all border border-slate-800 shadow-sm text-xs cursor-pointer"
        >
          {/* Flat stylized Google G Icon */}
          <span className="font-bold">G</span>
          <span>Sign In as Store Owner (Google)</span>
        </button>

        <div className="relative pt-2 pb-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-[10px] font-bold text-slate-400 tracking-wider">or sign in with credentials</span>
          </div>
        </div>

        <form onSubmit={handleCredentialsLogin} className="space-y-4 text-left">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Username</label>
            <input 
              type="text" 
              value={usernameInput} 
              onChange={e => setUsernameInput(e.target.value)} 
              placeholder="e.g. admin" 
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-700 focus:border-primary focus:bg-white transition-all shadow-inner-sm"
              required
            />
          </div>
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Password</label>
            <input 
              type="password" 
              value={passwordInput} 
              onChange={e => setPasswordInput(e.target.value)} 
              placeholder="••••••••" 
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-700 focus:border-primary focus:bg-white transition-all shadow-inner-sm"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-all text-xs cursor-pointer text-center flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Login with Username/Password</span>
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400">
          <p>Eligible Administrator Email:</p>
          <code className="text-slate-500 bg-slate-50 px-2 py-1 rounded select-all font-mono font-semibold">tadjeldinez2@gmail.com</code>
        </div>
      </div>
    );
  }

  // Filtered orders list mapping
  const filteredOrders = orders
    .filter(o => {
      if (orderFilter !== 'All' && o.status !== orderFilter) return false;
      if (orderSearch) {
        const query = orderSearch.toLowerCase();
        return (
          o.customer_name.toLowerCase().includes(query) ||
          o.phone.includes(query) ||
          o.wilaya.toLowerCase().includes(query) ||
          (o.id || '').toLowerCase().includes(query)
        );
      }
      return true;
    });

  return (
    <div className="max-w-container-max mx-auto px-gutter my-8 space-y-lg">
      
      {/* Admin Title / Action bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-slate-950 text-white rounded-2xl border border-slate-800 shadow-lg gap-4">
        <div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center gap-1.5 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Authorized Admin Mode
          </span>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">El-Djazair Store Manager Dashboard</h1>
          {!auth.currentUser && (
            <div className="mt-3 text-xs text-amber-300 font-semibold bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg flex items-center gap-2 max-w-xl animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>You are logged in via local credentials. To enable writes to products, categories, or settings, please sign out and sign in using the <strong>Google Sign-In</strong> option with email <code className="text-amber-200 bg-amber-950/40 px-1 rounded">tadjeldinez2@gmail.com</code>.</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleTriggerSeed}
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 rounded font-bold text-xs flex items-center gap-1.5 transition-all text-slate-300"
            disabled={loading}
            title="SOW Reset Seed Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reset Demo Seeds</span>
          </button>
          
          <button 
            onClick={handleSignOut}
            className="px-4 py-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 rounded font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Notifications banner */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm font-semibold flex items-center gap-3 animate-fade-in shadow-sm">
          <Check className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg text-sm font-semibold flex items-center gap-3 animate-fade-in shadow-sm">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 pb-0.5 scrollbar-thin">
        <button 
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'overview' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Overview</span>
        </button>
        <button 
          onClick={() => { setActiveTab('products'); initProductForm(null); }}
          className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'products' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Products ({products.length})</span>
        </button>
        <button 
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'categories' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Categories ({categories.length})</span>
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'orders' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Orders ({orders.length})</span>
          {pendingOrdersCount > 0 && (
            <span className="bg-red-550 text-white bg-red-500 rounded-full w-4 h-4 text-[9px] flex items-center justify-center font-bold">
              {pendingOrdersCount}
            </span>
          )}
        </button>
        <button 
          onClick={() => setActiveTab('shipping')}
          className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'shipping' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Map className="w-4 h-4" />
          <span>Shipping Rates ({shippingPrices.length})</span>
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'settings' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Branding & Settings</span>
        </button>
        <button 
          onClick={() => setActiveTab('supabase')}
          className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'supabase' 
              ? 'border-primary text-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Netlify & Supabase</span>
        </button>
      </div>

      {/* --- TAB CONTENT: OVERVIEW --- */}
      {activeTab === 'overview' && (
        <div className="space-y-md">
          {/* Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
            
            <div className="p-6 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Sales (DZD)</span>
                <p className="font-mono text-xl font-bold text-slate-800">{formatDZD(totalRevenue)}</p>
                <p className="text-[10px] text-emerald-600 font-semibold">Confirmed / Shipped / Delivered</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders</span>
                <p className="font-mono text-xl font-bold text-slate-800">{orders.length}</p>
                <p className="text-[10px] text-slate-500 font-semibold">{pendingOrdersCount} New pending order(s)</p>
              </div>
              <div className="p-3 bg-blue-50 text-primary rounded-lg shrink-0">
                <ClipboardList className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Listings</span>
                <p className="font-mono text-xl font-bold text-slate-800">{products.length}</p>
                <p className="text-[10px] text-slate-500 font-semibold">Spread over {categories.length} categories</p>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                <Package className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Low Stock items</span>
                <p className="font-mono text-xl font-bold text-slate-800">{lowStockCount}</p>
                <p className="text-[10px] text-amber-600 font-semibold">Requires immediate inventory check</p>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Quick Info Alerts */}
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-md text-slate-600">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" />
              <span>Algerian COD Flow Guide for Storeowners</span>
            </h3>
            <div className="text-xs leading-relaxed space-y-2 max-w-3xl text-slate-500">
              <p>1. When a checkout order arrives, it enters the system marked as <strong className="text-blue-600">New</strong>.</p>
              <p>2. Call the customer to confirm details and Wilaya shipping tariff. Change status to <strong className="text-amber-600">Confirmed</strong>.</p>
              <p>3. Pack findings and transfer to shipping carrier (e.g. Yalidine/ZR Express). Mark as <strong className="text-indigo-600">Shipped</strong>.</p>
              <p>4. Once shipping carrier collects DZD cash and completes delivery, mark order status as <strong className="text-emerald-600">Delivered</strong> to update sales metrics.</p>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: PRODUCTS --- */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg items-start">
          
          {/* Form Create/Edit Product */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-md">
            <h3 className="font-bold text-slate-800 text-sm border-b pb-3">
              {editingProduct ? `Edit Listing: ${editingProduct.name}` : 'Launch New Product'}
            </h3>
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Product Title</label>
                <input 
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="WH-1000XM5 Wireless Headphones"
                  className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm focus:ring-1 focus:ring-primary"
                  type="text"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Price (DZD)</label>
                  <input 
                    value={productForm.price || ''}
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    placeholder="54000"
                    className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm font-mono"
                    type="number"
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Stock Qty</label>
                  <input 
                    value={productForm.stock || ''}
                    onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                    placeholder="10"
                    className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm font-mono"
                    type="number"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Category Group</label>
                <select 
                  value={productForm.category_id}
                  onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                  className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm focus:ring-1 focus:ring-primary"
                  required
                >
                  <option value="">-- Choose Category --</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                <GalleryUploadCompressor
                  id="product-gallery-upload"
                  label="Product Photo Gallery"
                  values={productForm.images || []}
                  onChange={(vals) => setProductForm({ ...productForm, images: vals })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Product Description</label>
                <textarea 
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Technical highlights, specifications, details..."
                  className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-xs h-24 whitespace-pre-wrap leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-2 py-1">
                <input 
                  type="checkbox" 
                  id="featuredCheck"
                  checked={productForm.featured}
                  onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                  className="w-4 h-4 text-primary"
                />
                <label htmlFor="featuredCheck" className="text-xs font-semibold text-slate-600 cursor-pointer">
                  Feature on homepage Best Sellers
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  type="submit"
                  disabled={loading}
                  className="flex-grow py-2.5 bg-primary hover:bg-blue-700 text-white rounded font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingProduct ? 'Update Listing' : 'Publish Product'}</span>
                </button>
                {editingProduct && (
                  <button 
                    onClick={() => initProductForm(null)}
                    type="button"
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded transition-all"
                    title="Cancel Edit"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Products listings Table / Cards */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <h3 className="font-bold text-slate-800 text-sm p-6 border-b">
              Active Store Catalog Products ({products.length})
            </h3>
            
            {/* Desktop Table: Hidden on smaller screens */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-4 w-16">Image</th>
                    <th className="p-4">Name</th>
                    <th className="p-4 w-28">Category</th>
                    <th className="p-4 w-28">Price</th>
                    <th className="p-4 w-20">Stock</th>
                    <th className="p-4 w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-750">
                  {products.map(p => {
                    const group = categories.find(c => c.id === p.category_id)?.name || 'General';
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <img 
                            src={p.images?.[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80'} 
                            alt={p.name} 
                            className="w-10 h-10 object-cover rounded border border-slate-100" 
                            referrerPolicy="no-referrer"
                          />
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-850 text-slate-800">{p.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">{p.id}</div>
                          {p.featured && (
                            <span className="bg-blue-50 text-blue-600 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded tracking-wider border border-blue-100 mt-1 inline-block">
                              Best Seller
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-semibold text-slate-600">{group}</td>
                        <td className="p-4 font-mono font-bold text-slate-800">{formatDZD(p.price)}</td>
                        <td className="p-4 font-mono">
                          <span className={`font-bold ${p.stock <= 3 ? 'text-red-500' : 'text-slate-700'}`}>
                            {p.stock} pcs
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button 
                              type="button"
                              onClick={() => initProductForm(p)}
                              className="p-1.5 text-blue-500 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                              title="Edit item"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                              title="Delete item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards: Show only on phones */}
            <div className="block md:hidden divide-y divide-slate-100 text-xs">
              {products.map(p => {
                const group = categories.find(c => c.id === p.category_id)?.name || 'General';
                return (
                  <div key={p.id} className="p-4 flex items-center gap-3 hover:bg-slate-50/50 transition-colors">
                    {/* Compact Image */}
                    <img 
                      src={p.images?.[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80'} 
                      alt={p.name} 
                      className="w-12 h-12 object-cover rounded-lg border border-slate-150 shrink-0 bg-slate-50" 
                      referrerPolicy="no-referrer"
                    />

                    {/* Meta info */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <h4 className="font-bold text-slate-800 text-xs truncate leading-normal" title={p.name}>
                          {p.name}
                        </h4>
                        <span className="font-mono font-bold text-slate-900 shrink-0 text-right text-xs">
                          {formatDZD(p.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                        <span className="bg-slate-100/85 text-slate-600 font-semibold px-1.5 py-0.5 rounded">
                          {group}
                        </span>
                        <span className={`font-semibold px-1.5 py-0.5 rounded ${
                          p.stock <= 3 
                            ? 'text-rose-600 bg-rose-50 border border-rose-100/50' 
                            : 'text-slate-500 bg-slate-50 border border-slate-200/50'
                        }`}>
                          Stock: {p.stock}
                        </span>
                        {p.featured && (
                          <span className="bg-blue-50 text-blue-600 font-bold px-1.5 py-0.5 rounded tracking-wide border border-blue-100">
                            Best Seller
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions panel */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button 
                        type="button"
                        onClick={() => initProductForm(p)}
                        className="p-2 text-blue-500 hover:bg-blue-50 active:scale-95 rounded-lg border border-transparent hover:border-blue-100/50 transition-all cursor-pointer"
                        title="Edit entry"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 active:scale-95 rounded-lg border border-transparent hover:border-rose-100/50 transition-all cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* General empty text banner */}
            {products.length === 0 && (
              <div className="text-center p-12 text-slate-400 text-xs">
                No products are found in your store catalogs. Click "Reset Demo Seeds" to populate mockup catalog items instantly.
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: CATEGORIES --- */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg items-start">
          
          {/* Add Category */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-md">
            <h3 className="font-bold text-slate-800 text-sm border-b pb-3">
              Add New Category
            </h3>
            <form onSubmit={handleCategoryCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Category Name</label>
                <input 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Computing, Audio, Shoes"
                  className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm focus:ring-1 focus:ring-primary"
                  type="text"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Icon Category Name (Google Icons reference)</label>
                <input 
                  value={newCategoryImage}
                  onChange={(e) => setNewCategoryImage(e.target.value)}
                  placeholder="watch or devices"
                  className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm focus:ring-1 focus:ring-primary"
                  type="text"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-primary hover:bg-blue-700 text-white rounded font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all mt-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create Category</span>
              </button>
            </form>
          </div>

          {/* Table List Categories / Cards */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <h3 className="font-bold text-slate-800 text-sm p-6 border-b">
              Active Store Categories ({categories.length})
            </h3>
            
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-4">Category ID (Url Slug)</th>
                    <th className="p-4">Display Label Name</th>
                    <th className="p-4 w-40">Associated Icon ID</th>
                    <th className="p-4 w-24 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {categories.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/50 transition-colors text-slate-750">
                      <td className="p-4 font-mono font-bold text-slate-800">{c.id}</td>
                      <td className="p-4 font-bold text-slate-750">{c.name}</td>
                      <td className="p-4 text-slate-400 font-mono italic">{c.image || 'None'}</td>
                      <td className="p-4 text-right">
                        <button 
                          type="button"
                          onClick={() => handleDeleteCategory(c.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors inline-block cursor-pointer"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List View */}
            <div className="block md:hidden divide-y divide-slate-100 text-xs">
              {categories.map(c => (
                <div key={c.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-800">{c.name}</h4>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                      <span>id: {c.id}</span>
                      <span>•</span>
                      <span>icon: {c.image || 'None'}</span>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 active:scale-95 rounded-lg border border-transparent hover:border-rose-100/55 transition-all cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Empty view */}
            {categories.length === 0 && (
              <div className="text-center p-12 text-slate-400 text-xs">
                No categories found. Click Reset Demo Seeds to load.
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: ORDERS --- */}
      {activeTab === 'orders' && (
        <div className="space-y-md">
          {/* Controls bar */}
          <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Status Tabs Filters */}
            <div className="flex border border-slate-200 bg-slate-50 rounded p-1 flex-wrap gap-1">
              {['All', 'New', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(st => (
                <button 
                  key={st}
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1.5 text-xs font-bold rounded transition-all ${
                    orderFilter === st 
                      ? 'bg-primary text-white shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Local search input */}
            <div className="flex items-center border border-slate-200 px-3 py-1.5 bg-slate-50 text-sm rounded w-full sm:w-64">
              <input 
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search phone or name..."
                className="bg-transparent border-none outline-none w-full text-slate-800 placeholder-slate-400 text-xs"
                type="text"
              />
              <X 
                onClick={() => setOrderSearch('')} 
                className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" 
              />
            </div>
          </div>

          {/* Orders tables / cards mapping */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <h3 className="font-bold text-slate-800 text-sm p-6 border-b">
              Customer Cash on Delivery Orders Processing List ({filteredOrders.length})
            </h3>
            
            {/* Desktop Orders Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Algerian Address</th>
                    <th className="p-4">Product / Qty</th>
                    <th className="p-4 w-32">Total Paid</th>
                    <th className="p-4 w-36">Status</th>
                    <th className="p-4 w-12 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredOrders.map(o => {
                    const statusColorMap = {
                      New: 'bg-blue-50 text-blue-700 border-blue-200',
                      Confirmed: 'bg-amber-50 text-amber-700 border-amber-200',
                      Shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                      Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      Cancelled: 'bg-red-50 text-red-700 border-red-200'
                    };

                    return (
                      <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                        
                        {/* Customer Column */}
                        <td className="p-4 space-y-1">
                          <div className="font-bold text-slate-800 text-sm">{o.customer_name}</div>
                          <div className="font-mono text-slate-500 font-bold tracking-tight text-xs flex items-center gap-1 bg-slate-100/60 px-2 py-0.5 rounded w-max select-all">
                            📞 {o.phone}
                          </div>
                          {o.notes && (
                            <div className="text-[10px] text-slate-400 bg-amber-500/5 border border-amber-500/10 p-1.5 rounded text-left max-w-xs italic line-clamp-1" title={o.notes}>
                              <strong>Notes:</strong> {o.notes}
                            </div>
                          )}
                        </td>

                        {/* Location Column */}
                        <td className="p-4 space-y-1">
                          <div className="font-semibold text-slate-700 font-mono">📍 {o.wilaya} ({o.commune})</div>
                          <div className="text-slate-400 text-[11px] max-w-sm font-sans line-clamp-1">{o.address}</div>
                        </td>

                        {/* Product info Column */}
                        <td className="p-4 space-y-1">
                          <div className="font-bold text-slate-800">{o.product_name || 'Premium Item'}</div>
                          <div className="text-[10px] text-slate-440 text-slate-400 font-mono">Product ID: {o.product_id}</div>
                          <div className="text-[10px] font-bold text-primary mt-1 select-none">
                            Qty: <span className="bg-slate-100 px-2.5 py-0.5 rounded text-sm text-slate-800">{o.quantity}</span>
                          </div>
                        </td>

                        {/* Financial calculation */}
                        <td className="p-4 space-y-1">
                          <div className="font-mono font-black text-slate-900 text-sm">{formatDZD(o.total_price)}</div>
                          <div className="text-[10px] text-slate-400 font-mono">Includes {formatDZD(o.shipping_price)} shipping</div>
                        </td>

                        {/* Interactive Status workflow Select */}
                        <td className="p-4">
                          <div className="space-y-1.5">
                            <span className={`inline-block px-2.5 py-1 text-[10px] font-bold rounded uppercase tracking-wider border ${statusColorMap[o.status]}`}>
                              {o.status}
                            </span>
                            <select 
                              value={o.status}
                              onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as OrderStatus)}
                              className="w-full text-[10.5px] p-1 bg-slate-50 border border-slate-200 rounded outline-none text-slate-700"
                            >
                              <option value="New">New</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>
                        </td>

                        {/* Actions Control column */}
                        <td className="p-4 text-right">
                          <button 
                            type="button"
                            onClick={() => handleDeleteOrder(o.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors inline-block cursor-pointer"
                            title="Remove order record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden divide-y divide-slate-100 text-xs">
              {filteredOrders.map(o => {
                const statusColorMap = {
                  New: 'bg-blue-50 text-blue-700 border-blue-200/50 text-blue-700',
                  Confirmed: 'bg-amber-50 text-amber-900 border-amber-200/50 text-amber-700',
                  Shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200/50 text-indigo-700',
                  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200/50 text-emerald-700',
                  Cancelled: 'bg-rose-50 border-rose-200 text-rose-605'
                };

                return (
                  <div key={o.id} className="p-4 space-y-3 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900 text-sm leading-snug">{o.customer_name}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5 font-bold">Order ID: {o.id}</div>
                      </div>
                      <span className={`inline-block px-2 py-0.5 text-[9px] font-semibold rounded uppercase tracking-wider border ${statusColorMap[o.status]}`}>
                        {o.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50/90 p-2.5 rounded-lg border border-slate-150">
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Product & Qty</span>
                        <div className="font-bold text-slate-800 truncate" title={o.product_name}>
                          {o.product_name || 'Premium Item'}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">Qty: {o.quantity}</div>
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Algerian Destination</span>
                        <div className="font-bold text-slate-850 font-mono truncate">📍 {o.wilaya}</div>
                        <div className="text-slate-500 text-[10px] truncate">{o.commune}</div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-slate-650">
                      <p className="text-[11px] leading-relaxed">
                        <strong className="text-slate-700 font-bold">Address:</strong> {o.address}
                      </p>
                      
                      {o.notes && (
                        <div className="p-2 bg-amber-50 rounded border border-amber-200/50 text-[10px] text-amber-700 italic">
                          <strong>Notes:</strong> {o.notes}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <a 
                          href={`tel:${o.phone}`}
                          className="font-bold text-xs text-primary hover:underline flex items-center gap-1 select-all"
                        >
                          📞 {o.phone}
                        </a>
                        <div className="text-right">
                          <div className="text-[9px] text-slate-400">Total with shipping</div>
                          <div className="font-mono font-black text-slate-900 text-sm">{formatDZD(o.total_price)}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-150/40">
                      <div className="flex items-center gap-1.5 flex-1 max-w-xs">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0 select-none">Set Status:</span>
                        <select 
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as OrderStatus)}
                          className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-lg outline-none text-slate-700 font-semibold cursor-pointer"
                        >
                          <option value="New">New</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>

                      <button 
                        type="button"
                        onClick={() => handleDeleteOrder(o.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 active:scale-95 rounded-lg border border-transparent hover:border-rose-100/50 transition-all cursor-pointer"
                        title="Remove order record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* General Empty records state */}
            {filteredOrders.length === 0 && (
              <div className="text-center p-12 text-slate-450 text-xs">
                No orders match the filtered state. When users checkout via storefront, order details will show up here.
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: SHIPPING RATES --- */}
      {activeTab === 'shipping' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg items-start">
          
          {/* Shipping Form Mapping */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-md">
            <h3 className="font-bold text-slate-800 text-sm border-b pb-3">
              {editingShipping ? `Edit Price: ${editingShipping.wilaya}` : 'Map New Wilaya shipping cost'}
            </h3>
            <form onSubmit={handleShippingSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Wilaya Province</label>
                <input 
                  value={shippingForm.wilaya}
                  onChange={(e) => setShippingForm({ ...shippingForm, wilaya: e.target.value })}
                  placeholder="e.g. Algiers, Oran, Blida..."
                  className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm focus:ring-1 focus:ring-primary"
                  type="text"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Price (DZD)</label>
                <input 
                  value={shippingForm.price || ''}
                  onChange={(e) => setShippingForm({ ...shippingForm, price: Number(e.target.value) })}
                  placeholder="e.g. 500"
                  className="w-full text-body-sm p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-primary text-sm font-mono"
                  type="number"
                  min="0"
                  required
                />
              </div>

              <div className="flex gap-2">
                <button 
                  type="submit"
                  className="flex-grow py-2 bg-primary hover:bg-blue-700 text-white rounded font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all mt-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingShipping ? 'Update Rate' : 'Map Wilaya Price'}</span>
                </button>
                {editingShipping && (
                  <button 
                    onClick={() => { setEditingShipping(null); setShippingForm({ wilaya: '', price: 0 }); }}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 transition-all mt-2"
                    title="Cancel edit"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Shipping rates list Table / Cards */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
            <h3 className="font-bold text-slate-800 text-sm p-6 border-b">
              Algerian Shipping Tariffs mapping ({shippingPrices.length} Wilayas)
            </h3>
            
            {/* Desktop Shipping Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-4">Wilaya Province Name</th>
                    <th className="p-4 w-48">Shipping Cost (DZD)</th>
                    <th className="p-4 w-24 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-755">
                  {shippingPrices.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-bold text-slate-800">{s.wilaya}</td>
                      <td className="p-4 font-mono font-bold text-emerald-600">{formatDZD(s.price)}</td>
                      <td className="p-4">
                        <div className="flex gap-2 justify-end">
                          <button 
                            type="button"
                            onClick={() => { setEditingShipping(s); setShippingForm({ wilaya: s.wilaya, price: s.price }); }}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                            title="Edit shipping Rate"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleDeleteShipping(s.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors inline-block cursor-pointer"
                            title="Delete Shipping rate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Shipping Cards */}
            <div className="block md:hidden divide-y divide-slate-100 text-xs">
              {shippingPrices.map(s => (
                <div key={s.id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-800">{s.wilaya}</h4>
                    <p className="font-mono font-bold text-emerald-600 mt-1">{formatDZD(s.price)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      type="button"
                      onClick={() => { setEditingShipping(s); setShippingForm({ wilaya: s.wilaya, price: s.price }); }}
                      className="p-2 text-blue-500 hover:bg-blue-50 active:scale-95 rounded-lg border border-transparent hover:border-blue-100/50 transition-all cursor-pointer"
                      title="Edit rate"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      type="button"
                      onClick={() => handleDeleteShipping(s.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 active:scale-95 rounded-lg border border-transparent hover:border-rose-100/50 transition-all cursor-pointer"
                      title="Delete rate"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty state banner */}
            {shippingPrices.length === 0 && (
              <div className="text-center p-12 text-slate-400 text-xs">
                No shipping rates are currently mapped. Defaults can be bootstrapped.
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: BRANDING & SETTINGS --- */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg items-start">
          
          {/* Settings Edit Form */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-md">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Branding & Social Presence Identity</h3>
              <p className="text-xs text-slate-500 mt-1">Configure your Algerian storefront brand name, public logo, warehouse office location slogan and social media links.</p>
            </div>

            <form onSubmit={handleSettingsSubmit} className="space-y-6 pt-2 border-t">
              
              {/* Brand and Logo fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Store Brand Name</label>
                  <input 
                    value={settingsForm.brand_name}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brand_name: e.target.value })}
                    className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-semibold"
                    placeholder="e.g. EL-DJAZAÏR RETAIL"
                    type="text"
                    required
                  />
                </div>

                <div>
                  <ImageUploadCompressor
                    id="logo-image"
                    label="Store Logo Image"
                    value={settingsForm.logo_url || ''}
                    onChange={(val) => setSettingsForm({ ...settingsForm, logo_url: val })}
                    placeholderUrl="e.g. https://domain.com/logo.png"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">Leave empty to display raw brand name text in header/footer instead.</span>
                </div>
              </div>

              {/* Location display slogan */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Store Location / Shipping Slogan</label>
                <input 
                  value={settingsForm.location_text}
                  onChange={(e) => setSettingsForm({ ...settingsForm, location_text: e.target.value })}
                  className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-semibold"
                  placeholder="e.g. Algiers Central Hub Warehouse / Express delivery in 58 Wilayas"
                  type="text"
                  required
                />
                <span className="text-[10px] text-slate-400 block mt-0.5">Displayed next to the MapPin icon in your public footer.</span>
              </div>

              {/* Hero Customization Section */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-widest border-b pb-2 mb-2">Configure Homepage Hero Section</h4>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Hero Heading Text (H1)</label>
                    <input 
                      value={settingsForm.hero_title}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_title: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-semibold"
                      placeholder="e.g. Algeria's Premier Cash On Delivery Gateway"
                      type="text"
                    />
                    <span className="text-[10px] text-slate-400 block mt-0.5">Leave blank to use the default heading.</span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Hero Subheading Paragraph (P)</label>
                    <textarea 
                      value={settingsForm.hero_subtitle}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_subtitle: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all min-h-[80px]"
                      placeholder="e.g. Discover a hand-picked collection of premium global audio wearables, watches, and smart hardware..."
                    />
                    <span className="text-[10px] text-slate-400 block mt-0.5">Leave blank to use the default paragraph introduction.</span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Spotlight Featured Product</label>
                    <select 
                      value={settingsForm.hero_product_id}
                      onChange={(e) => setSettingsForm({ ...settingsForm, hero_product_id: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-semibold"
                    >
                      <option value="">-- Use Default Best Seller (Sony WH-1000XM5) --</option>
                      {products.map((prod) => (
                        <option key={prod.id} value={prod.id}>
                          {prod.name} ({prod.price.toLocaleString()} DZD)
                        </option>
                      ))}
                    </select>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Select an existing inventory product to display in the floating hero mockup card.</span>
                  </div>
                </div>
              </div>

              {/* Social URLs and Contact */}
              <div>
                <h4 className="font-bold text-slate-705 text-slate-700 text-xs uppercase tracking-widest border-b pb-2 mb-4">Social Media & Contacts Support</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Facebook URL</label>
                    <input 
                      value={settingsForm.facebook_url}
                      onChange={(e) => setSettingsForm({ ...settingsForm, facebook_url: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-mono"
                      placeholder="e.g. https://facebook.com/yourpage"
                      type="text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Instagram URL</label>
                    <input 
                      value={settingsForm.instagram_url}
                      onChange={(e) => setSettingsForm({ ...settingsForm, instagram_url: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-mono"
                      placeholder="e.g. https://instagram.com/yourprofile"
                      type="text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">TikTok URL</label>
                    <input 
                      value={settingsForm.tiktok_url}
                      onChange={(e) => setSettingsForm({ ...settingsForm, tiktok_url: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-mono"
                      placeholder="e.g. https://tiktok.com/@yourbrand"
                      type="text"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">WhatsApp Phone Number</label>
                    <input 
                      value={settingsForm.whatsapp_number}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })}
                      className="w-full text-sm p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-semibold"
                      placeholder="e.g. +213555555555"
                      type="text"
                    />
                    <span className="text-[10px] text-slate-400 block mt-0.5">Include country code. Customers can click to draft WhatsApp chats.</span>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button 
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 bg-primary hover:bg-blue-700 text-white font-bold rounded-lg shadow transition-all cursor-pointer text-xs flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{loading ? 'Saving Brand Parameters...' : 'Save and Deploy Branding'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Real-time brand preview card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-lg sticky top-20">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Real-time Header & Social Preview</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Visualize how the branding renders live on the storefront pages.</p>
            </div>

            {/* Header style mockup */}
            <div className="space-y-2 border border-slate-100 rounded-lg p-4 bg-slate-50 shadow-inner-sm">
              <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider font-mono">Live Navigation Render</span>
              <div className="bg-white p-3 border rounded shadow-sm flex items-center justify-between">
                <div>
                  {settingsForm.logo_url && settingsForm.logo_url.trim() !== "" ? (
                    <img 
                      src={settingsForm.logo_url} 
                      alt="Brand Logo" 
                      className="h-6 max-w-[100px] object-contain"
                      onError={(e) => {
                        // fallback or broken link notice
                      }}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="font-bold text-sm tracking-tight text-primary uppercase">
                      {settingsForm.brand_name || 'EL-DJAZAÏR RETAIL'}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 text-[10px] text-slate-400 font-semibold">
                  <span className="text-primary border-b border-primary">Home</span>
                  <span>Shop</span>
                </div>
              </div>
            </div>

            {/* Contacts & Social elements visual mockup */}
            <div className="space-y-3">
              <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider font-mono">Footer Contacts & Icons</span>
              
              <div className="space-y-2 text-xs">
                {/* Location text */}
                <div className="flex items-center gap-2 p-2.5 bg-slate-50 border rounded-lg">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-slate-650 truncate font-semibold">{settingsForm.location_text || 'Full Algiers Office Delivery'}</span>
                </div>

                {/* Social row preview */}
                <div className="flex gap-2 items-center p-2 border border-dashed rounded-lg justify-center bg-slate-50">
                  {settingsForm.facebook_url && (
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold" title="Facebook Active Link">
                      F
                    </div>
                  )}
                  {settingsForm.instagram_url && (
                    <div className="w-8 h-8 rounded-full bg-slate-850 text-white flex items-center justify-center font-bold" title="Instagram Active Link">
                      I
                    </div>
                  )}
                  {settingsForm.tiktok_url && (
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold" title="TikTok Active Link">
                      T
                    </div>
                  )}
                  {settingsForm.whatsapp_number && (
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold" title="WhatsApp Active Link font-sans">
                      W
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB CONTENT: NETLIFY & SUPABASE CONNECTION CENTER --- */}
      {activeTab === ('supabase' as any) && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 mb-6">
              <div>
                <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <Database className="w-5 h-5 text-indigo-600 animate-pulse" />
                  <span>Netlify & Supabase Connector Core</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">Configure your storefront to automatically switch to Supabase on deployment without making any code edits.</p>
              </div>

              {/* Realtime diagnostic badge */}
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2 px-3 shrink-0 self-start md:self-auto">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Active Engine:</span>
                <span className={`text-xs font-bold leading-none px-2 py-0.5 rounded ${
                  isSupabaseConfigured() 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-indigo-100 text-indigo-850 text-indigo-900'
                }`}>
                  {isSupabaseConfigured() ? '⚡ Supabase Mode' : '📂 Firebase Firestore (Preview Mode)'}
                </span>
              </div>
            </div>

            {/* Steps panel */}
            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Two-Step Netlify Setup Guide</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Step 1 */}
                  <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-indigo-700">
                      <span className="w-6 h-6 bg-indigo-100 border border-indigo-200 text-xs font-black rounded-full flex items-center justify-center font-mono">1</span>
                      <h5 className="font-bold text-xs uppercase tracking-wider">Deploy to Netlify</h5>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Publish your finalized repository from <strong>AI Studio Build</strong>. You can export it as a <strong>ZIP archive</strong> or directly pushes to your <strong>GitHub repositories</strong> via the top settings header. Connect it then to Netlify.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-indigo-700">
                      <span className="w-6 h-6 bg-indigo-100 border border-indigo-200 text-xs font-black rounded-full flex items-center justify-center font-mono">2</span>
                      <h5 className="font-bold text-xs uppercase tracking-wider">Enable Supabase Integration</h5>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      In your Site Settings page on Netlify, navigate to <strong>Integrations</strong> or <strong>Environment Variables</strong> and add the <strong>Supabase</strong> extension or define:
                      <code className="block mt-1 font-mono text-[10px] font-bold bg-white p-1 rounded border overflow-x-auto">SUPABASE_URL<br />SUPABASE_ANON_KEY</code>
                    </p>
                  </div>
                </div>
              </div>

              {/* Database Auto-Mapping Information */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs text-slate-600">
                <span className="font-bold text-slate-700 block text-xs uppercase tracking-wider">How does automatic switching work?</span>
                <p>
                  The app is loaded with an intelligent <strong>hybrid adapter driver</strong>. Currently, in your development preview, the credentials are blank so it falls back to <strong>Firebase Firestore</strong>, letting you work and manage entries instantly. Once deployed, Netlify injects your credentials into the build environment. The Vite compilation pipeline detects these and boots using Supabase instantly!
                </p>
              </div>

              {/* SQL Schema Copy section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Supabase SQL Editor Bootstrap Script</label>
                  <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded font-mono uppercase">PostgreSQL Dialect</span>
                </div>
                <p className="text-xs text-slate-500">Copy the complete SQL below and run it in the <strong>SQL Editor</strong> in your Supabase dashboard to create your tables and populate initial Algerian rates:</p>
                <div className="relative group">
                  <textarea 
                    readOnly
                    value={`-- 1. Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image TEXT
);

-- 2. Create shipping_prices table
CREATE TABLE IF NOT EXISTS shipping_prices (
  id TEXT PRIMARY KEY,
  wilaya TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0
);

-- 3. Create products table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  stock NUMERIC NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY DEFAULT 'store',
  brand_name TEXT NOT NULL DEFAULT 'EL-DJAZAÏR RETAIL',
  logo_url TEXT,
  facebook_url TEXT,
  instagram_url TEXT,
  tiktok_url TEXT,
  whatsapp_number TEXT,
  location_text TEXT,
  hero_title TEXT,
  hero_subtitle TEXT,
  hero_product_id TEXT
);

-- 5. Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  wilaya TEXT NOT NULL,
  commune TEXT NOT NULL,
  address TEXT NOT NULL,
  notes TEXT,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT,
  quantity NUMERIC NOT NULL DEFAULT 1,
  shipping_price NUMERIC NOT NULL DEFAULT 0,
  total_price NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'New',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS) for public read & write privileges
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access" ON categories FOR SELECT TO public USING (true);
CREATE POLICY "Allow admin writes" ON categories FOR ALL TO anon, authenticated USING (true);

ALTER TABLE shipping_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access" ON shipping_prices FOR SELECT TO public USING (true);
CREATE POLICY "Allow admin update" ON shipping_prices FOR ALL TO anon, authenticated USING (true);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access" ON products FOR SELECT TO public USING (true);
CREATE POLICY "Allow admin product" ON products FOR ALL TO anon, authenticated USING (true);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access" ON settings FOR SELECT TO public USING (true);
CREATE POLICY "Allow admin settings" ON settings FOR ALL TO anon, authenticated USING (true);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow anyone to checkout" ON orders FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Allow read orders" ON orders FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow modify orders" ON orders FOR ALL TO anon, authenticated USING (true);

-- Seed defaults
INSERT INTO categories (id, name, image) VALUES 
  ('appliances', 'Home Appliances', 'wear'),
  ('electronics', 'Electronics & Phones', 'devices'),
  ('fashion', 'Clothing & Apparel', 'apparel'),
  ('watches', 'Luxury Watches', 'watch'),
  ('fragrances', 'Fragrances & Beauty', 'tag'),
  ('accessories', 'Fashion Accessories', 'tag')
ON CONFLICT (id) DO NOTHING;

INSERT INTO shipping_prices (id, wilaya, price) VALUES
  ('ship-algiers', 'Algiers (Alger)', 400),
  ('ship-oran', 'Oran', 600),
  ('ship-constantine', 'Constantine', 500),
  ('ship-blida', 'Blida', 300)
ON CONFLICT (id) DO NOTHING;

INSERT INTO settings (id, brand_name, location_text, whatsapp_number) VALUES
  ('store', 'EL-DJAZAÏR RETAIL', 'Full Algiers Office Delivery', '+213555555555')
ON CONFLICT (id) DO NOTHING;`}
                    className="w-full h-80 font-mono text-[10px] leading-relaxed p-4 bg-slate-900 text-slate-300 rounded-lg outline-none select-all relative z-10 block"
                  />
                  <div className="absolute top-2 right-2 bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Click anywhere to Select All</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Security simple vector layout rendering
function SecurityIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className}
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      viewBox="0 0 24 24" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
    </svg>
  );
}

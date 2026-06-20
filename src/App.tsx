import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider, seedDatabaseIfEmpty } from './firebase';
import { dbService } from './db';
import { Product, Category, Order, ShippingPrice, StoreSettings } from './types';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductDetails from './components/ProductDetails';
import AdminPanel from './components/AdminPanel';

import { 
  SlidersHorizontal, 
  ArrowUpDown, 
  RefreshCw, 
  ChevronRight, 
  Sparkles,
  ShoppingBag,
  Clock,
  Shirt,
  Smartphone,
  Sparkle,
  X,
  AlertCircle
} from 'lucide-react';

export default function App() {
  // Database states
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [shippingPrices, setShippingPrices] = useState<ShippingPrice[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);

  // Page routing
  const [currentTab, setCurrentTab] = useState<'home' | 'shop' | 'details' | 'admin'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Search & Filtering states
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'default' | 'price-asc' | 'price-desc' | 'name'>('default');

  // Loading & Admin states
  const [isLoading, setIsLoading] = useState(true);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [showAdminAuthModal, setShowAdminAuthModal] = useState(false);
  const [authModalError, setAuthModalError] = useState('');

  // Core Data loading
  const refreshDatabaseData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch categories
      let catList: Category[] = [];
      try {
        catList = await dbService.getCategories();
        setCategories(catList);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }

      // 2. Fetch shipping prices
      let shipList: ShippingPrice[] = [];
      try {
        shipList = await dbService.getShippingPrices();
        setShippingPrices(shipList);
      } catch (err) {
        console.error("Error fetching shipping prices:", err);
      }

      // 3. Fetch products
      let prodList: Product[] = [];
      try {
        prodList = await dbService.getProducts();
        setProducts(prodList);
      } catch (err) {
        console.error("Error fetching products:", err);
      }

      // 4. Fetch store settings
      try {
        const activeSettings = await dbService.getSettings();
        setStoreSettings(activeSettings);
      } catch (err) {
        console.error("Error fetching store settings:", err);
      }

      // 5. Fetch orders (only if verified owner is logged in)
      if (auth.currentUser && auth.currentUser.email === 'tadjeldinez2@gmail.com') {
        try {
          const orderList = await dbService.getOrders();
          // Sort newest first
          orderList.sort((a, b) => {
            const tA = a.created_at?.seconds || 0;
            const tB = b.created_at?.seconds || 0;
            return tB - tA;
          });
          setOrders(orderList);
        } catch (err) {
          console.error("Error fetching orders:", err);
        }
      }
    } catch (error: any) {
      console.error("Database loading error:", error?.message || error);
    } finally {
      setIsLoading(false);
    }
  };

  // Check Auth State Change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user && user.email === 'tadjeldinez2@gmail.com') {
        setIsAdminUser(true);
        // Only seed initially empty databases when authorized owner/admin is active
        await seedDatabaseIfEmpty();
      } else {
        setIsAdminUser(false);
      }
      
      await refreshDatabaseData();
    });
    return () => unsubscribe();
  }, []);

  // Trigger Google Login popup from header
  const handleAdminGoogleLogin = async () => {
    setAuthModalError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.email === 'tadjeldinez2@gmail.com') {
        setIsAdminUser(true);
        setShowAdminAuthModal(false);
        setCurrentTab('admin');
        await refreshDatabaseData();
      } else {
        await signOut(auth);
        setAuthModalError('Restricted Access: This admin console is isolated to owner "tadjeldinez2@gmail.com".');
      }
    } catch (err: any) {
      setAuthModalError(err?.message || 'Authentication unsuccessful.');
    }
  };

  const handleAdminLogout = async () => {
    try {
      await signOut(auth);
      setIsAdminUser(false);
      setOrders([]);
      setCurrentTab('home');
    } catch (err) {
      console.error(err);
    }
  };

  // Nav actions
  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentTab('details');
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategorySelectFromHome = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setCurrentTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Products filtering calculation
  const filteredProducts = products
    .filter(p => {
      // 1. Search Query
      if (globalSearch) {
        const queryStr = globalSearch.toLowerCase();
        return p.name.toLowerCase().includes(queryStr) || p.description.toLowerCase().includes(queryStr);
      }
      return true;
    })
    .filter(p => {
      // 2. Category selection
      if (selectedCategory !== 'All' && p.category_id !== selectedCategory) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      // 3. Sorting mechanism
      if (sortOrder === 'price-asc') return a.price - b.price;
      if (sortOrder === 'price-desc') return b.price - a.price;
      if (sortOrder === 'name') return a.name.localeCompare(b.name);
      return 0; // default
    });

  const bestSellers = products.filter(p => p.featured);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-16 font-sans">
      
      {/* Header element */}
      <Header 
        currentTab={currentTab}
        onChangeTab={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'details') setSelectedProduct(null);
        }}
        searchQuery={globalSearch}
        onSearchChange={setGlobalSearch}
        isAdminUser={isAdminUser}
        onLogout={handleAdminLogout}
        onOpenAdminAuth={() => setShowAdminAuthModal(true)}
        storeSettings={storeSettings}
      />

      {/* Main Container */}
      <main className="flex-grow max-w-container-max mx-auto w-full px-4 md:px-8 py-4 animate-fade-in">
        
        {/* Loader backdrop */}
        {isLoading && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-500">
            <RefreshCw className="w-8 h-8 animate-spin text-primary" />
            <p className="text-xs font-semibold uppercase tracking-wider">Securing connection & loading products...</p>
          </div>
        )}

        {/* --- TAB CONTENT: HOME --- */}
        {currentTab === 'home' && (
          <div className="space-y-12">
            
            {/* Promo Hero block */}
            <Hero 
              onShopClick={() => setCurrentTab('shop')} 
              storeSettings={storeSettings}
              products={products}
              onSelectProduct={handleSelectProduct}
            />

            {/* Premium Categories Select Grid */}
            <section className="space-y-4">
              <div className="flex justify-between items-baseline border-b pb-2">
                <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span>Browse by Category</span>
                </h2>
                <button 
                  onClick={() => { setSelectedCategory('All'); setCurrentTab('shop'); }} 
                  className="text-primary hover:text-blue-700 text-xs font-bold flex items-center gap-0.5"
                >
                  <span>See All Products</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-md mt-4">
                {categories.map((cat) => {
                  return (
                    <div 
                      key={cat.id}
                      onClick={() => handleCategorySelectFromHome(cat.id)}
                      className="p-6 bg-white border border-slate-200 rounded-2xl flex flex-col items-center text-center gap-2 cursor-pointer hover:shadow-md hover:border-primary/20 transition-all select-none hover:-translate-y-0.5 group"
                    >
                      <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-full flex items-center justify-center border border-slate-100 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                        <CategoryIcon iconName={cat.image} />
                      </div>
                      <span className="font-semibold text-xs text-slate-705 text-slate-700 group-hover:text-primary transition-colors">
                        {cat.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Best Sellers Grid */}
            <section className="space-y-6">
              <div className="flex justify-between items-baseline border-b pb-2">
                <h2 className="text-lg md:text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
                  <SparklingIcon className="w-5 h-5 text-emerald-500" />
                  <span>Best-Selling Featured Arrivals</span>
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {bestSellers.map((prod) => (
                  <ProductCard 
                    key={prod.id}
                    product={prod}
                    categories={categories}
                    onSelect={handleSelectProduct}
                  />
                ))}
                {bestSellers.length === 0 && !isLoading && (
                  <p className="text-sm text-slate-400 text-center py-6 col-span-full">No featured product in the database. Add featured listings via Admin Panel.</p>
                )}
              </div>
            </section>
          </div>
        )}

        {/* --- TAB CONTENT: SHOP ALL CATALOG --- */}
        {currentTab === 'shop' && (
          <div className="space-y-6">
            <div className="border-b pb-4">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">Explore Store Catalog</h2>
              <p className="text-slate-550 text-slate-500 text-xs mt-1">Found {filteredProducts.length} premium products in Algeria</p>
            </div>

            {/* Filter controls panel */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
              
              {/* Left filters layout sidebar */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-md shrink-0 lg:sticky lg:top-20">
                
                {/* Headers */}
                <div className="flex items-center gap-2 border-b pb-3">
                  <SlidersHorizontal className="w-4.5 h-4.5 text-primary" />
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Catalog Filters</h3>
                </div>

                {/* Subcategory list selects */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Categories</label>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2 scrollbar-thin text-xs">
                    <button 
                      onClick={() => setSelectedCategory('All')}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded transition-all font-semibold ${
                        selectedCategory === 'All' 
                          ? 'bg-blue-50 text-primary' 
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>All Categories</span>
                      <span className="font-mono text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold">{products.length}</span>
                    </button>
                    {categories.map(c => {
                      const count = products.filter(p => p.category_id === c.id).length;
                      return (
                        <button 
                          key={c.id}
                          onClick={() => setSelectedCategory(c.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded transition-all font-semibold ${
                            selectedCategory === c.id 
                              ? 'bg-blue-50 text-primary' 
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{c.name}</span>
                          <span className="font-mono text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sorting mechanism */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1">
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    <span>Sort listings</span>
                  </label>
                  <select 
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as any)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded outline-none text-slate-700"
                  >
                    <option value="default">Best Match / Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name">Alphabetical: A-Z</option>
                  </select>
                </div>

                {/* Status Indicator check */}
                <div className="pt-4 border-t border-slate-100 text-center">
                  <button 
                    onClick={refreshDatabaseData}
                    className="text-[11px] font-semibold text-primary hover:underline flex items-center justify-center gap-1 mx-auto"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Refresh Stock Levels</span>
                  </button>
                </div>
              </div>

              {/* Right products Grid container */}
              <div className="lg:col-span-3">
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {filteredProducts.map((p) => (
                    <ProductCard 
                      key={p.id}
                      product={p}
                      categories={categories}
                      onSelect={handleSelectProduct}
                    />
                  ))}
                  {filteredProducts.length === 0 && (
                    <div className="col-span-full text-center py-20 text-slate-400 space-y-md">
                      <ShoppingBag className="w-12 h-12 mx-auto text-slate-300" />
                      <div>
                        <h4 className="font-bold text-slate-600">No matching products found</h4>
                        <p className="text-xs text-slate-500 mt-1">Try expanding your search parameters or choosing another category category.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB CONTENT: PRODUCT DETAILS / CHECKOUT --- */}
        {currentTab === 'details' && selectedProduct && (
          <ProductDetails 
            product={selectedProduct}
            categories={categories}
            shippingPrices={shippingPrices}
            onBack={() => setCurrentTab('shop')}
            onRefreshData={refreshDatabaseData}
          />
        )}

        {/* --- TAB CONTENT: ADMIN PANEL --- */}
        {currentTab === 'admin' && (
          <AdminPanel 
            products={products}
            categories={categories}
            orders={orders}
            shippingPrices={shippingPrices}
            onRefreshData={refreshDatabaseData}
            isAdminUser={isAdminUser}
            onLoginSuccess={() => { setIsAdminUser(true); refreshDatabaseData(); }}
            onLogoutSuccess={handleAdminLogout}
            storeSettings={storeSettings}
          />
        )}
      </main>

      {/* FOOTER */}
      <Footer storeSettings={storeSettings} />

      {/* --- OWNER AUTH OVERLAY MODAL --- */}
      {showAdminAuthModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-100 p-4">
          <div className="bg-white rounded-2xl border border-slate-250 p-6 md:p-8 max-w-sm w-full space-y-md text-center shadow-2xl relative animate-fade-in">
            <button 
              onClick={() => { setShowAdminAuthModal(false); setAuthModalError(''); }}
              type="button"
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 rounded-full p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 bg-blue-50 text-primary border border-blue-100 rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
              <SecurityIcon className="w-7 h-7" />
            </div>

            <h3 className="font-headline-sm text-headline-sm font-bold text-slate-900 tracking-tight">
              Store Owner Sign In
            </h3>
            <p className="font-body-sm text-slate-500 text-xs leading-relaxed">
              Sign in with Google using your designated storefront workspace email to manage inventories, rates, and process customer shipments.
            </p>

            {authModalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold rounded text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authModalError}</span>
              </div>
            )}

            <button 
              onClick={handleAdminGoogleLogin}
              type="button"
              className="w-full py-3 bg-slate-900 border border-slate-800 hover:bg-black text-white font-bold rounded-lg shadow-sm transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>G</span>
              <span>Sign in with Google Account</span>
            </button>

            <div className="pt-2 text-center text-[10px] text-slate-400">
              Only <code className="bg-slate-50 text-slate-500 rounded px-1.5 py-0.5 select-all font-mono font-bold">tadjeldinez2@gmail.com</code> matches administrative policies.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Custom Icons matcher referencing string names
function CategoryIcon({ iconName, className }: { iconName?: string, className?: string }) {
  if (iconName === 'watch') return <Clock className={className || "w-5 h-5"} />;
  if (iconName === 'apparel') return <Shirt className={className || "w-5 h-5"} />;
  if (iconName === 'devices') return <Smartphone className={className || "w-5 h-5"} />;
  return <Sparkles className={className || "w-5 h-5"} />;
}

// Flat Security utility Icon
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
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
    </svg>
  );
}

function SparklingIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className}
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      viewBox="0 0 24 24" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path>
    </svg>
  );
}

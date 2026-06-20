import React from 'react';
import { Search, ShoppingBag, User, ShieldAlert, LogOut } from 'lucide-react';
import { auth } from '../firebase';
import { StoreSettings } from '../types';

interface HeaderProps {
  currentTab: 'home' | 'shop' | 'details' | 'admin';
  onChangeTab: (tab: 'home' | 'shop' | 'details' | 'admin') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isAdminUser: boolean;
  onLogout: () => void;
  onOpenAdminAuth: () => void;
  storeSettings?: StoreSettings | null;
}

export default function Header({
  currentTab,
  onChangeTab,
  searchQuery,
  onSearchChange,
  isAdminUser,
  onLogout,
  onOpenAdminAuth,
  storeSettings
}: HeaderProps) {
  return (
    <nav className="fixed top-0 w-full z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
      <div className="flex justify-between items-center h-16 px-6 md:px-8 max-w-7xl mx-auto">
        
        {/* Brand Logo & Basic Nav links */}
        <div className="flex items-center gap-6 md:gap-8">
          <div 
            onClick={() => onChangeTab('home')}
            className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity"
          >
            {storeSettings?.logo_url && storeSettings.logo_url.trim() !== "" ? (
              <img 
                src={storeSettings.logo_url} 
                alt={storeSettings?.brand_name || "Store Logo"} 
                className="h-9 max-w-[170px] object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-xl md:text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tight uppercase">
                {storeSettings?.brand_name || 'EL-DJAZAÏR RETAIL'}
              </span>
            )}
          </div>
          <div className="hidden md:flex gap-4 md:gap-6 items-center">
            <button 
              onClick={() => onChangeTab('home')}
              className={`text-sm font-semibold py-1.5 px-3 transition-all duration-200 ${
                currentTab === 'home' 
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 font-bold' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              Home
            </button>
            <button 
              onClick={() => onChangeTab('shop')}
              className={`text-sm font-semibold py-1.5 px-3 transition-all duration-200 ${
                currentTab === 'shop' 
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 font-bold' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              Shop All
            </button>
            <button 
              onClick={() => {
                if (isAdminUser) {
                  onChangeTab('admin');
                } else {
                  onOpenAdminAuth();
                }
              }}
              className={`text-sm font-semibold py-1.5 px-3 transition-all duration-200 flex items-center gap-1.5 ${
                currentTab === 'admin' 
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 font-bold' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              {isAdminUser && <ShieldAlert className="w-4 h-4 text-emerald-500" />}
              {isAdminUser ? 'Admin Panel' : 'Store Owner'}
            </button>
          </div>
        </div>

        {/* Search, Cart & Admin controls */}
        <div className="flex items-center gap-4 md:gap-6">
          {/* Universal Search Input */}
          <div className="hidden lg:flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-full focus-within:border-blue-600 dark:focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30 transition-all">
            <Search className="text-slate-500 dark:text-slate-400 w-4 h-4 mr-2" />
            <input 
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (currentTab !== 'shop') {
                  onChangeTab('shop');
                }
              }}
              className="bg-transparent border-none outline-none text-sm w-48 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500" 
              placeholder="Search premium store..." 
              type="text"
            />
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Quick access to customer actions */}
            <button 
              onClick={() => onChangeTab('shop')} 
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all relative"
              title="Shop products"
            >
              <ShoppingBag className="w-5 h-5" />
            </button>

            {/* Admin identity control or sign in flow */}
            {isAdminUser ? (
              <div className="flex items-center gap-3">
                <span className="text-xs bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-400 font-bold px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800/60 shadow-xs">
                  Owner Logged In
                </span>
                <button 
                  onClick={onLogout}
                  className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-full transition-all"
                  title="Sign out of store manager"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={onOpenAdminAuth}
                className="p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all flex items-center gap-1"
                title="Admin Login"
              >
                <User className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

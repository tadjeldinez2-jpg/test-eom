import React from 'react';
import { Truck, ShieldCheck, CornerUpLeft, ChevronRight } from 'lucide-react';
import { Product, StoreSettings } from '../types';

interface HeroProps {
  onShopClick: () => void;
  storeSettings: StoreSettings | null;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export default function Hero({ onShopClick, storeSettings, products, onSelectProduct }: HeroProps) {
  const heroTitle = storeSettings?.hero_title && storeSettings.hero_title.trim() !== ""
    ? storeSettings.hero_title
    : "Algeria's Premier Cash On Delivery Gateway";

  const heroSubtitle = storeSettings?.hero_subtitle && storeSettings.hero_subtitle.trim() !== ""
    ? storeSettings.hero_subtitle
    : "Discover a hand-picked collection of premium global audio wearables, watches, and smart hardware. Inspect your parcel, verify quality on delivery, and pay with ultimate peace of mind.";

  // Find featured spotlight product in database or fallback to default
  const featuredProduct = storeSettings?.hero_product_id
    ? products.find((p) => p.id === storeSettings.hero_product_id)
    : null;

  // Static fallback product
  const defaultProduct: Product = {
    id: 'sony-wh-1000xm5-default-promo',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    description: 'Industry-leading noise cancellation, exceptional premium sound quality and comfortable over-ear design.',
    price: 54000,
    category_id: 'audio',
    stock: 5,
    featured: true,
    images: ['https://lh3.googleusercontent.com/aida/AP1WRLvsLk-sIn0jC8ArW_uQHesbMUacSZmxLmzA26KX_4RcxdMOmV6_gdz80jDG8wGJZ5Wis_5hLhr2Q14efbHXpldZ3Nw9olvujvlLQBHA0ER1w8brAMhnxLVrzQ1_Rl9XlaKHLJ_Ub6wuhgiG3ekFaGbZ6_E08NSBmDwU1TvMkMe2QJuS3zfwWjsfCPeYLFnJwrBUU6XGdKjEhUsHLpoS8OVOGcEh8orpSoY9vERCERN4wsP7CT4DaSzaS9LB']
  };

  const activeProduct = featuredProduct || defaultProduct;
  const isRealProduct = !!featuredProduct;

  return (
    <div className="relative py-12 md:py-24 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 text-white rounded-2xl overflow-hidden shadow-xl border border-slate-800 my-4 px-md">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-10 right-1/4 w-72 h-72 bg-blue-600/20 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-10 left-10 w-48 h-48 bg-emerald-600/10 rounded-full blur-3xl -z-10" />
 
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-container-max mx-auto px-gutter relative z-10">
        
        {/* Promotional Copy Block */}
        <div className="space-y-md text-center lg:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-wider uppercase mb-2">
            <Truck className="w-3.5 h-3.5" />
            <span>Fast Shipping to All 58 Wilayas</span>
          </div>
          
          <h1 className="font-sans text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight text-white mb-4">
            {!storeSettings?.hero_title || storeSettings.hero_title.trim() === "" ? (
              <>
                Algeria's Premier <span className="text-primary-active bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Cash On Delivery</span> Gateway
              </>
            ) : (
              heroTitle
            )}
          </h1>
          
          <p className="font-body-lg text-slate-300 max-w-lg leading-relaxed text-sm md:text-base mb-6">
            {heroSubtitle}
          </p>
 
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
            <button 
              onClick={onShopClick}
              className="px-8 py-4 bg-primary hover:bg-blue-700 text-white font-bold rounded-lg transition-all transform hover:scale-101 active:scale-99 shadow-lg flex items-center justify-center gap-2 group text-sm md:text-base cursor-pointer"
            >
              <span>Explore Collection</span>
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="flex items-center justify-center gap-2 px-6 py-4 border border-slate-700 hover:border-slate-500 hover:bg-slate-900 rounded-lg transition-colors text-slate-300 text-xs md:text-sm">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <span>100% Secure Inspected Delivery</span>
            </div>
          </div>
        </div>
 
        {/* Feature Visual Spotlight */}
        <div className="relative flex justify-center lg:justify-end">
          {/* Main Hero Product Image Floating */}
          <div 
            onClick={() => isRealProduct && onSelectProduct(activeProduct)}
            className={`relative max-w-sm w-full md:max-w-md bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-2xl overflow-hidden group ${
              isRealProduct ? 'cursor-pointer hover:border-blue-500/50 hover:bg-white/10' : ''
            }`}
          >
            
            <div className="w-full h-64 md:h-80 flex items-center justify-center overflow-hidden">
              <img 
                src={activeProduct.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop'} 
                alt={activeProduct.name} 
                className="max-h-full max-w-full object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center bg-slate-900/40 p-3 rounded-lg">
              <div className="flex-1 min-w-0 pr-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  {isRealProduct ? 'Featured Product' : 'Featured Item'}
                </span>
                <p className="text-xs font-semibold text-slate-101 text-slate-100 line-clamp-1">
                  {activeProduct.name}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-primary font-bold font-mono text-xs md:text-sm leading-none bg-blue-500/10 border border-blue-500/25 px-2.5 py-1.5 rounded text-emerald-400">
                  {activeProduct.price.toLocaleString()} DZD
                </p>
                {isRealProduct && (
                  <span className="text-[9px] text-blue-400 font-bold underline mt-1 block group-hover:text-blue-300 transition-colors animate-pulse">
                    Buy Now
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
 
      {/* Reassurance Grid banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12 mt-12 border-t border-slate-800/80 max-w-container-max mx-auto px-gutter">
        <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-900/30 border border-slate-800 text-left">
          <div className="p-3 bg-blue-500/10 text-primary rounded-lg shrink-0">
            <Truck className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-sm">Flexible Home Delivery</h4>
            <p className="text-slate-400 text-xs mt-1">Ready shipping delivered safely straight to your doorstep within 48-72 hours.</p>
          </div>
        </div>
 
        <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-900/30 border border-slate-800 text-left">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-lg shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-sm">Safe Cash on Delivery</h4>
            <p className="text-slate-400 text-xs mt-1">Examine parcel before paying. Completely transparent transaction.</p>
          </div>
        </div>
 
        <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-900/30 border border-slate-800 text-left">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0">
            <CornerUpLeft className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h4 className="font-bold text-slate-100 text-sm">Full 7-Day Guarantee</h4>
            <p className="text-slate-400 text-xs mt-1">If simple defaults are present. 100% exchange warranty.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

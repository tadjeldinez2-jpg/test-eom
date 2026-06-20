import React from 'react';
import { Product, Category } from '../types';
import { Eye, ShieldAlert } from 'lucide-react';

interface ProductCardProps {
  key?: string;
  product: Product;
  categories: Category[];
  onSelect: (product: Product) => void;
}

export default function ProductCard({ product, categories, onSelect }: ProductCardProps) {
  // Find category name
  const categoryName = categories.find(c => c.id === product.category_id)?.name || 'General';

  // Format currency
  const formatDZD = (num: number) => {
    return num.toLocaleString() + ' DZD';
  };

  const hasStock = product.stock > 0;
  const isNew = product.featured;

  // Render first image or placeholder
  const imageUrl = (product.images && product.images.length > 0 && product.images[0]) 
    ? product.images[0]
    : 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80';

  return (
    <div 
      onClick={() => onSelect(product)}
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full cursor-pointer hover:-translate-y-0.5"
    >
      <div className="aspect-square relative overflow-hidden bg-slate-50">
        <img 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          src={imageUrl} 
          alt={product.name}
          referrerPolicy="no-referrer"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isNew && (
            <span className="bg-blue-50 text-blue-700 pointer-events-none text-[10px] tracking-wide uppercase px-2.5 py-1 rounded font-bold border border-blue-200 backdrop-blur-sm shadow-sm">
              New Arrival
            </span>
          )}
          {!hasStock && (
            <span className="bg-red-50 text-red-600 pointer-events-none text-[10px] tracking-wide uppercase px-2.5 py-1 rounded font-bold border border-red-200 backdrop-blur-sm shadow-sm flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-red-500 shrink-0" />
              Out of Stock
            </span>
          )}
          {hasStock && product.stock <= 3 && (
            <span className="bg-amber-50 text-amber-700 pointer-events-none text-[10px] tracking-wide uppercase px-2.5 py-1 rounded font-bold border border-amber-200 backdrop-blur-sm shadow-sm">
              Only {product.stock} Left!
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow gap-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          {categoryName}
        </span>
        <h3 className="font-body-md font-bold text-slate-800 line-clamp-1 group-hover:text-primary transition-colors text-sm">
          {product.name}
        </h3>
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {product.description || 'No detailed description provided.'}
        </p>
        
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-50">
          <span className="font-price-lg text-price-lg text-primary text-base font-extrabold font-mono">
            {formatDZD(product.price)}
          </span>
          <button 
            type="button"
            className="px-2 py-1.5 sm:px-3 sm:py-1.5 bg-primary hover:bg-blue-800 text-white rounded text-[10px] sm:text-xs font-semibold flex items-center transition-all active:scale-95 shadow-sm shrink-0"
          >
            <span>Buy</span>
          </button>
        </div>
      </div>
    </div>
  );
}

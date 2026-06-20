import React, { useState } from 'react';
import { Mail, Facebook, Instagram, ShieldCheck, MapPin, MessageSquare } from 'lucide-react';
import { StoreSettings } from '../types';

interface FooterProps {
  storeSettings?: StoreSettings | null;
}

export default function Footer({ storeSettings }: FooterProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsAlert, setNewsAlert] = useState(false);

  const handleSubmitNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsAlert(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsAlert(false), 3000);
    }
  };

  const whatsappLink = storeSettings?.whatsapp_number 
    ? `https://wa.me/${storeSettings.whatsapp_number.replace(/[^0-9]/g, '')}` 
    : null;

  return (
    <footer className="bg-slate-950 text-slate-300 w-full pt-16 pb-8 border-t border-slate-800 mt-20">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-md px-gutter max-w-container-max mx-auto mb-12">
        
        {/* Profile */}
        <div className="space-y-md">
          {storeSettings?.logo_url && storeSettings.logo_url.trim() !== "" ? (
            <img 
              src={storeSettings.logo_url} 
              alt={storeSettings?.brand_name || "Store Logo"} 
              className="h-10 max-w-[180px] object-contain"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="font-headline-sm text-headline-sm font-bold text-white tracking-tight">
              {storeSettings?.brand_name || 'EL-DJAZAÏR RETAIL'}
            </span>
          )}
          <p className="font-body-sm text-slate-400 text-sm leading-relaxed">
            Algeria's premier destination for high-end electronics, accessories, and local reliability. Guaranteed premium cash-on-delivery service in all 58 Wilayas.
          </p>
          <div className="flex gap-sm">
            {storeSettings?.facebook_url && storeSettings.facebook_url !== '#' && (
              <a 
                href={storeSettings.facebook_url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-primary-fixed hover:bg-primary hover:text-white transition-all"
                title="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {storeSettings?.instagram_url && storeSettings.instagram_url !== '#' && (
              <a 
                href={storeSettings.instagram_url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-primary-fixed hover:bg-primary hover:text-white transition-all"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {storeSettings?.tiktok_url && storeSettings.tiktok_url !== '#' && storeSettings.tiktok_url !== '' && (
              <a 
                href={storeSettings.tiktok_url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-primary-fixed hover:bg-primary hover:text-white transition-all"
                title="TikTok"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23.95.17 1.93.21 2.9.18v3.83c-1.12-.04-2.22-.38-3.21-.92-.2 1.83-1.02 3.52-2.34 4.79-.1 4.54-3.5 8.28-8.04 8.78-4.9.43-9.52-2.91-10.22-7.79-.75-5.38 3.12-10.45 8.56-10.95.83-.07 1.66-.02 2.48.1v3.85c-.94-.3-1.95-.36-2.93-.16-2.6.43-4.52 2.85-4.32 5.48.24 3.04 2.88 5.25 5.9 4.88 2.65-.28 4.67-2.39 4.71-5.06-.01-4.24-.01-8.48-.01-12.72zm0 0z"/>
                </svg>
              </a>
            )}
            {whatsappLink && (
              <a 
                href={whatsappLink} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-primary-fixed hover:bg-emerald-600 hover:text-white transition-all text-emerald-400"
                title="WhatsApp Contact"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-label-md text-slate-100 font-bold mb-md uppercase tracking-wider text-sm">
            Quick Links
          </h4>
          <ul className="space-y-sm text-sm">
            <li><a className="text-slate-400 hover:text-white transition-colors duration-200" href="#">About Us</a></li>
            <li><a className="text-slate-400 hover:text-white transition-colors duration-200" href="#">Contact & Support</a></li>
            <li><a className="text-slate-400 hover:text-white transition-colors duration-200" href="#">Privacy Policy</a></li>
            <li><a className="text-slate-400 hover:text-white transition-colors duration-200" href="#">Cash on Delivery (COD) Terms</a></li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className="font-label-md text-slate-100 font-bold mb-md uppercase tracking-wider text-sm">
            Shipping & Ordering
          </h4>
          <ul className="space-y-sm text-sm">
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span>{storeSettings?.location_text || 'Full Algiers Office Delivery'}</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Pay on delivery inspection</span>
            </li>
            <li><a className="text-slate-400 hover:text-white transition-colors duration-200" href="#">Wilaya Tariffs Map</a></li>
            <li><a className="text-slate-400 hover:text-white transition-colors duration-200" href="#">Track Submitted Order</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="font-label-md text-slate-100 font-bold mb-md uppercase tracking-wider text-sm">
            Newsletter
          </h4>
          <p className="text-slate-400 text-sm mb-md">
            Stay updated with the latest premium arrivals and exclusive offers in Algeria.
          </p>
          <form onSubmit={handleSubmitNews} className="flex gap-2">
            <input 
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="w-full text-body-sm px-sm py-2 bg-slate-900 border border-slate-700 rounded text-slate-100 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" 
              placeholder="Email address" 
              type="email"
              required
            />
            <button 
              type="submit" 
              className="bg-primary text-white hover:bg-blue-700 px-4 py-2 rounded text-sm font-bold transition-all shrink-0"
            >
              Join
            </button>
          </form>
          {newsAlert && (
            <p className="text-xs text-emerald-400 mt-2 font-semibold">
              Thank you for subscribing!
            </p>
          )}
        </div>
      </div>

      <div className="max-w-container-max mx-auto px-gutter mt-xl pt-md border-t border-slate-800 text-center text-sm text-slate-500">
        <p>© 2026 {storeSettings?.brand_name || 'El-Djazair Retail'}. All rights reserved. Premium Reliability for Algeria.</p>
      </div>
    </footer>
  );
}

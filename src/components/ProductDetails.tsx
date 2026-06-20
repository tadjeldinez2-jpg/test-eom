import React, { useState, useEffect } from 'react';
import { dbService } from '../db';
import { Product, Category, ShippingPrice } from '../types';
import { 
  ArrowLeft, 
  Truck, 
  ShieldCheck, 
  CornerUpLeft, 
  Minus, 
  Plus, 
  CheckCircle,
  Clock,
  MapPin,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface ProductDetailsProps {
  product: Product;
  categories: Category[];
  shippingPrices: ShippingPrice[];
  onBack: () => void;
  onRefreshData: () => Promise<void>;
}

export default function ProductDetails({
  product,
  categories,
  shippingPrices,
  onBack,
  onRefreshData
}: ProductDetailsProps) {
  const categoryName = categories.find(c => c.id === product.category_id)?.name || 'General';

  // State
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);
  const [orderId, setOrderId] = useState('');
  
  // Checkout form fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedWilayaId, setSelectedWilayaId] = useState('');
  const [commune, setCommune] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  // Selected shipping price
  const selectedShipping = shippingPrices.find(s => s.id === selectedWilayaId);
  const shippingPriceValue = selectedShipping ? selectedShipping.price : 0;
  const subtotal = product.price * quantity;
  const totalPrice = subtotal + shippingPriceValue;

  const handleIncrement = () => {
    if (quantity < product.stock) {
      setQuantity(q => q + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  // Quick select Wilaya fallback if list is temporarily fetching or empty
  const availableWilayas = shippingPrices.length > 0 
    ? shippingPrices 
    : [
        { id: 'ship-algiers', wilaya: 'Algiers', price: 500 },
        { id: 'ship-oran', wilaya: 'Oran', price: 700 },
        { id: 'ship-blida', wilaya: 'Blida', price: 400 },
        { id: 'ship-constantine', wilaya: 'Constantine', price: 600 }
      ];

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!fullName.trim() || !phone.trim() || !selectedWilayaId || !commune.trim() || !address.trim()) {
      setCheckoutError('Please populate all required details on the checkout form.');
      return;
    }

    // Algerian mobile number simple validation check
    const cleanPhone = phone.replace(/\s+/g, '');
    if (cleanPhone.length < 9) {
      setCheckoutError('Please supply a valid Algerian telephone number (e.g. 05 / 06 / 07 xxx xxxx).');
      return;
    }

    if (product.stock < quantity) {
      setCheckoutError('We are sorry! Selected item does not have enough stock left.');
      return;
    }

    setLoading(true);
    const chosenWilaya = shippingPrices.find(s => s.id === selectedWilayaId)?.wilaya || 'Selected City';
    const randId = 'ord-' + Math.floor(100000 + Math.random() * 90000);

    const orderPayload = {
      customer_name: fullName.trim(),
      phone: cleanPhone,
      wilaya: chosenWilaya,
      commune: commune.trim(),
      address: address.trim(),
      notes: notes.trim(),
      product_id: product.id,
      product_name: product.name,
      quantity: Number(quantity),
      shipping_price: Number(shippingPriceValue),
      total_price: Number(totalPrice),
      status: 'New',
      created_at: new Date()
    };

    try {
      // 1. Submit order document via database service
      await dbService.addOrder({
        customer_name: orderPayload.customer_name,
        phone: orderPayload.phone,
        wilaya: orderPayload.wilaya,
        commune: orderPayload.commune,
        address: orderPayload.address,
        notes: orderPayload.notes,
        product_id: orderPayload.product_id,
        product_name: orderPayload.product_name,
        quantity: orderPayload.quantity,
        shipping_price: orderPayload.shipping_price,
        total_price: orderPayload.total_price,
        status: 'New'
      });

      // 2. Decrement stock on product via database service
      await dbService.updateProduct(product.id, {
        stock: Math.max(0, product.stock - quantity)
      });

      // Show success
      setOrderId(randId);
      setOrderCompleted(true);
      await onRefreshData();
    } catch (err: unknown) {
      setCheckoutError('Failed to place order. Connection was interrupted: ' + (err instanceof Error ? err.message : ''));
    } finally {
      setLoading(false);
    }
  };

  // Format currency
  const formatDZD = (num: number) => {
    return num.toLocaleString() + ' DZD';
  };

  // Order Completed view
  if (orderCompleted) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white border border-slate-200 rounded-2xl shadow-xl space-y-md text-center">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-100 mb-2">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h2 className="font-headline-lg text-headline-lg font-black text-slate-900 tracking-tight">
          Order Placed Successfully!
        </h2>
        <p className="text-xl font-bold font-mono text-emerald-600 bg-emerald-50/50 border border-emerald-100 py-3 rounded-lg max-w-sm mx-auto select-all">
          🎁 Cash On Delivery Confirmed
        </p>
        <div className="text-slate-500 text-sm max-w-lg mx-auto space-y-4 leading-relaxed">
          <p>
            Thank you, <strong>{fullName}</strong>! Your order for {quantity}x <strong>{product.name}</strong> has been secured in our system.
          </p>
          <p>
            Our Algerian logistics center will call your phone (<strong>{phone}</strong>) within the next 24 hours to confirm your receipt details and organize swift delivery to <strong>{commune}, {availableWilayas.find(w => w.id === selectedWilayaId)?.wilaya}</strong>.
          </p>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-left text-xs space-y-1.5 font-mono text-slate-500">
            <div><span className="font-bold">Estimated Delivery:</span> 48 to 72 Hours</div>
            <div><span className="font-bold">Total Amount on Parcel:</span> {formatDZD(totalPrice)} (Free payment inspection)</div>
          </div>
        </div>

        <div className="pt-6 flex justify-center gap-4">
          <button 
            type="button"
            onClick={onBack}
            className="px-6 py-3 bg-primary hover:bg-blue-700 text-white font-bold rounded-lg transition-all text-sm"
          >
            Go Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-container-max mx-auto px-gutter my-8 space-y-lg">
      
      {/* Back action */}
      <button 
        onClick={onBack}
        className="inline-flex items-center gap-2 text-slate-500 hover:text-primary transition-all font-semibold text-sm hover:-translate-x-0.5"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Catalog listings</span>
      </button>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Left: Product Images Gallery and specs */}
        <div className="space-y-md">
          <div className="aspect-square bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden relative group">
            <img 
              src={(product.images && product.images.length > 0 && product.images[activeImageIdx]) || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80'} 
              alt={product.name} 
              className="w-full h-full object-contain p-6 hover:scale-102 transition-transform duration-300"
              referrerPolicy="no-referrer"
            />
            
            {/* Overlay Navigation Buttons for easier mobile/desktop slider control */}
            {product.images && product.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveImageIdx((prev) => (prev === 0 ? product.images!.length - 1 : prev - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 md:w-10 md:h-10 bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 border border-slate-200 rounded-full flex items-center justify-center shadow-md transition-all active:scale-90 hover:scale-105 z-10 cursor-pointer"
                  title="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIdx((prev) => (prev === product.images!.length - 1 ? 0 : prev + 1))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 md:w-10 md:h-10 bg-white/90 hover:bg-white text-slate-700 hover:text-slate-900 border border-slate-200 rounded-full flex items-center justify-center shadow-md transition-all active:scale-90 hover:scale-105 z-10 cursor-pointer"
                  title="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                
                {/* Visual Slide dots index tracker */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-slate-900/65 backdrop-blur-xs text-white rounded-full text-[10px] font-bold font-mono tracking-wider shadow opacity-80 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
                  {product.images.map((_, i) => (
                    <span 
                      key={i} 
                      className={`w-1.5 h-1.5 rounded-full transition-all ${
                        i === activeImageIdx ? 'bg-primary scale-125' : 'bg-white/40'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-[9px]">{activeImageIdx + 1}/{product.images.length}</span>
                </div>
              </>
            )}

            {product.stock <= 0 && (
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center">
                <span className="bg-red-500 text-white text-xs font-bold tracking-widest px-4 py-2 rounded-lg shadow-md uppercase">
                  Currently Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails row / Swipeable horizontal stripe for phones */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent snap-x snap-mandatory max-w-full scroll-smooth">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 overflow-hidden transition-all bg-slate-50 p-1 shrink-0 snap-start relative ${
                    idx === activeImageIdx 
                      ? 'border-primary ring-2 ring-primary/10 shadow-sm scale-102' 
                      : 'border-slate-200 opacity-70 hover:opacity-100 hover:border-slate-300'
                  }`}
                >
                  <img 
                    src={img || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80'} 
                    alt="" 
                    className="w-full h-full object-contain" 
                    referrerPolicy="no-referrer" 
                  />
                  {idx === activeImageIdx && (
                    <span className="absolute inset-0 bg-primary/5 pointer-events-none" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Highlight description card */}
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 mt-6 space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">Product Specifications & Highlights</h4>
            <div className="text-xs text-slate-500 leading-relaxed whitespace-pre-wrap">
              {product.description || 'Premium industrial standard components. Designed with ultimate specifications and materials.'}
            </div>
          </div>
        </div>

        {/* Right: Product pricing and checkout form block */}
        <div className="space-y-md">
          
          {/* Header block details */}
          <div className="space-y-2 border-b border-slate-100 pb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{categoryName}</span>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-950 leading-tight">
              {product.name}
            </h2>
            
            <div className="flex items-center gap-4 pt-1">
              <span className="font-price-lg text-price-lg text-primary text-xl font-black font-mono">
                {formatDZD(product.price)}
              </span>
              <span className={`text-[11px] font-bold px-2 py-1 rounded ${
                product.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}>
                {product.stock > 0 ? `In Stock (${product.stock} units available)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Cash on Delivery checkout form */}
          {product.stock > 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md space-y-md relative">
              
              <div className="flex items-center gap-2 border-b pb-3">
                <Truck className="w-5 h-5 text-primary" />
                <h3 className="font-sans text-lg font-bold text-slate-800 tracking-tight">
                  Algeria Cash on Delivery Quick Order
                </h3>
              </div>

              {checkoutError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-650 rounded text-xs font-semibold flex items-start gap-2 text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{checkoutError}</span>
                </div>
              )}

              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                
                {/* Full name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Full name (Nom Complet) *</label>
                  <input 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g. Mohamed Belkacem"
                    className="w-full text-body-sm p-2.5 bg-slate-50 border border-slate-250 border-slate-200 focus:border-primary rounded outline-none text-sm transition-all focus:ring-1 focus:ring-primary"
                    type="text"
                    required
                  />
                </div>

                {/* Telephone */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Phone Number (Numéro de Téléphone) *</label>
                  <input 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="E.g. 0555123456"
                    className="w-full text-body-sm p-2.5 bg-slate-50 border border-slate-255 border-slate-200 focus:border-primary rounded outline-none text-sm font-mono transition-all focus:ring-1 focus:ring-primary"
                    type="tel"
                    required
                  />
                </div>

                {/* Quick Splitted Location mapping */}
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Wilaya Selection */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Wilaya (Province) *</label>
                    <select 
                      value={selectedWilayaId}
                      onChange={(e) => setSelectedWilayaId(e.target.value)}
                      className="w-full text-body-sm p-2.5 bg-slate-50 border border-slate-200 focus:border-primary rounded outline-none text-sm transition-all focus:ring-1 focus:ring-primary"
                      required
                    >
                      <option value="">-- Choose Wilaya --</option>
                      {availableWilayas.map(w => (
                        <option key={w.id} value={w.id}>
                          {w.wilaya}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Commune */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase">Commune *</label>
                    <input 
                      value={commune}
                      onChange={(e) => setCommune(e.target.value)}
                      placeholder="E.g. Cheraga"
                      className="w-full text-body-sm p-2.5 bg-slate-50 border border-slate-200 focus:border-primary rounded outline-none text-sm transition-all focus:ring-1 focus:ring-primary"
                      type="text"
                      required
                    />
                  </div>
                </div>

                {/* Exact delivery Address description */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Full Delivery Address (Adresse de Livraison) *</label>
                  <input 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="E.g. Cité 500 Logements, Bâtiment C, Alger"
                    className="w-full text-body-sm p-2.5 bg-slate-50 border border-slate-200 focus:border-primary rounded outline-none text-sm transition-all focus:ring-1 focus:ring-primary"
                    type="text"
                    required
                  />
                </div>

                {/* Optional Customer note */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Notes (Instructions optionnelles)</label>
                  <input 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="E.g. Call before arrival or evening delivery"
                    className="w-full text-body-sm p-2.5 bg-slate-50 border border-slate-200 focus:border-primary rounded outline-none text-xs transition-all focus:ring-1 focus:ring-primary"
                    type="text"
                  />
                </div>

                {/* Quantity adjustments */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-slate-500 uppercase block">Selected Quantity</span>
                  <div className="flex items-center gap-4 bg-slate-50 w-max border border-slate-200 rounded p-1">
                    <button 
                      type="button" 
                      onClick={handleDecrement}
                      className="w-8 h-8 flex items-center justify-center bg-white border rounded hover:bg-slate-50 text-slate-600 transition-all select-none"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono font-bold text-base px-2 text-slate-800">{quantity}</span>
                    <button 
                      type="button" 
                      onClick={handleIncrement}
                      className="w-8 h-8 flex items-center justify-center bg-white border rounded hover:bg-slate-50 text-slate-600 transition-all select-none"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Combined Totals Invoice Panel */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 mt-4">
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>Subtotal:</span>
                    <span className="font-mono font-semibold">{formatDZD(subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span>Shipping Rate:</span>
                    <span className="font-mono font-semibold text-emerald-600">
                      {selectedWilayaId ? `+ ${formatDZD(shippingPriceValue)}` : 'Select Wilaya above'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold text-slate-800 border-t pt-2 mt-1">
                    <span>Total Amount:</span>
                    <span className="font-mono text-base text-primary font-bold">{formatDZD(totalPrice)}</span>
                  </div>
                </div>

                {/* Trigger Absolute Cash on Delivery purchase check */}
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-primary hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all text-base transform hover:scale-101 active:scale-99 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>{loading ? 'Submitting Order to System...' : 'Confirm Cash on Delivery Order'}</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="p-8 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
              <h4 className="font-bold text-slate-800 text-base">This item is currently sold out</h4>
              <p className="text-slate-500 text-xs max-w-sm mx-auto">
                We are sorry, we run out of stock for this specific product. Access or watch this product catalog page for restocking announcements.
              </p>
              <button 
                type="button"
                className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 rounded text-slate-700 font-bold text-xs"
                onClick={onBack}
              >
                Continue Browsing Storefront
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

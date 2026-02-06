
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ICONS, BANGLADESH_DIVISIONS } from '../constants';
import { supabase } from '../lib/supabase';

const Checkout: React.FC = () => {
  const { cart, clearCart, language } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    division: '',
    city: '',
    lat: undefined as number | undefined,
    lng: undefined as number | undefined
  });

  const total = cart.reduce((acc, item) => acc + (item.product.discount_price || item.product.price) * item.quantity, 0);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          lat: position.coords.latitude,
          lng: position.coords.longitude
        }));
        setLocationLoading(false);
        alert("Location pinned successfully!");
      },
      (error) => {
        console.error(error);
        setLocationLoading(false);
        alert("Unable to retrieve location. Please check permissions.");
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    
    if (!formData.division || !formData.city) {
      alert(language === 'en' ? 'Please complete all location fields.' : 'দয়া করে সব লোকেশন তথ্য পূরণ করুন।');
      return;
    }

    setLoading(true);
    
    try {
      const orderId = 'TRN-' + Math.floor(100000 + Math.random() * 900000);
      
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{
          id: orderId,
          customer_name: formData.name,
          customer_email: formData.email,
          customer_phone: formData.phone,
          address: `${formData.address}, ${formData.city}, ${formData.division}`,
          total_amount: total,
          status: 'pending',
          latitude: formData.lat,
          longitude: formData.lng,
          created_at: new Date().toISOString()
        }])
        .select();

      if (orderError) throw new Error(orderError.message);

      const orderItems = cart.map(item => ({
        order_id: orderId,
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.discount_price || item.product.price
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw new Error("Items link failed.");

      alert(`${language === 'en' ? 'Order placed successfully!' : 'অর্ডার সফলভাবে সম্পন্ন হয়েছে!'} \nOrder ID: ${orderId}`);
      clearCart();
      navigate('/track');
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    title: language === 'en' ? 'Secure Checkout' : 'নিরাপদ চেকআউট',
    shipping: language === 'en' ? 'Shipping Details' : 'শিপিং তথ্য',
    orderTotal: language === 'en' ? 'Order Summary' : 'অর্ডার সারসংক্ষেপ',
    placeOrder: language === 'en' ? 'Confirm Order' : 'অর্ডার নিশ্চিত করুন',
    locationBtn: language === 'en' ? 'Pin My Live Location' : 'আমার লাইভ লোকেশন শেয়ার করুন',
    locationActive: language === 'en' ? 'Location Pinned' : 'লোকেশন পিন করা হয়েছে',
    divisionLabel: language === 'en' ? 'Division' : 'বিভাগ',
    divisionPlaceholder: language === 'en' ? 'Select Division' : 'বিভাগ নির্বাচন করুন',
    cityLabel: language === 'en' ? 'City / Area' : 'শহর / এলাকা',
    cityPlaceholder: language === 'en' ? 'Enter City Name' : 'শহরের নাম লিখুন'
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <ICONS.Cart size={64} className="mx-auto text-royal/20 mb-4" />
        <h2 className="text-2xl font-bold text-royal">Your cart is empty.</h2>
        <button onClick={() => navigate('/shop')} className="mt-4 text-gold font-bold underline">Return to Shop</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 md:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-royal mb-8">{t.shipping}</h2>
          <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 md:p-10 rounded-[2.5rem] shadow-xl border border-royal/5">
            
            {/* Live Location Button */}
            <button 
              type="button"
              onClick={handleGetLocation}
              disabled={locationLoading || !!formData.lat}
              className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center space-x-3 transition-all border-2 ${
                formData.lat 
                ? 'bg-teal/10 border-teal text-teal cursor-default' 
                : 'bg-gold/10 border-gold/20 text-gold hover:bg-gold hover:text-white group'
              }`}
            >
              {locationLoading ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              ) : formData.lat ? (
                <ICONS.Check size={20} className="animate-scale-up" />
              ) : (
                <ICONS.Location size={20} className="group-hover:animate-bounce" />
              )}
              <span>{formData.lat ? t.locationActive : t.locationBtn}</span>
            </button>

            {/* Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Full Name</label>
                <input 
                  required 
                  type="text" 
                  className="w-full border-2 border-warm/50 rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all" 
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Phone Number</label>
                <input 
                  required 
                  type="tel" 
                  className="w-full border-2 border-warm/50 rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all" 
                  placeholder="017XXXXXXXX"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Email Address (Optional)</label>
              <input 
                type="email" 
                className="w-full border-2 border-warm/50 rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all" 
                placeholder="john@example.com"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})} 
              />
            </div>

            {/* House Address */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">House & Street Address</label>
              <input 
                required 
                type="text" 
                className="w-full border-2 border-warm/50 rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all" 
                placeholder="Ex: House 12, Road 5, Block B"
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})} 
              />
            </div>

            {/* Division & City Box Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">{t.divisionLabel}</label>
                <div className="relative">
                  <select 
                    required 
                    className="w-full border-2 border-warm/50 rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all bg-white appearance-none cursor-pointer" 
                    value={formData.division}
                    onChange={e => setFormData({...formData, division: e.target.value})}
                  >
                    <option value="" disabled>{t.divisionPlaceholder}</option>
                    {BANGLADESH_DIVISIONS.map(div => (
                      <option key={div.en} value={div.en}>
                        {div.en} ({div.bn})
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-royal/40">
                    <ICONS.ChevronRight size={16} className="rotate-90" />
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">{t.cityLabel}</label>
                <input 
                  required 
                  type="text" 
                  className="w-full border-2 border-warm/50 rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all" 
                  placeholder={t.cityPlaceholder}
                  value={formData.city}
                  onChange={e => setFormData({...formData, city: e.target.value})} 
                />
              </div>
            </div>

            {/* Confirm Button */}
            <button 
              disabled={loading}
              type="submit" 
              className="w-full bg-royal royal-gradient text-white py-5 rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-2xl disabled:opacity-50 flex items-center justify-center space-x-3"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <ICONS.Check size={20} />
                  <span>{t.placeOrder}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:sticky lg:top-24 h-fit animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="bg-white p-8 md:p-10 rounded-[3rem] shadow-2xl border border-gold/10">
            <h2 className="text-2xl font-bold text-royal mb-8 border-b border-royal/5 pb-4">{t.orderTotal}</h2>
            <div className="space-y-6 mb-8 max-h-[40vh] overflow-y-auto pr-2 no-scrollbar">
              {cart.map(item => (
                <div key={item.product.id} className="flex justify-between items-center bg-warm/5 p-4 rounded-2xl border border-royal/5">
                  <div className="flex items-center space-x-4">
                    <img src={item.product.image_url} className="w-12 h-12 object-cover rounded-xl" alt="" />
                    <div>
                      <span className="font-bold text-royal block leading-none">{language === 'en' ? item.product.name : item.product.name_bn}</span>
                      <span className="text-[10px] font-bold text-teal uppercase mt-1 inline-block">{item.quantity} Units</span>
                    </div>
                  </div>
                  <span className="font-bold text-royal">৳{(item.product.discount_price || item.product.price) * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dashed border-royal/20 pt-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Subtotal</span>
                <span className="font-bold text-royal">৳{total}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Express Delivery</span>
                <span className="text-teal font-bold uppercase tracking-widest text-[10px]">Complimentary</span>
              </div>
              <div className="flex justify-between text-3xl font-bold text-royal pt-6">
                <span>Total</span>
                <span className="gold-text">৳{total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

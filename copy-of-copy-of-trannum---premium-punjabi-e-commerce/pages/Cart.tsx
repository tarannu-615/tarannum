
import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, language } = useApp();

  const total = cart.reduce((acc, item) => acc + (item.product.discount_price || item.product.price) * item.quantity, 0);

  const t = {
    title: language === 'en' ? 'Your Bag' : 'শপিং ব্যাগ',
    empty: language === 'en' ? 'Bag is empty' : 'ব্যাগটি খালি',
    summary: language === 'en' ? 'Summary' : 'সারসংক্ষেপ',
    checkout: language === 'en' ? 'Checkout' : 'চেকআউট',
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-royal mb-4">{t.empty}</h2>
        <Link to="/shop" className="text-gold font-bold underline text-sm">Return to Shop</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-heading font-bold text-royal mb-6">{t.title}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item.product.id} className="bg-white p-4 rounded-[2rem] shadow-sm border border-royal/5 flex items-center space-x-4 animate-scale-up">
              <img src={item.product.image_url} className="w-20 h-20 object-cover rounded-2xl shadow-sm" alt="" />
              <div className="flex-1">
                <h3 className="font-bold text-royal text-sm">{language === 'en' ? item.product.name : item.product.name_bn}</h3>
                <p className="text-gold font-bold text-xs mt-0.5">৳{item.product.discount_price || item.product.price}</p>
                
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center bg-warm/20 rounded-xl p-1 border border-royal/5">
                    <button onClick={() => updateQuantity(item.product.id, -1)} className="w-8 h-8 flex items-center justify-center text-royal hover:text-gold font-bold"> - </button>
                    <span className="px-3 font-bold text-sm text-royal">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product.id, 1)} className="w-8 h-8 flex items-center justify-center text-royal hover:text-gold font-bold"> + </button>
                  </div>
                  
                  {/* Uiverse Delete Button */}
                  <button onClick={() => removeFromCart(item.product.id)} className="u-delete-btn">
                    <svg viewBox="0 0 448 512" className="svgIcon">
                      <path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-royal/5 h-fit">
          <h2 className="text-sm font-bold text-royal mb-6 border-b pb-4 uppercase tracking-widest">{t.summary}</h2>
          <div className="space-y-4 mb-8 text-xs font-medium">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-royal">৳{total}</span>
            </div>
            <div className="flex justify-between">
              <span>Express Delivery</span>
              <span className="text-teal font-bold uppercase tracking-wider">Free</span>
            </div>
            <div className="flex justify-between text-xl font-bold text-royal border-t pt-4">
              <span>Total</span>
              <span className="gold-text">৳{total}</span>
            </div>
          </div>
          <Link to="/checkout" className="block w-full bg-royal royal-gradient text-white text-center py-4 rounded-2xl font-bold text-sm shadow-xl hover:scale-[1.02] transition-all">
            {t.checkout}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;

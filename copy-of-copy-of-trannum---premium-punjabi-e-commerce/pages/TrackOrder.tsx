
import React, { useState } from 'react';
import { ICONS } from '../constants';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import ChatWidget from '../components/ChatWidget';

const TruckAnimation = () => (
  <div className="truck-loader">
    <div className="truckWrapper">
      <div className="truckBody">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 198 93">
          <path stroke-width="3" stroke="#282828" fill="#F83D3D" d="M135 22.5H177.264C178.295 22.5 179.22 23.133 179.594 24.0939L192.33 56.8443C192.442 57.1332 192.5 57.4404 192.5 57.7504V89C192.5 90.3807 191.381 91.5 190 91.5H135C133.619 91.5 132.5 90.3807 132.5 89V25C132.5 23.6193 133.619 22.5 135 22.5Z"></path>
          <path stroke-width="3" stroke="#282828" fill="#7D7C7C" d="M146 33.5H181.741C182.779 33.5 183.709 34.1415 184.078 35.112L190.538 52.112C191.16 53.748 189.951 55.5 188.201 55.5H146C144.619 55.5 143.5 54.3807 143.5 53V36C143.5 34.6193 144.619 33.5 146 33.5Z"></path>
          <path stroke-width="2" stroke="#282828" fill="#282828" d="M150 65C150 65.39 149.763 65.8656 149.127 66.2893C148.499 66.7083 147.573 67 146.5 67C145.427 67 144.501 66.7083 143.873 66.2893C143.237 65.8656 143 65.39 143 65C143 64.61 143.237 64.1344 143.873 63.7107C144.501 63.2917 145.427 63 146.5 63C147.573 63 148.499 63.2917 149.127 63.7107C149.763 64.1344 150 64.61 150 65Z"></path>
          <rect stroke-width="2" stroke="#282828" fill="#FFFCAB" rx="1" height="7" width="5" y="63" x="187"></rect>
          <rect stroke-width="3" stroke="#282828" fill="#DFDFDF" rx="2.5" height="90" width="121" y="1.5" x="6.5"></rect>
        </svg>
      </div>
      <div className="truckTires">
        <svg viewBox="0 0 30 30" className="tiresvg"><circle stroke-width="3" stroke="#282828" fill="#282828" r="13.5" cy="15" cx="15"></circle><circle fill="#DFDFDF" r="7" cy="15" cx="15"></circle></svg>
        <svg viewBox="0 0 30 30" className="tiresvg"><circle stroke-width="3" stroke="#282828" fill="#282828" r="13.5" cy="15" cx="15"></circle><circle fill="#DFDFDF" r="7" cy="15" cx="15"></circle></svg>
      </div>
      <div className="road"></div>
    </div>
  </div>
);

const TrackOrder: React.FC = () => {
  const { language } = useApp();
  const [orderId, setOrderId] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId.trim())
        .single();
      if (fetchError || !data) {
        setError(language === 'en' ? 'Order not found.' : 'অর্ডার পাওয়া যায়নি।');
        setSearchResult(null);
      } else {
        setSearchResult(data);
      }
    } catch (err) { setError('Error.'); } finally { setLoading(false); }
  };

  const statusMap: any = { 'pending': 0, 'accepted': 1, 'processing': 2, 'shipped': 3, 'delivered': 4 };
  const currentStep = statusMap[searchResult?.status] ?? -1;

  const steps = [
    { title: 'Order Placed', key: 'pending', desc: 'Received at boutique' },
    { title: 'Accepted', key: 'accepted', desc: 'Crafting queue confirmed' },
    { title: 'Processing', key: 'processing', desc: 'Quality inspection' },
    { title: 'Shipping', key: 'shipped', desc: 'Dispatched for delivery' },
    { title: 'Delivered', key: 'delivered', desc: 'Handed over successfully' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-20 min-h-[80vh]">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-heading font-bold text-royal mb-4">Track Order</h1>
        <p className="text-text-secondary">Enter your TRN ID for real-time concierge updates.</p>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-royal/5 mb-12">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <input 
            type="text" placeholder="TRN-123456" 
            className="flex-1 border-2 border-warm rounded-2xl px-6 py-4 focus:border-royal outline-none font-bold text-royal"
            value={orderId} onChange={e => setOrderId(e.target.value)}
          />
          <button className="bg-teal text-white px-10 py-4 rounded-2xl font-bold shadow-lg">Track Now</button>
        </form>
        {error && <p className="mt-4 text-red-500 font-bold text-sm text-center">{error}</p>}
      </div>

      {searchResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
          {/* Uiverse Stepper Box */}
          <div className="stepper-box">
            {steps.map((step, i) => {
              const status = i < currentStep ? 'completed' : i === currentStep ? 'active' : 'pending';
              return (
                <div key={i} className={`stepper-step stepper-${status}`}>
                  <div className="stepper-circle">
                    {status === 'completed' ? (
                      <svg viewBox="0 0 16 16" fill="currentColor" height="16" width="16"><path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z"></path></svg>
                    ) : (i + 1)}
                  </div>
                  <div className="stepper-line"></div>
                  <div className="stepper-content">
                    <div className="stepper-title flex items-center">
                      {step.title}
                      {status === 'active' && step.key === 'shipped' && <span className="ml-4"><TruckAnimation /></span>}
                    </div>
                    <div className="stepper-status">{status.charAt(0).toUpperCase() + status.slice(1)}</div>
                    <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-6">
            <div className="bg-royal royal-gradient text-white p-8 rounded-[3rem] shadow-2xl">
              <h3 className="text-[10px] font-bold tracking-widest opacity-50 uppercase mb-2">Order Reference</h3>
              <p className="text-2xl font-bold gold-text">#{searchResult.id}</p>
              <div className="mt-6 pt-6 border-t border-white/10 space-y-4 text-sm font-medium">
                <div className="flex justify-between"><span>Customer</span><span>{searchResult.customer_name}</span></div>
                <div className="flex justify-between"><span>Total</span><span className="gold-text">৳{searchResult.total_amount}</span></div>
                <div className="flex justify-between"><span>Date</span><span>{new Date(searchResult.created_at).toLocaleDateString()}</span></div>
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-[3rem] border border-royal/5 shadow-sm text-center">
              <h4 className="font-bold text-royal text-lg mb-2">Need Help?</h4>
              <p className="text-xs text-text-secondary mb-6">Talk to our delivery concierge about your order status.</p>
              <button onClick={() => setIsChatOpen(true)} className="w-full bg-teal text-white py-4 rounded-2xl font-bold flex items-center justify-center space-x-2">
                <ICONS.Chat size={18} />
                <span>Open Order Chat</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {searchResult && <ChatWidget orderId={searchResult.id} forceOpen={isChatOpen} />}
    </div>
  );
};

export default TrackOrder;

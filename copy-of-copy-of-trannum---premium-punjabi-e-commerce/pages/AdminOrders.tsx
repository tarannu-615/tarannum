
import React, { useState, useEffect, useRef } from 'react';
import { ICONS } from '../constants';
import { supabase } from '../lib/supabase';
import { Order, OrderItem } from '../types';

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setOrders(data);
    setLoading(false);
  };

  const fetchOrderDetails = async (order: Order) => {
    setSelectedOrder(order);
    setModalLoading(true);
    const { data, error } = await supabase
      .from('order_items')
      .select('*, product:products(*)')
      .eq('order_id', order.id);
    
    if (data) setOrderItems(data);
    setModalLoading(false);
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);
    
    if (!error) {
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } as Order : o));
      if (selectedOrder?.id === id) {
        setSelectedOrder({ ...selectedOrder, status: newStatus as any });
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = () => {
    if (!selectedOrder) return;
    const text = `*TRANNUM ORDER DETAILS*%0A%0A*Order ID:* ${selectedOrder.id}%0A*Customer:* ${selectedOrder.customer_name}%0A*Phone:* ${selectedOrder.customer_phone}%0A*Address:* ${selectedOrder.address}%0A*Total:* ৳${selectedOrder.total_amount}%0A*Status:* ${selectedOrder.status.toUpperCase()}%0A%0A_Thank you for shopping with TRANNUM!_`;
    window.open(`https://wa.me/${selectedOrder.customer_phone.replace(/\+/g, '')}?text=${text}`, '_blank');
  };

  const handleEmail = () => {
    if (!selectedOrder) return;
    const subject = `Order Details: ${selectedOrder.id}`;
    const body = `Order ID: ${selectedOrder.id}\nCustomer: ${selectedOrder.customer_name}\nAddress: ${selectedOrder.address}\nTotal: ৳${selectedOrder.total_amount}`;
    window.location.href = `mailto:${selectedOrder.customer_email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const statusColors: any = {
    pending: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    shipped: 'bg-orange-100 text-orange-700',
    delivered: 'bg-green-100 text-green-700',
  };

  return (
    <div className="p-8">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-invoice, #printable-invoice * { visibility: visible; }
          #printable-invoice { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-heading font-bold text-royal">Order Management</h1>
        <button onClick={fetchOrders} className="p-3 bg-white border border-royal/10 rounded-2xl text-royal hover:bg-royal hover:text-white transition-all">
          <ICONS.Home size={20} />
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-royal/5 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-warm/10 border-b border-royal/5">
            <tr>
              <th className="px-6 py-5 text-[10px] font-bold text-teal uppercase tracking-widest">Order ID</th>
              <th className="px-6 py-5 text-[10px] font-bold text-teal uppercase tracking-widest">Customer</th>
              <th className="px-6 py-5 text-[10px] font-bold text-teal uppercase tracking-widest">Amount</th>
              <th className="px-6 py-5 text-[10px] font-bold text-teal uppercase tracking-widest">Status</th>
              <th className="px-6 py-5 text-[10px] font-bold text-teal uppercase tracking-widest text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-royal/5">
            {loading ? (
              <tr><td colSpan={5} className="p-10 text-center text-royal/30 font-bold italic">Syncing Orders...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={5} className="p-10 text-center text-royal/30 font-bold italic">No orders found yet.</td></tr>
            ) : orders.map(order => (
              <tr key={order.id} className="hover:bg-warm/5 transition-colors cursor-pointer" onClick={() => fetchOrderDetails(order)}>
                <td className="px-6 py-5 font-bold text-royal">#{order.id}</td>
                <td className="px-6 py-5">
                  <p className="font-bold text-royal">{order.customer_name}</p>
                  <p className="text-[10px] text-text-secondary font-medium">{new Date(order.created_at).toLocaleDateString()}</p>
                </td>
                <td className="px-6 py-5 font-bold text-royal">৳{order.total_amount.toLocaleString()}</td>
                <td className="px-6 py-5">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-transparent shadow-sm ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-5 text-right">
                  <ICONS.ChevronRight className="inline-block text-royal/20" size={20} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-royal/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4 no-print">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-scale-up h-[90vh] flex flex-col border-4 border-white">
            
            {/* Header */}
            <div className="bg-royal royal-gradient p-8 text-white flex justify-between items-center shrink-0">
              <div>
                <h2 className="text-2xl font-bold font-heading">Order #{selectedOrder.id}</h2>
                <p className="text-[10px] uppercase font-bold tracking-widest text-warm/60">Placed on {new Date(selectedOrder.created_at).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-all">
                <ICONS.X size={28} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-warm/5" id="printable-invoice">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Customer Info */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-royal/5 space-y-4">
                  <h3 className="text-xs font-bold text-teal uppercase tracking-widest border-b pb-2">Customer Details</h3>
                  <div className="space-y-2">
                    <p className="font-bold text-royal text-xl">{selectedOrder.customer_name}</p>
                    <p className="text-sm text-text-secondary flex items-center">
                      <ICONS.Orders size={14} className="mr-2" /> {selectedOrder.customer_phone}
                    </p>
                    <p className="text-sm text-text-secondary flex items-center">
                      <ICONS.Search size={14} className="mr-2" /> {selectedOrder.customer_email || 'No email provided'}
                    </p>
                    <p className="text-sm text-text-secondary mt-4 bg-warm/10 p-4 rounded-xl border border-royal/5">
                      <span className="block font-bold text-royal mb-1 uppercase text-[10px]">Shipping Address:</span>
                      {selectedOrder.address}
                    </p>
                  </div>
                  
                  {selectedOrder.latitude && (
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${selectedOrder.latitude},${selectedOrder.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 bg-teal text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-all no-print"
                    >
                      <ICONS.Home size={14} />
                      <span>Track on Google Maps</span>
                    </a>
                  )}
                </div>

                {/* Status Control */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-royal/5 space-y-6 flex flex-col">
                  <h3 className="text-xs font-bold text-teal uppercase tracking-widest border-b pb-2">Workflow Management</h3>
                  <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-royal uppercase">Change Order Status</label>
                      <select 
                        className="w-full border-2 border-warm bg-white p-4 rounded-2xl text-sm font-bold text-royal outline-none focus:border-royal"
                        value={selectedOrder.status}
                        onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </div>
                  </div>
                  <div className={`p-4 rounded-2xl text-center font-bold uppercase tracking-widest text-xs ${statusColors[selectedOrder.status]}`}>
                    Currently: {selectedOrder.status}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-royal/5">
                <h3 className="text-xs font-bold text-teal uppercase tracking-widest mb-6">Items Purchased</h3>
                <div className="space-y-4">
                  {modalLoading ? (
                    <p className="text-center py-4 italic text-royal/30">Loading items...</p>
                  ) : orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-4 border-b border-royal/5 last:border-0">
                      <div className="flex items-center space-x-4">
                        <img src={item.product?.image_url} className="w-12 h-12 object-cover rounded-xl" />
                        <div>
                          <p className="font-bold text-royal">{item.product?.name}</p>
                          <p className="text-[10px] text-text-secondary">Quantity: {item.quantity} x ৳{item.price}</p>
                        </div>
                      </div>
                      <p className="font-bold text-royal">৳{item.quantity * item.price}</p>
                    </div>
                  ))}
                  <div className="pt-6 border-t border-royal/10 flex justify-between items-center">
                    <span className="text-2xl font-bold text-royal">Grand Total</span>
                    <span className="text-3xl font-bold gold-text">৳{selectedOrder.total_amount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-8 bg-white border-t border-royal/5 flex flex-wrap gap-4 no-print shrink-0">
              <button 
                onClick={handlePrint}
                className="flex-1 bg-royal royal-gradient text-white py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center space-x-2 hover:scale-[1.02] transition-all"
              >
                <ICONS.Home size={18} />
                <span>Print Invoice</span>
              </button>
              <button 
                onClick={handleWhatsApp}
                className="flex-1 bg-green-500 text-white py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center space-x-2 hover:scale-[1.02] transition-all"
              >
                <ICONS.Chat size={18} />
                <span>WhatsApp</span>
              </button>
              <button 
                onClick={handleEmail}
                className="flex-1 bg-teal text-white py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center space-x-2 hover:scale-[1.02] transition-all"
              >
                <ICONS.Search size={18} />
                <span>Email Details</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;

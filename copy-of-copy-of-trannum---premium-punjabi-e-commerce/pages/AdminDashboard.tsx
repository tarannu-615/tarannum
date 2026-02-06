
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ICONS } from '../constants';
import { supabase } from '../lib/supabase';
import { Order } from '../types';

const AdminDashboard: React.FC = () => {
  const [showSql, setShowSql] = useState(false);
  const [stats, setStats] = useState([
    { label: 'Total Sales', value: '৳0', icon: <ICONS.Cart />, color: 'bg-teal/10 text-teal' },
    { label: 'Total Orders', value: '0', icon: <ICONS.Orders />, color: 'bg-royal/10 text-royal' },
    { label: 'Total Products', value: '0', icon: <ICONS.Dashboard />, color: 'bg-gold/10 text-gold' },
    { label: 'Chat Logs', value: '0', icon: <ICONS.Chat />, color: 'bg-teal/10 text-teal' },
  ]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { count: productCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
      const { data: orders } = await supabase.from('orders').select('total_amount');
      const { count: chatCount } = await supabase.from('chat_messages').select('session_id', { count: 'exact', head: true });

      const totalSales = orders?.reduce((acc, curr) => acc + curr.total_amount, 0) || 0;
      const orderCount = orders?.length || 0;

      setStats([
        { label: 'Total Sales', value: `৳${totalSales.toLocaleString()}`, icon: <ICONS.Cart />, color: 'bg-teal/10 text-teal' },
        { label: 'Total Orders', value: orderCount.toString(), icon: <ICONS.Orders />, color: 'bg-royal/10 text-royal' },
        { label: 'Total Products', value: productCount?.toString() || '0', icon: <ICONS.Dashboard />, color: 'bg-gold/10 text-gold' },
        { label: 'Chat Logs', value: chatCount?.toString() || '0', icon: <ICONS.Chat />, color: 'bg-teal/10 text-teal' },
      ]);

      const { data: recent } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (recent) setRecentOrders(recent);
    } catch (e) {
      console.warn("Dashboard stats error (likely missing tables):", e);
    }
  };

  const sqlSetup = `-- RUN THIS IN SUPABASE SQL EDITOR
-- 1. Tables Setup
CREATE TABLE IF NOT EXISTS public.site_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO public.site_settings (key, value)
VALUES ('hero_banner', '{
    "title": "Refined Elegance",
    "title_bn": "মার্জিত কালেকশন",
    "subtitle": "Artisanal Punjabis.",
    "subtitle_bn": "সেরা প্রিমিয়াম ডিজাইন।",
    "image_url": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=1920&h=1080",
    "cta": "Shop Now",
    "cta_bn": "শপ করুন"
}') ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    description TEXT,
    description_bn TEXT,
    price DECIMAL(12,2) NOT NULL,
    discount_price DECIMAL(12,2),
    image_url TEXT,
    variants JSONB DEFAULT '[]',
    stock INTEGER DEFAULT 0,
    low_stock_threshold INTEGER DEFAULT 5,
    category TEXT DEFAULT 'signature',
    show_on_home BOOLEAN DEFAULT false,
    is_new_arrival BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Storage Setup (Run these manually if needed in Storage tab)
-- Create bucket 'site-assets' and set to Public
-- SQL for Storage Policies:
INSERT INTO storage.buckets (id, name, public) 
VALUES ('site-assets', 'site-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'site-assets');
CREATE POLICY "Admin Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'site-assets');
`;

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-heading font-bold text-royal">Control Panel</h1>
          <p className="text-text-secondary text-sm font-medium tracking-wide mt-1">Store Overview & Performance Metrics</p>
        </div>
        <div className="flex space-x-3">
           <button onClick={() => setShowSql(!showSql)} className="bg-gold/10 text-gold px-6 py-3 rounded-2xl text-sm font-bold border border-gold/20 shadow-sm transition-all hover:bg-gold hover:text-white">
             Database Setup
           </button>
           <Link to="/admin/products" className="bg-royal royal-gradient text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg transition-all">Manage Products</Link>
        </div>
      </div>

      {showSql && (
        <div className="mb-12 animate-scale-up">
          <div className="bg-royal-dark p-8 rounded-[2rem] shadow-2xl relative">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-gold font-bold uppercase tracking-widest text-xs">Supabase SQL Setup</h3>
              <button onClick={() => setShowSql(false)} className="text-white/40 hover:text-white"><ICONS.X size={20} /></button>
            </div>
            <p className="text-white/60 text-[10px] mb-4">Copy and paste this into your Supabase SQL Editor to initialize the project tables and storage.</p>
            <pre className="bg-black/30 p-6 rounded-xl text-teal-light font-mono text-[10px] overflow-x-auto whitespace-pre-wrap leading-relaxed border border-white/5">
              {sqlSetup}
            </pre>
            <button 
              onClick={() => { navigator.clipboard.writeText(sqlSetup); alert('SQL Copied!'); }}
              className="mt-4 bg-gold text-white px-6 py-2 rounded-lg text-xs font-bold hover:scale-105 transition-all"
            >
              Copy SQL Script
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-royal/5 flex items-center space-x-5 hover:shadow-xl transition-all group">
            <div className={`p-4 rounded-[1.5rem] transition-transform group-hover:scale-110 ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-text-secondary text-xs font-bold uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-bold text-royal mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-royal/5">
          <h2 className="text-2xl font-bold text-royal mb-6 border-b border-royal/5 pb-4">Recent Transactions</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-royal/5">
                  <th className="pb-4 text-[10px] font-bold text-teal uppercase tracking-widest">Reference</th>
                  <th className="pb-4 text-[10px] font-bold text-teal uppercase tracking-widest">Client</th>
                  <th className="pb-4 text-[10px] font-bold text-teal uppercase tracking-widest">Sum</th>
                  <th className="pb-4 text-[10px] font-bold text-teal uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-royal/5">
                {recentOrders.length === 0 ? (
                  <tr><td colSpan={4} className="py-10 text-center text-royal/20 italic">No orders recorded.</td></tr>
                ) : recentOrders.map(order => (
                  <tr key={order.id} className="group hover:bg-warm/5 transition-colors">
                    <td className="py-5 text-sm font-bold text-royal">#{order.id}</td>
                    <td className="py-5 text-sm text-text-secondary font-medium">{order.customer_name}</td>
                    <td className="py-5 text-sm font-bold text-royal">৳{order.total_amount.toLocaleString()}</td>
                    <td className="py-5">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-warm text-gold border border-gold/20'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-royal/5">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-royal">Quick Actions</h2>
          </div>
          <div className="space-y-4">
             <Link to="/admin/hero" className="flex items-center justify-between p-6 bg-gold/5 rounded-[2rem] border border-gold/10 hover:bg-gold/10 transition-colors">
                <div className="flex items-center space-x-4">
                   <ICONS.Home className="text-gold" />
                   <span className="font-bold text-royal">Branding & Hero</span>
                </div>
                <ICONS.ChevronRight className="text-gold" />
             </Link>
             <Link to="/admin/chat" className="flex items-center justify-between p-6 bg-teal/5 rounded-[2rem] border border-teal/10 hover:bg-teal/10 transition-colors">
                <div className="flex items-center space-x-4">
                   <ICONS.Chat className="text-teal" />
                   <span className="font-bold text-royal">Respond to Customers</span>
                </div>
                <ICONS.ChevronRight className="text-teal" />
             </Link>
             <Link to="/admin/products" className="flex items-center justify-between p-6 bg-royal/5 rounded-[2rem] border border-royal/10 hover:bg-royal/10 transition-colors">
                <div className="flex items-center space-x-4">
                   <ICONS.Dashboard className="text-royal" />
                   <span className="font-bold text-royal">Update Inventory</span>
                </div>
                <ICONS.ChevronRight className="text-royal" />
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

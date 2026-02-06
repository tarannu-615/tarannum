
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { supabase } from './lib/supabase';
import Navbar from './components/Navbar';
import { ICONS } from './constants';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import TrackOrder from './pages/TrackOrder';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import AdminChat from './pages/AdminChat';
import AdminHeroSettings from './pages/AdminHeroSettings';

const AdminLogin: React.FC = () => {
  const { setIsAdmin, isAdmin } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // If already logged in, redirect away
  React.useEffect(() => {
    if (isAdmin) {
      navigate('/admin');
    }
  }, [isAdmin, navigate]);
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        setErrorMsg(error.message);
      } else if (data.user) {
        setIsAdmin(true);
        navigate('/admin'); // Redirect to dashboard on success
      }
    } catch (err: any) {
      setErrorMsg("Connection failed. Check your Supabase configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-warm p-4">
      <Link to="/" className="mb-8 text-2xl font-bold tracking-widest font-heading gold-text">TRANNUM</Link>
      <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl w-full max-w-md text-center border border-royal/5">
        <h1 className="text-3xl md:text-4xl font-heading font-bold text-royal mb-2">Admin Portal</h1>
        <p className="text-text-secondary text-sm mb-8">Secure Access for Store Owners</p>
        
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold animate-shake">
            {errorMsg === "Invalid login credentials" ? "Invalid Email or Password" : errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2 text-left">
            <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Admin Email</label>
            <input 
              type="email" 
              placeholder="admin@trannum.com" 
              className="w-full border-2 border-warm rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2 text-left">
            <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Secure Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              className="w-full border-2 border-warm rounded-2xl px-5 py-4 focus:border-royal outline-none font-medium transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-royal royal-gradient text-white py-5 rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In to Panel</span>
            )}
          </button>
        </form>
        
        <div className="mt-8 pt-8 border-t border-royal/5">
          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-widest">Help & Support</p>
          <p className="text-[10px] text-text-secondary mt-2">
            Forgot your credentials? Contact the system administrator or check your Supabase Auth dashboard.
          </p>
        </div>
      </div>
      <Link to="/" className="mt-8 text-royal font-bold text-sm hover:text-gold transition-colors">← Back to Storefront</Link>
    </div>
  );
};

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin } = useApp();
  return isAdmin ? <>{children}</> : <Navigate to="/admin-login" />;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-col min-h-screen bg-warm">
    <Navbar />
    <main className="flex-grow">{children}</main>
    <footer className="bg-royal-dark text-white py-16 px-4">
      <div className="max-w-7xl mx-auto flex flex-col items-center text-center space-y-6">
        <div className="space-y-3">
          <h2 className="text-3xl font-heading font-bold gold-text tracking-widest">TRANNUM</h2>
          <p className="text-warm/40 text-sm max-w-sm mx-auto">The definitive source for premium Punjabi fashion since 2024.</p>
        </div>
        
        <div className="pt-10 w-full border-t border-white/5">
          <p className="text-xs text-warm/20 tracking-widest uppercase font-bold">
            &copy; 2024 TRANNUM Boutique. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  </div>
);

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/shop" element={<Layout><Shop /></Layout>} />
          <Route path="/product/:id" element={<Layout><ProductDetails /></Layout>} />
          <Route path="/cart" element={<Layout><Cart /></Layout>} />
          <Route path="/checkout" element={<Layout><Checkout /></Layout>} />
          <Route path="/track" element={<Layout><TrackOrder /></Layout>} />
          <Route path="/settings" element={<Layout><Settings /></Layout>} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route 
            path="/admin/*" 
            element={
              <PrivateRoute>
                <div className="min-h-screen flex bg-gray-50">
                  <aside className="w-64 bg-royal royal-gradient text-white hidden md:block shrink-0">
                    <div className="p-8 border-b border-white/10">
                      <h2 className="text-2xl font-bold gold-text tracking-tighter">TRANNUM</h2>
                      <p className="text-[10px] uppercase tracking-widest text-warm/40 font-bold mt-1">Admin OS</p>
                    </div>
                    <nav className="p-6 space-y-4">
                      <Link to="/admin" className="flex items-center space-x-3 p-3 hover:bg-white/10 rounded-2xl transition-all">
                        <ICONS.Dashboard size={20} />
                        <span className="font-bold">Dashboard</span>
                      </Link>
                      <Link to="/admin/hero" className="flex items-center space-x-3 p-3 hover:bg-white/10 rounded-2xl transition-all">
                        <ICONS.Home size={20} />
                        <span className="font-bold">Branding</span>
                      </Link>
                      <Link to="/admin/products" className="flex items-center space-x-3 p-3 hover:bg-white/10 rounded-2xl transition-all">
                        <ICONS.Cart size={20} />
                        <span className="font-bold">Inventory</span>
                      </Link>
                      <Link to="/admin/orders" className="flex items-center space-x-3 p-3 hover:bg-white/10 rounded-2xl transition-all">
                        <ICONS.Orders size={20} />
                        <span className="font-bold">Orders</span>
                      </Link>
                      <Link to="/admin/chat" className="flex items-center space-x-3 p-3 hover:bg-white/10 rounded-2xl transition-all">
                        <ICONS.Chat size={20} />
                        <span className="font-bold">Concierge</span>
                      </Link>
                      
                      <div className="pt-10">
                        <Link to="/" className="flex items-center space-x-3 p-3 text-gold/60 hover:text-gold transition-colors">
                          <ICONS.Home size={20} />
                          <span className="font-bold">Live Site</span>
                        </Link>
                        <button 
                          onClick={async () => {
                            await supabase.auth.signOut();
                            window.location.reload();
                          }}
                          className="flex items-center space-x-3 p-3 text-red-400 hover:text-red-500 transition-colors w-full"
                        >
                          <ICONS.Logout size={20} />
                          <span className="font-bold">Sign Out</span>
                        </button>
                      </div>
                    </nav>
                  </aside>
                  <main className="flex-1 overflow-y-auto bg-[#F8F9FA]">
                    <Routes>
                      <Route index element={<AdminDashboard />} />
                      <Route path="hero" element={<AdminHeroSettings />} />
                      <Route path="products" element={<AdminProducts />} />
                      <Route path="orders" element={<AdminOrders />} />
                      <Route path="chat" element={<AdminChat />} />
                    </Routes>
                  </main>
                </div>
              </PrivateRoute>
            } 
          />
        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;

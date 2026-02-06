
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ICONS } from '../constants';
import { useApp } from '../context/AppContext';

const Navbar: React.FC = () => {
  const { language, setLanguage, cart, isAdmin } = useApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const t = {
    shop: language === 'en' ? 'Shop' : 'শপ',
    track: language === 'en' ? 'Track' : 'ট্র্যাক',
    settings: language === 'en' ? 'Settings' : 'সেটিংস',
  };

  const navLinks = [
    { to: '/shop', label: t.shop },
    { to: '/track', label: t.track },
    { to: '/settings', label: t.settings },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-royal royal-gradient text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <p className="loader-logo"><span>TRANNUM</span></p>
          </Link>

          {/* Desktop Links - Tightened */}
          <div className="hidden md:flex items-center space-x-5">
            {navLinks.map(link => (
              <Link 
                key={link.to} 
                to={link.to} 
                className={`text-[10px] font-bold uppercase tracking-wider hover:text-gold transition-colors ${location.pathname === link.to ? 'text-gold' : ''}`}
              >
                {link.label}
              </Link>
            ))}
            <button 
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              className="text-[8px] font-bold border border-gold/40 px-1.5 py-0.5 rounded text-gold hover:bg-gold hover:text-royal transition-all uppercase"
            >
              {language === 'en' ? 'BN' : 'EN'}
            </button>
            <Link to="/cart" className="relative p-1 hover:text-gold transition-colors">
              <ICONS.Cart size={16} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold text-white text-[7px] font-bold h-3.5 w-3.5 rounded-full flex items-center justify-center border border-royal">
                  {cartCount}
                </span>
              )}
            </Link>
            
            {isAdmin ? (
              <Link to="/admin" className="p-1 hover:text-gold transition-colors">
                <ICONS.Dashboard size={16} />
              </Link>
            ) : (
              <Link to="/admin-login" className="p-1 hover:text-gold transition-colors">
                <ICONS.User size={16} />
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <Link to="/cart" className="relative p-1">
              <ICONS.Cart size={16} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold text-white text-[7px] font-bold h-3.5 w-3.5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1"
            >
              {isMenuOpen ? <ICONS.X size={18} /> : <ICONS.Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu - Shrunken */}
      {isMenuOpen && (
        <div className="md:hidden bg-royal-dark border-t border-royal-light p-2 space-y-2">
          {navLinks.map(link => (
            <Link 
              key={link.to} 
              to={link.to} 
              className="block text-[10px] font-bold uppercase tracking-widest text-white/80 px-2 py-1"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <button 
            onClick={() => {
              setLanguage(language === 'en' ? 'bn' : 'en');
              setIsMenuOpen(false);
            }}
            className="w-full text-left text-[10px] font-bold text-gold uppercase tracking-widest px-2 py-1"
          >
            {language === 'en' ? 'Language: BN' : 'Language: EN'}
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

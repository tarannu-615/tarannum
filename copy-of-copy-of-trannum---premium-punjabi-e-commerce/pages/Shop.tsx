
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CATEGORIES, ICONS } from '../constants';
import { supabase } from '../lib/supabase';
import { Product } from '../types';

const Shop: React.FC = () => {
  const { language, addToCart } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true);
        
        if (error) throw error;
        setProducts(data || []);
      } catch (err: any) {
        console.warn("Using fallback data for shop.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products
    .filter(p => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const matchesSearch = searchQuery === '' || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.name_bn.includes(searchQuery);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return (a.discount_price || a.price) - (b.discount_price || b.price);
      if (sortBy === 'price-high') return (b.discount_price || b.price) - (a.discount_price || a.price);
      return 0;
    });

  const t = {
    searchPlaceholder: language === 'en' ? 'Search items...' : 'খুঁজুন...',
    noResults: language === 'en' ? 'No items found.' : 'পাওয়া যায়নি।',
  };

  return (
    <div className="min-h-screen bg-warm/10">
      {/* Minimal Sticky Search Header - Removed all titles */}
      <div className="bg-white border-b border-royal/5 sticky top-12 z-40 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 py-2 space-y-2">
          
          <div className="flex items-center gap-2">
            {/* Minimal Search Bar */}
            <div className="relative flex-1 group">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-royal/20">
                <ICONS.Search size={14} />
              </div>
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full bg-warm/30 border border-warm/30 rounded-lg pl-9 pr-3 py-1.5 text-[11px] font-bold text-royal outline-none focus:bg-white focus:border-royal/30 focus:ring-2 focus:ring-royal/5 transition-all"
              />
            </div>

            {/* Compact Sorting */}
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-warm rounded-lg px-2 py-1.5 text-[9px] font-bold text-royal outline-none cursor-pointer"
            >
              <option value="newest">Latest</option>
              <option value="price-low">৳ Low</option>
              <option value="price-high">৳ High</option>
            </select>
          </div>

          {/* Categories Pill Horizontal Scroll - Shortened Text */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 no-scrollbar border-t border-royal/5 pt-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1 rounded-md border text-[9px] font-bold uppercase tracking-tight whitespace-nowrap transition-all ${
                  activeCategory === cat.id 
                    ? 'bg-royal border-royal text-white shadow-sm' 
                    : 'bg-white border-warm text-royal hover:bg-warm/50'
                }`}
              >
                {cat.id === 'all' ? (language === 'en' ? 'All' : 'সব') : (language === 'en' ? cat.en : cat.bn)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 py-4">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-3">
             {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden border border-royal/5 animate-pulse">
                <div className="h-40 md:h-56 bg-warm/20"></div>
                <div className="p-2 space-y-2">
                  <div className="h-2 w-1/4 bg-warm/20 rounded"></div>
                  <div className="h-3 w-3/4 bg-warm/20 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 opacity-30 text-[9px] uppercase font-bold tracking-[0.2em]">
                {t.noResults}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-3">
                {filteredProducts.map(product => (
                  <div key={product.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-royal/5 flex flex-col group animate-scale-up">
                    <Link to={`/product/${product.id}`} className="block relative h-40 md:h-56 overflow-hidden bg-warm/5">
                      <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      {product.discount_price && (
                        <div className="absolute top-1.5 right-1.5 bg-gold text-white text-[6px] font-bold px-1.5 py-0.5 rounded-md shadow-sm uppercase">Sale</div>
                      )}
                    </Link>
                    <div className="p-2 flex flex-col flex-1">
                      <div className="flex-1">
                        <p className="text-[6px] font-bold text-teal uppercase tracking-widest mb-0.5 opacity-40">{product.category}</p>
                        <h3 className="font-bold text-royal text-[10px] line-clamp-1 group-hover:text-gold transition-colors">
                          {language === 'en' ? product.name : product.name_bn}
                        </h3>
                      </div>
                      <div className="flex justify-between items-end mt-2 pt-2 border-t border-royal/5">
                        <div className="flex flex-col">
                          <span className="text-[11px] font-bold text-royal">৳{product.discount_price || product.price}</span>
                        </div>
                        <button 
                          disabled={product.stock === 0}
                          onClick={() => addToCart(product)}
                          className={`p-1.5 rounded-md transition-all active:scale-95
                            ${product.stock === 0 ? 'bg-warm/50 text-royal/10 cursor-not-allowed' : 'bg-royal text-white hover:bg-gold shadow-sm'}`}
                        >
                          <ICONS.Plus size={10} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Shop;

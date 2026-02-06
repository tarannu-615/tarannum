
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ICONS } from '../constants';
import { supabase } from '../lib/supabase';
import { Product } from '../types';

const Home: React.FC = () => {
  const { language } = useApp();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [hero, setHero] = useState({
    title: 'Refined Elegance',
    title_bn: 'মার্জিত কালেকশন',
    subtitle: 'Artisanal Punjabis.',
    subtitle_bn: 'সেরা প্রিমিয়াম ডিজাইন।',
    image_url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=1920&h=1080',
    cta: 'Shop Now',
    cta_bn: 'শপ করুন'
  });
  const [infoCards, setInfoCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        const { data: heroData } = await supabase
          .from('site_settings')
          .select('*')
          .eq('key', 'hero_banner')
          .single();
        
        if (heroData && heroData.value) {
          setHero(heroData.value);
        }

        const { data: cardsData } = await supabase
          .from('site_settings')
          .select('*')
          .eq('key', 'info_cards')
          .single();
        
        if (cardsData && cardsData.value) {
          setInfoCards(cardsData.value);
        } else {
          // Default fallback cards
          setInfoCards([
            { text: "SHOP NOW", sub: "Explore collection", bg: "linear-gradient(to right, #5A4172, #755B8F)", link: "/shop" },
            { text: "TRACK ORDER", sub: "Check status", bg: "linear-gradient(to right, #9B5757, #B27373)", link: "/track" },
            { text: "PREMIUM FABRICS", sub: "Hand-loomed cotton", bg: "linear-gradient(to right, #428C88, #56A5A1)", link: "" },
            { text: "HERITAGE PRIDE", sub: "Since 2024", bg: "linear-gradient(to right, #3F2C50, #5A4172)", link: "" },
            { text: "GLOBAL REACH", sub: "Shipping worldwide", bg: "linear-gradient(to right, #56A5A1, #336C69)", link: "" },
          ]);
        }

        const { data: productsData, error: pError } = await supabase
          .from('products')
          .select('*')
          .eq('show_on_home', true)
          .eq('is_active', true)
          .limit(10);
        
        if (!pError) setFeaturedProducts(productsData || []);
      } catch (err) {
        console.warn("Using fallback defaults.");
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const t = {
    featured: language === 'en' ? 'New Drops' : 'নতুন কালেকশন',
    viewAll: language === 'en' ? 'View All' : 'সবগুলো',
    empty: language === 'en' ? 'New collection coming soon...' : 'নতুন কালেকশন শীঘ্রই আসছে...',
  };

  const isExternalLink = (url: string) => url.startsWith('http') || url.startsWith('www');

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[45vh] md:h-[60vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={hero.image_url} alt="Hero" className="w-full h-full object-cover brightness-[0.4]" />
          <div className="absolute inset-0 bg-gradient-to-r from-royal/60 via-royal/20 to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-white w-full animate-fade-in">
          <div className="max-w-xl">
            <h1 className="text-3xl md:text-6xl font-bold font-heading leading-tight mb-2">
              {language === 'en' ? hero.title : hero.title_bn}
            </h1>
            <p className="text-sm md:text-xl text-warm/80 font-medium mb-8">
              {language === 'en' ? hero.subtitle : hero.subtitle_bn}
            </p>
            <Link to="/shop" className="bg-gold hover:bg-gold-dark text-white font-bold px-8 py-3 rounded-xl transition-all text-xs md:text-sm uppercase tracking-widest shadow-2xl inline-flex items-center space-x-3 hover:scale-105">
              <span>{language === 'en' ? hero.cta : hero.cta_bn}</span>
              <ICONS.ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Resized Ashwin Slider */}
      <section className="py-6 overflow-hidden">
        {infoCards.length > 0 && (
          <div 
            className="slider-ashwin" 
            style={{ 
              "--width": "160px", 
              "--height": "80px", 
              "--quantity": infoCards.length 
            } as React.CSSProperties}
          >
            <div className="list">
              {infoCards.map((card, i) => {
                const cardContent = (
                  <div className="card-ashwin" style={{ background: card.bg }}>
                    {card.image_url ? (
                      <img src={card.image_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="content-overlay">
                        <p>{language === 'en' ? card.text : (card.text_bn || card.text)}</p>
                        <p className="sub">{language === 'en' ? card.sub : (card.sub_bn || card.sub)}</p>
                      </div>
                    )}
                  </div>
                );

                return (
                  <div 
                    key={i} 
                    className="item" 
                    style={{ "--position": i + 1 } as React.CSSProperties}
                  >
                    {card.link ? (
                      isExternalLink(card.link) ? (
                        <a href={card.link} target="_blank" rel="noopener noreferrer" className="block h-full cursor-pointer">
                          {cardContent}
                        </a>
                      ) : (
                        <Link to={card.link} className="block h-full cursor-pointer">
                          {cardContent}
                        </Link>
                      )
                    ) : (
                      cardContent
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Featured Header */}
      <section className="pt-10 pb-4 max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center border-b border-royal/5 pb-4">
          <h2 className="text-sm md:text-lg font-heading font-bold text-royal uppercase tracking-[0.3em]">{t.featured}</h2>
          <Link to="/shop" className="text-royal font-bold text-[10px] md:text-xs flex items-center space-x-2 hover:text-gold transition-colors group">
            <span className="group-hover:mr-1 transition-all">{t.viewAll}</span>
            <ICONS.ChevronRight size={12} />
          </Link>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12 max-w-7xl mx-auto px-4">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl h-64 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {featuredProducts.map(product => (
              <div key={product.id} className="group bg-white rounded-[1.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-royal/5 flex flex-col hover:-translate-y-2">
                <Link to={`/product/${product.id}`} className="block relative h-64 overflow-hidden">
                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-[7px] text-teal font-bold mb-1 uppercase tracking-widest opacity-60">{product.category}</p>
                  <h3 className="text-xs font-bold text-royal mb-2 line-clamp-1">{language === 'en' ? product.name : product.name_bn}</h3>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs font-bold text-royal">৳{product.discount_price || product.price}</span>
                    <button className="bg-teal/5 text-teal p-1.5 rounded-lg hover:bg-teal hover:text-white transition-all">
                      <ICONS.Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;

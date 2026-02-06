
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { DUMMY_PRODUCTS, ICONS } from '../constants';
import { supabase } from '../lib/supabase';
import { Product, ProductVariant } from '../types';

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language, addToCart } = useApp();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (data) {
          setProduct(data);
          if (data.variants && data.variants.length > 0) {
            setSelectedVariant(data.variants[0]);
            setActiveImage(data.variants[0].images[0] || data.image_url);
          } else {
            setActiveImage(data.image_url);
          }
        } else {
          const dummy = DUMMY_PRODUCTS.find(p => p.id === id);
          if (dummy) {
            setProduct(dummy);
            setSelectedVariant(dummy.variants[0]);
            setActiveImage(dummy.variants[0].images[0]);
          }
        }
      } catch (err) {
        console.error("Error fetching product:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // When variant changes, reset size selection to force user to pick again for the new color
  useEffect(() => {
    if (selectedVariant) {
      setActiveImage(selectedVariant.images[0]);
      setSelectedSize(null);
    }
  }, [selectedVariant]);

  const isSelectionComplete = selectedSize !== null && selectedVariant !== null;

  const handleAddToCart = () => {
    if (!product) return;
    if (!isSelectionComplete) {
      alert(language === 'en' ? 'Please select a size and color first.' : 'দয়া করে প্রথমে সাইজ এবং রং নির্বাচন করুন।');
      return;
    }
    // We pass the selection to the cart (Note: You might want to update your CartItem type to include selection)
    addToCart(product); 
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!isSelectionComplete) {
      alert(language === 'en' ? 'Please select a size and color first.' : 'দয়া করে প্রথমে সাইজ এবং রং নির্বাচন করুন।');
      return;
    }
    addToCart(product);
    navigate('/checkout');
  };

  if (loading) return <div className="p-20 text-center animate-pulse">Loading...</div>;
  if (!product) return <div className="p-20 text-center">Product Not Found</div>;

  const t = {
    addToCart: language === 'en' ? 'Add to Cart' : 'ব্যাগে যোগ করুন',
    buyNow: language === 'en' ? 'Buy Now' : 'এখনি কিনুন',
    description: language === 'en' ? 'Description' : 'বিবরণ',
    selectSize: language === 'en' ? 'Select Size' : 'সাইজ নির্বাচন করুন',
    selectColor: language === 'en' ? 'Select Color' : 'রং নির্বাচন করুন',
    mustSelect: language === 'en' ? 'Please pick a size to unlock' : 'সাইজ নির্বাচন করুন',
    outOfStock: language === 'en' ? 'Out of Stock' : 'স্টক শেষ',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-white">
            <img src={activeImage || product.image_url} className="w-full h-full object-cover transition-all duration-500" alt="" />
          </div>
          {selectedVariant && selectedVariant.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
              {selectedVariant.images.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${activeImage === img ? 'border-gold scale-105 shadow-md' : 'border-transparent opacity-60'}`}
                >
                  <img src={img} className="w-full h-full object-cover" alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col py-2">
          <nav className="flex text-[9px] text-text-secondary mb-4 uppercase font-bold tracking-widest">
            <Link to="/shop">Shop</Link>
            <ICONS.ChevronRight size={10} className="mx-1" />
            <span className="text-royal">{product.category}</span>
          </nav>

          <h1 className="text-2xl md:text-3xl font-heading font-bold text-royal mb-2">{language === 'en' ? product.name : product.name_bn}</h1>

          <div className="flex items-center space-x-4 mb-6">
            <span className="text-2xl font-bold text-royal">৳{product.discount_price || product.price}</span>
            {product.discount_price && <span className="text-sm text-text-secondary line-through">৳{product.price}</span>}
            {product.stock <= 5 && product.stock > 0 && (
              <span className="bg-red-50 text-red-500 text-[9px] font-bold px-2 py-1 rounded-lg animate-pulse uppercase">
                Only {product.stock} Left
              </span>
            )}
          </div>

          <div className="space-y-8 mb-8">
            {/* Color Selection */}
            {product.variants && product.variants.length > 0 && (
              <div>
                <h3 className="text-[10px] font-bold text-teal uppercase tracking-widest mb-3">{t.selectColor}</h3>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((v, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-2 rounded-xl text-[11px] font-bold border-2 transition-all ${selectedVariant?.color === v.color ? 'border-royal bg-royal text-white shadow-lg' : 'border-warm bg-white text-royal hover:border-royal/30'}`}
                    >
                      {v.color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            <div>
              <h3 className="text-[10px] font-bold text-teal uppercase tracking-widest mb-3">{t.selectSize}</h3>
              <div className="flex flex-wrap gap-2">
                {(selectedVariant?.sizes || ['S', 'M', 'L', 'XL']).map((size: string) => (
                  <button 
                    key={size} 
                    onClick={() => setSelectedSize(size)} 
                    className={`w-12 h-12 rounded-xl font-bold border-2 flex items-center justify-center text-sm transition-all ${selectedSize === size ? 'bg-gold border-gold text-white shadow-xl scale-110' : 'bg-white border-warm text-royal hover:border-gold/30'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-8 p-6 bg-white rounded-3xl border border-royal/5 shadow-sm">
            <h3 className="text-[10px] font-bold text-royal mb-3 uppercase tracking-widest border-b border-royal/5 pb-2">{t.description}</h3>
            <p className="text-xs text-text-secondary leading-relaxed">{language === 'en' ? product.description : product.description_bn}</p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-4 mt-auto">
            {/* Uiverse Buy Now Button */}
            <div 
              data-tooltip={isSelectionComplete ? `Price: ৳${product.discount_price || product.price}` : t.mustSelect} 
              className={`u-buy-btn transition-all duration-300 ${(!isSelectionComplete || product.stock === 0) ? 'opacity-40 cursor-not-allowed grayscale-[0.5]' : 'hover:scale-[1.02] shadow-2xl active:scale-95'}`}
              onClick={() => isSelectionComplete && product.stock > 0 && handleBuyNow()}
            >
              <div className="button-wrapper">
                <div className="text">{product.stock === 0 ? t.outOfStock : t.buyNow}</div>
                <span className="icon">
                  <svg viewBox="0 0 16 16" fill="currentColor" height="24" width="24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 2.5A.5.5 0 0 1 .5 2H2a.5.5 0 0 1 .485.379L2.89 4H14.5a.5.5 0 0 1 .485.621l-1.5 6A.5.5 0 0 1 13 11H4a.5.5 0 0 1-.485-.379L1.61 3H.5a.5.5 0 0 1-.5-.5zM3.14 5l1.25 5h8.22l1.25-5H3.14zM5 13a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2 1a2 2 0 1 1 4 0 2 2 0 0 1-4 0zm9-1a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2 1a2 2 0 1 1 4 0 2 2 0 0 1-4 0z"></path>
                  </svg>
                </span>
              </div>
            </div>

            <button 
              disabled={!isSelectionComplete || product.stock === 0}
              onClick={handleAddToCart}
              className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center space-x-3 transition-all ${
                !isSelectionComplete || product.stock === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-teal text-white shadow-xl hover:bg-teal-dark hover:scale-[1.01] active:scale-95'
              }`}
            >
              <ICONS.Cart size={20} />
              <span>{t.addToCart}</span>
            </button>

            {!isSelectionComplete && product.stock > 0 && (
              <p className="text-[10px] text-center text-gold font-bold uppercase tracking-widest mt-2 animate-bounce">
                ↑ {language === 'en' ? 'Select options to unlock' : 'অপশনগুলো সিলেক্ট করুন'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;


import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CATEGORIES, ICONS } from '../constants';
import { Product, ProductVariant } from '../types';

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Product>>({
    variants: [],
    show_on_home: false,
    is_new_arrival: false,
    is_active: true,
    low_stock_threshold: 5,
    category: 'signature'
  });

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (data) setProducts(data);
  };

  const handleOpenModal = (product?: Product) => {
    setFormData(product || { 
      variants: [{ color: 'Standard', sizes: ['M', 'L', 'XL'], images: [] }], 
      show_on_home: false, 
      is_new_arrival: false, 
      is_active: true, 
      low_stock_threshold: 5, 
      category: 'signature',
      stock: 0
    });
    setStep(1);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Ensure there's at least one image if variants exist
      const firstImage = formData.variants?.[0]?.images?.[0] || formData.image_url || 'https://via.placeholder.com/600x800';
      const productPayload = { ...formData, image_url: firstImage };
      
      if (formData.id) { 
        await supabase.from('products').update(productPayload).eq('id', formData.id); 
      } else { 
        await supabase.from('products').insert([productPayload]); 
      }
      await fetchProducts();
      setIsModalOpen(false);
    } catch (err: any) { 
      alert(err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  const addVariant = () => {
    setFormData({ ...formData, variants: [...(formData.variants || []), { color: '', sizes: ['M', 'L', 'XL'], images: [] }] });
  };

  const removeVariant = (index: number) => {
    const newVariants = [...(formData.variants || [])];
    newVariants.splice(index, 1);
    setFormData({ ...formData, variants: newVariants });
  };

  return (
    <div className="p-8 bg-[#F8F9FA] min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-heading font-bold text-royal">Boutique Inventory</h1>
          <p className="text-text-secondary text-sm">Curate and manage your premium collection.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-royal royal-gradient text-white px-8 py-4 rounded-2xl font-bold flex items-center space-x-3 shadow-xl">
          <ICONS.Plus size={20} />
          <span>Craft New Item</span>
        </button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-royal/5 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-warm/10 border-b border-royal/5">
            <tr>
              <th className="px-8 py-5 text-[10px] font-bold text-teal uppercase tracking-widest">Product</th>
              <th className="px-8 py-5 text-[10px] font-bold text-teal uppercase tracking-widest">In Stock</th>
              <th className="px-8 py-5 text-[10px] font-bold text-teal uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-royal/5">
            {products.map(product => (
              <tr key={product.id} className="hover:bg-warm/5 transition-colors group">
                <td className="px-8 py-5">
                  <div className="flex items-center space-x-4">
                    <img src={product.image_url} className="w-14 h-14 rounded-xl object-cover" />
                    <div><p className="font-bold text-royal text-sm">{product.name}</p><p className="text-[9px] text-teal font-bold uppercase">{product.category}</p></div>
                  </div>
                </td>
                <td className="px-8 py-5 font-bold text-royal">{product.stock} units</td>
                <td className="px-8 py-5 text-right">
                  <div className="flex justify-end items-center space-x-4">
                    <button onClick={() => handleOpenModal(product)} className="text-royal hover:text-gold transition-colors font-bold text-xs">Edit</button>
                    <div className="shred-wrapper">
                      <button 
                        onClick={async () => { if(confirm('Permanently Shred this Item?')) { await supabase.from('products').delete().eq('id', product.id); fetchProducts(); } }}
                        className="btn-shred"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="btn-svg"><path d="M16.5 4.478v.227a48.816 48.816 0 0 1 3.878.512.75.75 0 1 1-.256 1.478l-.209-.035-1.005 13.07a3 3 0 0 1-2.991 2.77H8.084a3 3 0 0 1-2.991-2.77L4.087 6.66l-.209.035a.75.75 0 0 1-.256-1.478A48.567 48.567 0 0 1 7.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 0 1 3.369 0c1.603.051 2.815 1.387 2.815 2.951Zm-6.136-1.452a51.196 51.196 0 0 1 3.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 0 0-6 0v-.113c0-.794.609-1.428 1.364-1.452Zm-.355 5.945a.75.75 0 1 0-1.5.058l.347 9a.75.75 0 1 0 1.499-.058l-.346-9Zm5.48.058a.75.75 0 1 0-1.498-.058l-.347 9a.75.75 0 0 0 1.5.058l.345-9Z"></path></svg>
                        Shred
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-royal/80 backdrop-blur-md z-[200] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-scale-up border-4 border-white h-[85vh] flex flex-col">
            {/* Modal Header & Progress */}
            <div className="bg-royal royal-gradient p-8 text-white shrink-0">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-heading font-bold">{formData.id ? 'Refine Collection' : 'Craft New Item'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="bg-white/10 p-2 rounded-full hover:bg-white/20"><ICONS.X size={20} /></button>
              </div>
              <div className="flex items-center space-x-4">
                {[1, 2, 3].map(s => (
                  <div key={s} className="flex items-center space-x-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step === s ? 'bg-gold text-white scale-110 shadow-lg' : step > s ? 'bg-teal text-white' : 'bg-white/10 text-white/40'}`}>
                      {step > s ? <ICONS.Check size={14} /> : s}
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${step === s ? 'text-white' : 'text-white/30'}`}>
                      {s === 1 ? 'Foundations' : s === 2 ? 'Imagery' : 'Variations'}
                    </span>
                    {s < 3 && <div className="w-8 h-px bg-white/10"></div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto p-10 bg-warm/5">
              {/* STEP 1: Foundations */}
              {step === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Product Name (EN)</label>
                      <input value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bold text-royal" placeholder="Ex: Midnight Onyx Signature" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Product Name (BN)</label>
                      <input value={formData.name_bn || ''} onChange={e => setFormData({...formData, name_bn: e.target.value})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bangla text-royal" placeholder="নাম বাংলায় লিখুন" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Price (৳)</label>
                      <input type="number" value={formData.price || ''} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bold text-royal" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Discount Price (৳)</label>
                      <input type="number" value={formData.discount_price || ''} onChange={e => setFormData({...formData, discount_price: Number(e.target.value)})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bold text-gold" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Category</label>
                      <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bold text-royal uppercase text-[11px]">
                        {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.en}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center space-x-3 p-4 bg-white rounded-2xl border-2 border-warm">
                      <input type="checkbox" checked={formData.show_on_home} onChange={e => setFormData({...formData, show_on_home: e.target.checked})} className="w-5 h-5 accent-royal" />
                      <label className="text-xs font-bold text-royal uppercase tracking-widest">Show on Home Page</label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-white rounded-2xl border-2 border-warm">
                      <input type="checkbox" checked={formData.is_new_arrival} onChange={e => setFormData({...formData, is_new_arrival: e.target.checked})} className="w-5 h-5 accent-royal" />
                      <label className="text-xs font-bold text-royal uppercase tracking-widest">Mark as New Arrival</label>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Imagery & Details */}
              {step === 2 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Description (EN)</label>
                    <textarea rows={3} value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal text-sm font-medium" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Description (BN)</label>
                    <textarea rows={3} value={formData.description_bn || ''} onChange={e => setFormData({...formData, description_bn: e.target.value})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bangla text-sm" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Total Stock</label>
                      <input type="number" value={formData.stock || 0} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bold text-royal" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Low Stock Alert Level</label>
                      <input type="number" value={formData.low_stock_threshold || 5} onChange={e => setFormData({...formData, low_stock_threshold: Number(e.target.value)})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-bold text-royal" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-teal uppercase tracking-widest ml-1">Fallback Image URL</label>
                    <input value={formData.image_url || ''} onChange={e => setFormData({...formData, image_url: e.target.value})} className="w-full border-2 border-warm bg-white p-4 rounded-2xl outline-none focus:border-royal font-mono text-xs" placeholder="Used if variant image is missing" />
                  </div>
                </div>
              )}

              {/* STEP 3: Variations */}
              {step === 3 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="flex justify-between items-center border-b border-royal/5 pb-4">
                    <h3 className="text-sm font-bold text-royal uppercase tracking-widest">Color & Size Variants</h3>
                    <button onClick={addVariant} className="text-teal font-bold text-[10px] uppercase tracking-widest flex items-center bg-teal/5 px-4 py-2 rounded-xl hover:bg-teal hover:text-white transition-all">
                      <ICONS.Plus size={14} className="mr-2" /> Add Color Option
                    </button>
                  </div>
                  
                  <div className="space-y-8">
                    {formData.variants?.map((v, vIdx) => (
                      <div key={vIdx} className="bg-white p-6 rounded-[2rem] border-2 border-warm shadow-sm space-y-4 relative">
                        <button onClick={() => removeVariant(vIdx)} className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-lg hover:scale-110 transition-all">
                          <ICONS.X size={16} />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-teal uppercase ml-1">Color Name</label>
                            <input value={v.color} onChange={e => {
                              const newV = [...(formData.variants || [])];
                              newV[vIdx].color = e.target.value;
                              setFormData({...formData, variants: newV});
                            }} className="w-full border border-warm p-3 rounded-xl text-sm font-bold text-royal" placeholder="Ex: Midnight Black" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-teal uppercase ml-1">Available Sizes (Comma separated)</label>
                            <input value={v.sizes.join(', ')} onChange={e => {
                              const newV = [...(formData.variants || [])];
                              newV[vIdx].sizes = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                              setFormData({...formData, variants: newV});
                            }} className="w-full border border-warm p-3 rounded-xl text-sm font-bold text-royal" placeholder="S, M, L, XL" />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-teal uppercase ml-1">Images (One URL per line)</label>
                          <textarea rows={3} value={v.images.join('\n')} onChange={e => {
                            const newV = [...(formData.variants || [])];
                            newV[vIdx].images = e.target.value.split('\n').map(u => u.trim()).filter(u => u);
                            setFormData({...formData, variants: newV});
                          }} className="w-full border border-warm p-3 rounded-xl text-[10px] font-mono" placeholder="https://..." />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Controls */}
            <div className="p-8 bg-white border-t border-royal/5 flex justify-between shrink-0">
              <button disabled={step === 1} onClick={() => setStep(step - 1)} className="px-8 py-3 rounded-xl font-bold text-royal hover:bg-warm/10 transition-all disabled:opacity-0">Back</button>
              {step < 3 ? (
                <button onClick={() => setStep(step + 1)} className="bg-royal royal-gradient text-white px-10 py-3 rounded-xl font-bold shadow-xl hover:scale-105 transition-all">Next Step</button>
              ) : (
                <button disabled={loading} onClick={handleSave} className="bg-gold text-white px-12 py-3 rounded-xl font-bold shadow-xl hover:scale-105 transition-all flex items-center space-x-2">
                  {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <ICONS.Check size={18} />}
                  <span>{formData.id ? 'Save Updates' : 'Launch Item'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;


import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { ICONS } from '../constants';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';

const AdminHeroSettings: React.FC = () => {
  const { language } = useApp();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [activeTab, setActiveTab] = useState<'hero' | 'cards'>('hero');
  const [error, setError] = useState<string | null>(null);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentUploadIdx, setCurrentUploadIdx] = useState<number | null>(null);
  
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

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setFetching(true);
    setError(null);
    try {
      const { data: heroData } = await supabase
        .from('site_settings')
        .select('*')
        .eq('key', 'hero_banner')
        .single();
      if (heroData?.value) setHero(heroData.value);

      const { data: cardsData } = await supabase
        .from('site_settings')
        .select('*')
        .eq('key', 'info_cards')
        .single();
      if (cardsData?.value) setInfoCards(cardsData.value);
      else {
        setInfoCards([
          { text: "SHOP NOW", sub: "Explore collection", bg: "linear-gradient(to right, #5A4172, #755B8F)", image_url: "", link: "/shop" },
          { text: "TRACK ORDER", sub: "Check status", bg: "linear-gradient(to right, #9B5757, #B27373)", image_url: "", link: "/track" }
        ]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setFetching(false);
    }
  };

  const handleSaveHero = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ key: 'hero_banner', value: hero }, { onConflict: 'key' });
      if (error) throw error;
      alert("Hero banner updated!");
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCards = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ key: 'info_cards', value: infoCards }, { onConflict: 'key' });
      if (error) throw error;
      alert("Info cards updated!");
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || currentUploadIdx === null) return;

    setUploadingIdx(currentUploadIdx);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `branding/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('site-assets')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('site-assets')
        .getPublicUrl(filePath);

      const newCards = [...infoCards];
      newCards[currentUploadIdx].image_url = publicUrl;
      setInfoCards(newCards);
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploadingIdx(null);
      setCurrentUploadIdx(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerUpload = (idx: number) => {
    setCurrentUploadIdx(idx);
    fileInputRef.current?.click();
  };

  const addCard = () => {
    setInfoCards([...infoCards, { text: "NEW FEATURE", text_bn: "নতুন কিছু", sub: "Details here", bg: "linear-gradient(to right, #428C88, #56A5A1)", image_url: "", link: "" }]);
  };

  const removeCard = (idx: number) => {
    const newCards = [...infoCards];
    newCards.splice(idx, 1);
    setInfoCards(newCards);
  };

  const presetLinks = ['', '/shop', '/track', '/cart', '/settings'];

  if (fetching) return <div className="p-20 text-center animate-pulse">Syncing Site Branding...</div>;

  return (
    <div className="p-8 md:p-12 min-h-screen bg-[#F8F9FA]">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*" 
      />
      
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-heading font-bold text-royal">Site Branding</h1>
          <p className="text-text-secondary text-sm font-medium">Customize your store's visual appearance.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-royal/5">
          <button 
            onClick={() => setActiveTab('hero')} 
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'hero' ? 'bg-royal text-white shadow-md' : 'text-royal/40 hover:text-royal'}`}
          >
            Hero Banner
          </button>
          <button 
            onClick={() => setActiveTab('cards')} 
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'cards' ? 'bg-royal text-white shadow-md' : 'text-royal/40 hover:text-royal'}`}
          >
            Info Cards
          </button>
        </div>
      </div>

      {activeTab === 'hero' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-fade-in">
          <div className="space-y-6 bg-white p-10 rounded-[3rem] shadow-sm border border-royal/5">
            <h2 className="text-xs font-bold text-teal uppercase tracking-widest border-b pb-4">Banner Content</h2>
            <div className="grid grid-cols-2 gap-4">
              <input value={hero.title} onChange={e => setHero({...hero, title: e.target.value})} className="border-2 p-4 rounded-xl text-sm font-bold" placeholder="Title (EN)" />
              <input value={hero.title_bn} onChange={e => setHero({...hero, title_bn: e.target.value})} className="border-2 p-4 rounded-xl font-bangla text-sm" placeholder="Title (BN)" />
            </div>
            <textarea value={hero.subtitle} onChange={e => setHero({...hero, subtitle: e.target.value})} className="w-full border-2 p-4 rounded-xl text-sm" placeholder="Subtitle (EN)" />
            <input value={hero.image_url} onChange={e => setHero({...hero, image_url: e.target.value})} className="w-full border-2 p-4 rounded-xl font-mono text-xs" placeholder="Image URL" />
            <button onClick={handleSaveHero} disabled={loading} className="w-full bg-royal royal-gradient text-white py-4 rounded-2xl font-bold shadow-xl">
              Save Hero Banner
            </button>
          </div>
          <div className="bg-royal royal-gradient rounded-[3rem] aspect-video relative overflow-hidden shadow-2xl">
            <img src={hero.image_url} className="absolute inset-0 w-full h-full object-cover brightness-[0.4]" />
            <div className="absolute inset-0 flex flex-col justify-center px-10 text-white">
              <h3 className="text-3xl font-bold mb-2">{hero.title}</h3>
              <p className="text-sm opacity-70 max-w-xs">{hero.subtitle}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-fade-in">
          <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-royal/5">
            <div>
              <h2 className="text-sm font-bold text-royal uppercase tracking-widest">Mini Info Cards</h2>
              <p className="text-[10px] text-text-secondary mt-1">Upload photos or paste URLs. Photos hide headings.</p>
            </div>
            <button onClick={addCard} className="bg-teal text-white px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center">
              <ICONS.Plus size={14} className="mr-2" /> Add Card
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {infoCards.map((card, idx) => {
              const isCustom = !presetLinks.includes(card.link || '');
              return (
                <div key={idx} className="bg-white p-6 rounded-[2rem] border border-royal/5 shadow-sm space-y-4 relative group">
                  <button onClick={() => removeCard(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <ICONS.X size={14} />
                  </button>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-teal uppercase">Heading</label>
                      <input value={card.text} onChange={e => {
                        const newCards = [...infoCards];
                        newCards[idx].text = e.target.value;
                        setInfoCards(newCards);
                      }} className="w-full border p-2 rounded-xl text-xs font-bold text-royal" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-teal uppercase">Navigation Link</label>
                      <select 
                        value={isCustom ? 'custom' : (card.link || '')} 
                        onChange={e => {
                          const newCards = [...infoCards];
                          if (e.target.value === 'custom') {
                            newCards[idx].link = 'https://';
                          } else {
                            newCards[idx].link = e.target.value;
                          }
                          setInfoCards(newCards);
                        }} 
                        className="w-full border p-2 rounded-xl text-xs font-bold text-royal bg-white"
                      >
                        <option value="">None (No Link)</option>
                        <option value="/shop">Shop Page</option>
                        <option value="/track">Track Order</option>
                        <option value="/cart">Cart</option>
                        <option value="/settings">Settings</option>
                        <option value="custom">Other / Custom Link...</option>
                      </select>
                    </div>
                    {isCustom && (
                      <div className="space-y-1 animate-scale-up">
                        <label className="text-[9px] font-bold text-royal uppercase">Custom URL / Path</label>
                        <input 
                          value={card.link || ''} 
                          onChange={e => {
                            const newCards = [...infoCards];
                            newCards[idx].link = e.target.value;
                            setInfoCards(newCards);
                          }} 
                          className="w-full border p-2 rounded-xl text-[10px] font-mono bg-teal/5"
                          placeholder="Ex: https://facebook.com/trannum"
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-teal uppercase">Photo Content</label>
                    <div className="flex gap-2">
                      <input 
                        value={card.image_url || ''} 
                        onChange={e => {
                          const newCards = [...infoCards];
                          newCards[idx].image_url = e.target.value;
                          setInfoCards(newCards);
                        }} 
                        className="flex-1 border p-2 rounded-xl text-[9px] font-mono text-gray-500" 
                        placeholder="Paste URL or upload →" 
                      />
                      <button 
                        onClick={() => triggerUpload(idx)}
                        disabled={uploadingIdx === idx}
                        className="bg-royal royal-gradient text-white p-2 rounded-xl hover:scale-105 transition-all disabled:opacity-50"
                        title="Upload from device"
                      >
                        {uploadingIdx === idx ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        )}
                      </button>
                    </div>
                    {card.image_url && <p className="text-[7px] text-teal-dark font-bold italic">* Photo active: Text will be hidden.</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-teal uppercase">Gradient CSS</label>
                    <input value={card.bg} onChange={e => {
                      const newCards = [...infoCards];
                      newCards[idx].bg = e.target.value;
                      setInfoCards(newCards);
                    }} className="w-full border p-2 rounded-xl text-[9px] font-mono text-gray-400" />
                  </div>
                  
                  <div className="h-16 w-full rounded-xl flex items-center justify-center text-white overflow-hidden relative" style={{ background: card.bg }}>
                     {card.image_url ? (
                       <img src={card.image_url} className="absolute inset-0 w-full h-full object-cover" alt="" />
                     ) : (
                       <div className="relative z-10 text-center">
                         <p className="text-[9px] font-bold uppercase tracking-widest">{card.text}</p>
                         {card.link ? (
                           <p className="text-[7px] opacity-60 truncate max-w-[120px]">Link: {card.link}</p>
                         ) : (
                           <p className="text-[7px] opacity-60">Static Card</p>
                         )}
                       </div>
                     )}
                  </div>
                </div>
              );
            })}
          </div>

          <button 
            onClick={handleSaveCards} 
            disabled={loading}
            className="w-full max-w-xs mx-auto block bg-teal text-white py-4 rounded-2xl font-bold shadow-xl hover:scale-105 transition-all"
          >
            {loading ? "Saving..." : "Save Info Cards"}
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminHeroSettings;

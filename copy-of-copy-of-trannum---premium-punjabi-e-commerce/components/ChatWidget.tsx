
import React, { useState, useEffect, useRef } from 'react';
import { ICONS } from '../constants';
import { useApp } from '../context/AppContext';
import { supabase, subscribeToChat } from '../lib/supabase';
import { ChatMessage } from '../types';

interface ChatWidgetProps {
  orderId?: string;
  forceOpen?: boolean;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ orderId, forceOpen = false }) => {
  const { sessionId, language } = useApp();
  const [isOpen, setIsOpen] = useState(forceOpen);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (forceOpen) setIsOpen(true);
  }, [forceOpen]);

  const t = {
    title: orderId 
      ? (language === 'en' ? `Order #${orderId} Chat` : `অর্ডার #${orderId} চ্যাট`)
      : (language === 'en' ? 'Live Concierge' : 'লাইভ সাপোর্ট'),
    placeholder: language === 'en' ? 'Inquire about our collection...' : 'জিজ্ঞাসা করুন...',
    send: language === 'en' ? 'Send' : 'পাঠান',
  };

  useEffect(() => {
    fetchMessages();
    const subscription = subscribeToChat(sessionId, (payload) => {
      const newMsg = payload.new as ChatMessage;
      // If widget is scoped to an order, only show if order_id matches
      if (orderId && newMsg.order_id !== orderId) return;
      setMessages(prev => [...prev, newMsg]);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [sessionId, orderId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const fetchMessages = async () => {
    // 72 Hour Threshold Logic
    const seventyTwoHoursAgo = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();

    let query = supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .gt('created_at', seventyTwoHoursAgo) // 72-hour logic
      .order('created_at', { ascending: true });
    
    if (orderId) {
      query = query.eq('order_id', orderId);
    }

    const { data, error } = await query;
    if (!error && data) setMessages(data);
  };

  const handleSend = async () => {
    if (!message.trim()) return;

    const newMessage = {
      sender_type: 'customer',
      message: message.trim(),
      session_id: sessionId,
      order_id: orderId || null,
      created_at: new Date().toISOString()
    };

    setMessage('');
    const { error } = await supabase.from('chat_messages').insert([newMessage]);
    if (error) alert("Message failed to send.");
  };

  return (
    <div className={`fixed bottom-6 right-6 z-[100] font-sans transition-all duration-300 ${isOpen ? 'translate-y-0' : 'translate-y-2'}`}>
      {isOpen ? (
        <div className="bg-white rounded-[3rem] shadow-[0_30px_70px_rgba(90,65,114,0.3)] w-[340px] sm:w-[400px] flex flex-col overflow-hidden border-4 border-white h-[600px] animate-scale-up">
          <div className="bg-royal royal-gradient p-8 text-white flex justify-between items-center shadow-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gold rounded-2xl flex items-center justify-center shadow-inner border border-white/20">
                <ICONS.Chat size={24} />
              </div>
              <div>
                <span className="font-heading font-bold text-lg tracking-tight leading-tight block">{t.title}</span>
                <p className="text-[9px] text-warm/60 font-bold uppercase tracking-widest flex items-center mt-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                  Stylist Online
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-gold transition-colors p-3 bg-white/10 rounded-2xl">
              <ICONS.X size={20} />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 bg-warm/10 scroll-smooth">
            {messages.length === 0 && (
              <div className="text-center py-20 flex flex-col items-center opacity-30">
                <ICONS.Chat size={64} className="text-royal mb-4" />
                <p className="text-royal text-sm font-bold italic uppercase tracking-widest">TRANNUM CHAT</p>
                <p className="text-[10px] mt-2">Chat history clears every 72 hours</p>
              </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender_type === 'customer' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-6 py-4 rounded-[2rem] text-sm leading-relaxed shadow-sm ${
                  msg.sender_type === 'customer' ? 'bg-royal text-white rounded-br-none' : 'bg-white text-royal border border-royal/5 rounded-bl-none font-medium'
                }`}>
                  {msg.message}
                </div>
              </div>
            ))}
          </div>

          <div className="p-8 bg-white border-t border-royal/5 flex space-x-3">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder={t.placeholder}
              className="flex-1 bg-warm/30 border-2 border-transparent rounded-2xl px-6 py-4 text-sm focus:outline-none focus:bg-white focus:border-royal transition-all text-royal font-medium"
            />
            <button onClick={handleSend} className="bg-teal p-4 rounded-2xl text-white hover:bg-gold transition-all shadow-xl hover:scale-105 active:scale-95">
              <ICONS.ChevronRight size={28} />
            </button>
          </div>
        </div>
      ) : (
        <button onClick={() => setIsOpen(true)} className="bg-royal royal-gradient p-6 rounded-[2.5rem] text-white shadow-2xl hover:scale-110 transition-all flex items-center justify-center border-4 border-gold group">
          <ICONS.Chat size={36} className="group-hover:rotate-12 transition-transform" />
          {orderId && (
            <span className="absolute -top-2 -right-2 bg-gold text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg border border-white">
              Order Chat
            </span>
          )}
        </button>
      )}
    </div>
  );
};

export default ChatWidget;


import React, { useState, useEffect, useRef } from 'react';
import { ICONS } from '../constants';
import { supabase, subscribeToChat } from '../lib/supabase';
import { ChatMessage } from '../types';

const AdminChat: React.FC = () => {
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [sessions, setSessions] = useState<{id: string, orderId: string | null, lastMsg: string, time: string}[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    if (activeSession) {
      fetchMessages(activeSession);
      const channel = subscribeToChat(activeSession, (payload) => {
        setMessages(prev => [...prev, payload.new as ChatMessage]);
      });
      return () => { channel.unsubscribe(); };
    }
  }, [activeSession]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const fetchSessions = async () => {
    const seventyTwoHoursAgo = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
    
    const { data, error } = await supabase
      .from('chat_messages')
      .select('session_id, order_id, created_at, message')
      .gt('created_at', seventyTwoHoursAgo)
      .order('created_at', { ascending: false });

    if (data) {
      const uniqueSessions: string[] = [];
      const formatted = data.reduce((acc: any[], curr) => {
        if (!uniqueSessions.includes(curr.session_id)) {
          uniqueSessions.push(curr.session_id);
          acc.push({
            id: curr.session_id,
            orderId: curr.order_id,
            lastMsg: curr.message,
            time: new Date(curr.created_at).toLocaleTimeString()
          });
        }
        return acc;
      }, []);

      setSessions(formatted);
      if (formatted.length > 0 && !activeSession) setActiveSession(formatted[0].id);
    }
  };

  const fetchMessages = async (sid: string) => {
    const seventyTwoHoursAgo = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sid)
      .gt('created_at', seventyTwoHoursAgo)
      .order('created_at', { ascending: true });
    
    if (data) setMessages(data);
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !activeSession) return;
    
    // Find the current session to get the order_id if any
    const currentSession = sessions.find(s => s.id === activeSession);

    const newMessage = {
      sender_type: 'admin',
      message: replyText.trim(),
      session_id: activeSession,
      order_id: currentSession?.orderId || null,
      created_at: new Date().toISOString()
    };
    setReplyText('');
    await supabase.from('chat_messages').insert([newMessage]);
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r flex flex-col shrink-0">
        <div className="p-8 border-b bg-warm/5">
          <h2 className="text-xl font-bold text-royal flex items-center">
            <ICONS.Chat className="mr-3 text-gold" />
            Concierge Desk
          </h2>
          <p className="text-[9px] font-bold text-teal mt-2 uppercase tracking-widest">Last 72 Hours</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {sessions.length === 0 && <div className="p-10 text-center text-royal/20 italic text-sm">No recent messages.</div>}
          {sessions.map(s => (
            <div 
              key={s.id}
              onClick={() => setActiveSession(s.id)}
              className={`p-6 border-b cursor-pointer transition-all ${activeSession === s.id ? 'bg-royal royal-gradient text-white shadow-xl scale-[1.02] z-10' : 'hover:bg-warm/10'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`font-bold text-sm ${activeSession === s.id ? 'text-white' : 'text-royal'}`}>
                  {s.orderId ? `Order #${s.orderId}` : `Visitor ${s.id.substring(0, 4)}`}
                </span>
                <span className={`text-[10px] ${activeSession === s.id ? 'text-white/60' : 'text-gray-400'}`}>{s.time}</span>
              </div>
              <p className={`text-xs truncate ${activeSession === s.id ? 'text-white/80' : 'text-gray-500 italic'}`}>"{s.lastMsg}"</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col bg-warm/5">
        {activeSession ? (
          <>
            <div className="p-6 bg-white border-b flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-royal royal-gradient rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg border-2 border-white">
                  {activeSession.substring(0, 1).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-royal">
                    {sessions.find(s => s.id === activeSession)?.orderId 
                      ? `Inquiry for Order #${sessions.find(s => s.id === activeSession)?.orderId}` 
                      : `Visitor Session: ${activeSession}`}
                  </h3>
                  <div className="flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    <span className="text-[10px] font-bold text-teal uppercase tracking-widest">Real-time Stream Active</span>
                  </div>
                </div>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 p-8 overflow-y-auto space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender_type === 'admin' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] px-6 py-4 rounded-[2rem] shadow-sm text-sm leading-relaxed ${
                    msg.sender_type === 'admin' ? 'bg-royal text-white rounded-br-none' : 'bg-white text-royal border border-royal/5 rounded-bl-none font-medium'
                  }`}>
                    {msg.message}
                    <span className={`text-[9px] mt-2 block ${msg.sender_type === 'admin' ? 'text-white/40' : 'text-royal/20'}`}>
                      {new Date(msg.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-8 bg-white border-t border-royal/5">
              <div className="flex space-x-4">
                <input 
                  className="flex-1 border-2 border-warm rounded-2xl px-6 py-4 outline-none focus:border-royal bg-warm/5 font-medium text-royal"
                  placeholder="Type a professional reply..."
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleSendReply()}
                />
                <button onClick={handleSendReply} className="bg-teal hover:bg-gold text-white px-10 py-4 rounded-2xl font-bold shadow-xl transition-all hover:scale-105 active:scale-95">
                  Send Message
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-royal/10">
            <ICONS.Chat size={120} />
            <p className="mt-4 font-bold uppercase tracking-[0.3em]">Select a session to begin</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChat;

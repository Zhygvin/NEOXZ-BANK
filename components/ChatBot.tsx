
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { startChatSession } from '../services/geminiService';

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!chatRef.current) {
      chatRef.current = startChatSession("You are the NEOXZ Q TEAM strategist. Advise the user on quantum-grade marketing, sovereign financial maneuvers, and Light Web dominance.");
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const result = await chatRef.current.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'model', text: result.text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "[ERROR] QUANTUM STREAM INTERRUPTED." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 mono">
      {isOpen ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl w-80 md:w-96 flex flex-col h-[500px] overflow-hidden">
          <div className="p-4 bg-cyan-950/40 border-b border-cyan-500/20 flex justify-between items-center text-cyan-400">
            <div className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-ping"></span>
              <span className="font-black text-xs uppercase tracking-widest">Q TEAM COMMS</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-white">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-xl text-[11px] font-medium leading-relaxed ${m.role === 'user' ? 'bg-cyan-900/30 text-cyan-100' : 'bg-zinc-800 text-zinc-300 border border-zinc-700'}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-zinc-800 bg-zinc-950">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Secure signal..."
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-[11px] focus:ring-1 focus:ring-cyan-500 outline-none text-zinc-200"
              />
              <button
                onClick={handleSend}
                disabled={isLoading}
                className="bg-cyan-600 text-white p-2 rounded-lg hover:bg-cyan-500 disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={toggleChat}
          className="bg-cyan-600 text-white p-4 rounded-full shadow-2xl shadow-cyan-900/50 hover:bg-cyan-500 transition-all flex items-center space-x-2 border border-cyan-400/20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          <span className="font-black text-[10px] uppercase tracking-widest">Q TEAM</span>
        </button>
      )}
    </div>
  );
};

export default ChatBot;

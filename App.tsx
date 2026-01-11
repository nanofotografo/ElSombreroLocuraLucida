
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GeminiChatService } from './geminiService';
import { Message } from './types';
import { THEME_COLORS } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: '¡Llegas justo a tiempo para el té! Dime, ¿qué parte de ti se siente en una hora del té eterna hoy?',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isApiKeyReady, setIsApiKeyReady] = useState(false);
  const chatServiceRef = useRef<GeminiChatService | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkKey = async () => {
      // Assuming process.env.API_KEY is available as per instructions
      if (process.env.API_KEY) {
        chatServiceRef.current = new GeminiChatService(process.env.API_KEY);
        setIsApiKeyReady(true);
      }
    };
    checkKey();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || !chatServiceRef.current || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const modelId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: modelId,
        role: 'model',
        text: '',
        timestamp: new Date()
      }]);

      let fullResponse = '';
      const stream = chatServiceRef.current.sendMessageStream(input);
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === modelId ? { ...msg, text: fullResponse } : msg
        ));
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, {
        id: 'error-' + Date.now(),
        role: 'model',
        text: '¡Cielos! Un cuervo ha robado mi respuesta. Intentémoslo de nuevo.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading]);

  if (!isApiKeyReady) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#fdf6e3] text-[#1f2937] p-8 text-center">
        <i className="fa-solid fa-hat-wizard text-6xl mb-6 text-purple-600 animate-bounce"></i>
        <h1 className="serif text-4xl mb-4">Preparando la Mesa del Té...</h1>
        <p className="max-w-md opacity-75 italic">"A veces creo en hasta seis cosas imposibles antes del desayuno."</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#fdf6e3] text-[#1f2937]">
      {/* Header */}
      <header className="glass-panel sticky top-0 z-10 px-6 py-4 flex items-center justify-between border-b border-orange-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-700 rounded-full flex items-center justify-center shadow-lg">
            <i className="fa-solid fa-hat-cowboy text-white text-xl"></i>
          </div>
          <div>
            <h1 className="serif text-2xl font-bold text-purple-900 leading-none">El Sombrerero</h1>
            <span className="text-xs uppercase tracking-widest text-pink-600 font-semibold">Locura Lúcida</span>
          </div>
        </div>
        <div className="hidden md:flex gap-4 text-xs font-semibold text-gray-500">
          <span className="flex items-center gap-1"><i className="fa-solid fa-clock"></i> Hora del Té</span>
          <span className="flex items-center gap-1"><i className="fa-solid fa-feather"></i> Metáfora Activa</span>
        </div>
      </header>

      {/* Chat Area */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-4xl mx-auto w-full custom-scrollbar"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-500`}
          >
            <div 
              className={`max-w-[85%] md:max-w-[70%] p-5 rounded-2xl shadow-sm border ${
                msg.role === 'user' 
                ? 'bg-purple-100 border-purple-200 rounded-br-none' 
                : 'glass-panel border-white/40 rounded-bl-none'
              }`}
            >
              <p className={`serif text-lg leading-relaxed whitespace-pre-wrap ${msg.role === 'model' ? 'text-gray-800 italic' : 'text-gray-900'}`}>
                {msg.text || (isLoading && msg.role === 'model' ? 'Escribiendo en las nubes...' : '')}
              </p>
              <div className="mt-2 text-[10px] opacity-40 uppercase tracking-tighter flex justify-between items-center">
                <span>{msg.role === 'model' ? 'Arquetipo' : 'Invitado'}</span>
                <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        ))}
      </main>

      {/* Input Section */}
      <footer className="p-4 md:p-6 bg-white/50 border-t border-orange-200">
        <div className="max-w-4xl mx-auto relative flex items-center gap-2">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Escribe un secreto o una paradoja..."
              className="w-full bg-white border-2 border-orange-100 rounded-2xl px-5 py-4 pr-12 text-lg focus:outline-none focus:border-purple-400 transition-all resize-none shadow-inner"
              rows={1}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-md ${
              isLoading || !input.trim() 
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
              : 'bg-purple-600 text-white hover:bg-purple-700 hover:scale-105 active:scale-95'
            }`}
          >
            <i className={`fa-solid ${isLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'} text-xl`}></i>
          </button>
        </div>
        <p className="text-center text-[10px] mt-3 text-gray-400 uppercase tracking-widest font-medium">
          "Las mejores personas lo están."
        </p>
      </footer>
    </div>
  );
};

export default App;

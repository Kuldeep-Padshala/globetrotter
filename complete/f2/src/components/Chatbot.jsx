import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi there! I'm your AI Travel Assistant. Where would you like to go today?", sender: 'bot' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg = { id: Date.now(), text: inputMessage, sender: 'user' };
    setMessages([...messages, newMsg]);
    setInputMessage('');

    // Simulate AI response
    setTimeout(() => {
      setMessages(prev => [
        ...prev, 
        { id: Date.now() + 1, text: `I can help you plan a trip to ${newMsg.text.split(' ').slice(-1)[0]}! Just sign up to create a full itinerary.`, sender: 'bot' }
      ]);
    }, 1000);
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-accent text-bg-main shadow-lg shadow-accent/20 flex items-center justify-center hover:shadow-xl transition-all"
      >
        <MessageSquare className="w-6 h-6" />
      </motion.button>

      {/* Chatbot Modal / Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.3, type: "spring", bounce: 0.4 }}
            className="fixed bottom-24 right-6 w-[350px] sm:w-[400px] h-[500px] bg-bg-card border border-border rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden backdrop-blur-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-glass">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-accent/10 text-accent">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-text-primary text-sm">AI Travel Assistant</h3>
                  <p className="text-[10px] text-accent flex items-center gap-1 font-medium"><Sparkles className="w-3 h-3"/> Online</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl text-text-muted hover:text-text-primary hover:bg-glass-hover transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'bot' && (
                    <div className="w-6 h-6 rounded-full bg-glass flex items-center justify-center shrink-0 border border-border">
                      <Bot className="w-3.5 h-3.5 text-text-primary" />
                    </div>
                  )}
                  
                  <div 
                    className={`px-4 py-2.5 rounded-2xl max-w-[80%] text-sm ${
                      msg.sender === 'user' 
                        ? 'bg-accent text-bg-main rounded-br-sm' 
                        : 'bg-glass border border-border text-text-primary rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  
                  {msg.sender === 'user' && (
                    <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5 text-accent" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border bg-glass">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask about your next trip..."
                  className="flex-1 bg-bg-main border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="p-2.5 rounded-xl bg-accent text-bg-main hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, User, CheckCircle2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { io } from 'socket.io-client';

// Initialize socket outside component to prevent recreation
const socket = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000');

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hi there! How can we help you today?", sender: 'seller', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const room = userInfo ? `support_${userInfo._id}` : null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Load chat history and setup socket listeners
  useEffect(() => {
    if (userInfo && room) {
      // Fetch history
      const fetchHistory = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
          const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api/chat/${room}`, config);
          const formattedMessages = data.map(msg => ({
            id: msg._id,
            text: msg.message,
            sender: msg.sender._id === userInfo._id ? 'user' : 'seller',
            time: new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
          }));
          if (formattedMessages.length > 0) {
            setMessages(formattedMessages);
          }
        } catch (error) {
          console.error("Error fetching chat history", error);
        }
      };
      fetchHistory();

      // Setup Socket
      socket.emit('join_room', room);

      const receiveMessageHandler = (newMessage) => {
        setMessages(prev => [...prev, {
          id: newMessage._id,
          text: newMessage.message,
          sender: newMessage.sender._id === userInfo._id ? 'user' : 'seller',
          time: new Date(newMessage.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        }]);
      };

      socket.on('receive_message', receiveMessageHandler);

      return () => {
        socket.off('receive_message', receiveMessageHandler);
      };
    }
  }, [userInfo?.token, room]);

  useEffect(() => {
    const handleVoiceMessage = (e) => {
      const text = e.detail?.text;
      if (text && userInfo && room) {
        const messageData = {
          sender: userInfo._id,
          receiver: null,
          message: text,
          room: room
        };
        socket.emit('send_message', messageData);
      }
    };
    window.addEventListener('voice-send-message', handleVoiceMessage);
    return () => {
      window.removeEventListener('voice-send-message', handleVoiceMessage);
    };
  }, [userInfo?.token, room]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !userInfo) return;

    const messageData = {
      sender: userInfo._id,
      receiver: null, // Null means it's for support/admin
      message: inputValue,
      room: room
    };

    // Emit to socket
    socket.emit('send_message', messageData);
    setInputValue('');
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-[#0F5132] to-[#064E3B] text-white rounded-full flex items-center justify-center shadow-2xl z-40 transition-transform shadow-[#0F5132]/25 ${isOpen ? 'scale-0' : 'scale-100'}`}
        aria-label="Open chat"
      >
        <MessageCircle size={24} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            id="vocomart-chat-window"
            className="fixed bottom-6 right-6 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden border border-[#E2E8F0]"
            style={{ height: '500px', maxHeight: 'calc(100vh - 40px)' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0F5132] to-[#064E3B] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <User size={20} className="text-white" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-[#0F5132] rounded-full" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-white">Customer Support</h3>
                  <p className="text-[10px] text-white/80 flex items-center gap-1"><CheckCircle2 size={10}/> Typically replies in minutes</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="chat-widget-close-btn text-white/75 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-5 bg-[#F1F5F9]/30 flex flex-col gap-4">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col max-w-[80%] ${msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
                >
                  <div 
                    className={`px-4 py-2.5 rounded-2xl text-sm ${
                      msg.sender === 'user' 
                        ? 'bg-[#0F5132] text-white rounded-br-sm' 
                        : 'bg-white border border-[#E2E8F0] text-gray-800 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-[#475569]/60 mt-1 px-1">{msg.time}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-[#E2E8F0]/30">
              {userInfo ? (
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 bg-[#F8FAFC] border-[#E2E8F0] focus:bg-white focus:border-[#0F5132] focus:ring-0 text-sm px-4 py-2.5 rounded-full transition-colors outline-none border text-gray-900 placeholder-[#475569]/50"
                  />
                  <button 
                    type="submit"
                    disabled={!inputValue.trim()}
                    className="w-10 h-10 rounded-full bg-[#0F5132] text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#064E3B] transition-colors"
                  >
                    <Send size={16} className="ml-1" />
                  </button>
                </form>
              ) : (
                <div className="text-center p-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                  <p className="text-xs text-[#475569] mb-2">Please login to chat with our support team.</p>
                  <a href="/login" className="text-xs font-semibold text-[#0F5132] hover:underline">Go to Login</a>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;

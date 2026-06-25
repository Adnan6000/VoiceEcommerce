import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    MessageSquare, Send, User, ShieldAlert, Check, 
    Search, Clock, ChevronRight, AlertCircle, RefreshCw
} from 'lucide-react';

const AdminSupport = () => {
    const [rooms, setRooms] = useState([]);
    const [activeRoom, setActiveRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [loadingRooms, setLoadingRooms] = useState(true);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    
    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    const getHeaders = () => ({
        headers: {
            Authorization: `Bearer ${userInfo?.token}`
        }
    });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (activeRoom) {
            scrollToBottom();
        }
    }, [messages, activeRoom]);

    // Fetch rooms list
    const fetchRooms = async (showLoading = true) => {
        try {
            if (showLoading) setLoadingRooms(true);
            const { data } = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/chat/rooms`,
                getHeaders()
            );
            setRooms(data);
        } catch (error) {
            console.error('Error fetching chat rooms:', error);
        } finally {
            if (showLoading) setLoadingRooms(false);
        }
    };

    // Load active room history
    const loadRoomHistory = async (roomName) => {
        try {
            setLoadingHistory(true);
            const { data } = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/chat/${roomName}`,
                getHeaders()
            );
            setMessages(data);
            
            // Mark as read in backend
            await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/chat/${roomName}/read`,
                {},
                getHeaders()
            );

            // Update local rooms unread status
            setRooms(prevRooms => 
                prevRooms.map(r => r.room === roomName ? { ...r, unreadCount: 0 } : r)
            );
        } catch (error) {
            console.error('Error fetching chat history:', error);
        } finally {
            setLoadingHistory(false);
        }
    };

    // Initial setup and socket listeners
    useEffect(() => {
        fetchRooms();

        // Connect to Socket
        const socket = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000');
        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('Admin support chat socket connected');
            socket.emit('join_room', 'admin_alerts');
        });

        // Listen for new support messages
        socket.on('new_support_message', (message) => {
            // Update rooms list dynamically
            setRooms(prevRooms => {
                const roomIndex = prevRooms.findIndex(r => r.room === message.room);
                const updatedRooms = [...prevRooms];

                if (roomIndex > -1) {
                    updatedRooms[roomIndex] = {
                        ...updatedRooms[roomIndex],
                        latestMessage: message,
                        unreadCount: activeRoom === message.room 
                            ? 0 
                            : updatedRooms[roomIndex].unreadCount + 1
                    };
                } else {
                    updatedRooms.push({
                        room: message.room,
                        latestMessage: message,
                        unreadCount: activeRoom === message.room ? 0 : 1
                    });
                }

                // Sort by latest message date
                return updatedRooms.sort((a, b) => {
                    const dateA = a.latestMessage ? new Date(a.latestMessage.createdAt) : 0;
                    const dateB = b.latestMessage ? new Date(b.latestMessage.createdAt) : 0;
                    return dateB - dateA;
                });
            });
        });

        return () => {
            socket.disconnect();
        };
    }, [activeRoom]);

    // Setup listener for active room
    useEffect(() => {
        if (!activeRoom || !socketRef.current) return;

        const socket = socketRef.current;
        socket.emit('join_room', activeRoom);

        const activeRoomMessageListener = (message) => {
            if (message.room === activeRoom) {
                setMessages(prev => [...prev, message]);
                
                // Mark message as read since we are actively looking at the room
                axios.put(
                    `${import.meta.env.VITE_BACKEND_URL}/api/chat/${activeRoom}/read`,
                    {},
                    getHeaders()
                ).catch(err => console.error("Error marking read:", err));
            }
        };

        socket.on('receive_message', activeRoomMessageListener);

        return () => {
            socket.off('receive_message', activeRoomMessageListener);
        };
    }, [activeRoom]);

    // Handle select room
    const handleSelectRoom = (roomName) => {
        setActiveRoom(roomName);
        loadRoomHistory(roomName);
    };

    // Handle sending a message
    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!inputValue.trim() || !activeRoom || !socketRef.current) return;

        const customerId = activeRoom.replace('support_', '');

        const messageData = {
            sender: userInfo._id,
            receiver: customerId,
            message: inputValue,
            room: activeRoom
        };

        socketRef.current.emit('send_message', messageData);
        setInputValue('');
    };

    // Filter rooms
    const filteredRooms = rooms.filter(r => {
        const email = r.latestMessage?.sender?.email || '';
        const name = r.latestMessage?.sender?.name || '';
        const roomName = r.room || '';
        return (
            email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            roomName.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    return (
        <div className="h-[calc(100vh-120px)] flex flex-col lg:flex-row gap-6">
            {/* Rooms List Side panel */}
            <div className="w-full lg:w-96 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_4px_16px_rgba(233,30,99,0.04)] overflow-hidden h-1/2 lg:h-full">
                {/* Search / Header */}
                <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC]/30 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-black text-[#2D2D2D] flex items-center gap-2">
                            <MessageSquare size={20} className="text-[#0F5132]" />
                            Support Chats
                        </h2>
                        <button 
                            onClick={() => fetchRooms(true)}
                            className="p-1.5 rounded-lg hover:bg-[#F8FAFC] text-[#475569] transition-all cursor-pointer"
                            title="Refresh chats"
                        >
                            <RefreshCw size={16} />
                        </button>
                    </div>

                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#475569]/60" />
                        <input
                            type="text"
                            placeholder="Search by customer name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-dark pl-9 text-xs py-2 h-9 rounded-xl"
                        />
                    </div>
                </div>

                {/* Rooms List */}
                <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]/30">
                    {loadingRooms ? (
                        <div className="flex justify-center items-center h-full py-8">
                            <div className="w-6 h-6 border-2 border-[#0F5132] border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : filteredRooms.length === 0 ? (
                        <div className="p-8 text-center text-[#475569]/60 text-sm font-semibold">
                            No active chats found.
                        </div>
                    ) : (
                        filteredRooms.map((room) => {
                            const customerName = room.latestMessage?.sender?.name || 'Customer';
                            const customerEmail = room.latestMessage?.sender?.email || 'N/A';
                            const isActive = activeRoom === room.room;
                            
                            return (
                                <button
                                    key={room.room}
                                    onClick={() => handleSelectRoom(room.room)}
                                    className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer border-0 ${
                                        isActive 
                                            ? 'bg-[#0F5132]/10 border-l-4 border-l-[#0F5132]' 
                                            : 'bg-white hover:bg-[#F8FAFC]/40'
                                    }`}
                                >
                                    <div className="relative flex-shrink-0">
                                        <div className="w-10 h-10 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0F5132] font-bold">
                                            {customerName.charAt(0).toUpperCase()}
                                        </div>
                                        {room.unreadCount > 0 && (
                                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#0F5132] text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
                                                {room.unreadCount}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs font-bold text-[#2D2D2D] truncate">
                                                {customerName}
                                            </p>
                                            {room.latestMessage && (
                                                <span className="text-[10px] text-[#475569]/60 whitespace-nowrap">
                                                    {new Date(room.latestMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[10px] text-[#475569]/80 truncate">
                                            {customerEmail}
                                        </p>
                                        {room.latestMessage && (
                                            <p className={`text-xs mt-1 truncate ${room.unreadCount > 0 ? 'font-bold text-[#2D2D2D]' : 'text-[#475569]'}`}>
                                                {room.latestMessage.sender?._id === userInfo?._id ? 'You: ' : ''}{room.latestMessage.message}
                                            </p>
                                        )}
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Chat Conversation Area */}
            <div className="flex-1 bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_4px_16px_rgba(233,30/99,0.04)] overflow-hidden flex flex-col h-1/2 lg:h-full">
                {activeRoom ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC]/30 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0F5132] font-bold">
                                    {activeRoom.replace('support_', '').substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#2D2D2D]">
                                        Support Session: {activeRoom.replace('support_', '')}
                                    </h3>
                                    <p className="text-[10px] text-[#0F5132] font-semibold flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                        Active Real-Time Socket Connection
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Messages History */}
                        <div className="flex-1 p-6 overflow-y-auto bg-[#FFFDFE] space-y-4">
                            {loadingHistory ? (
                                <div className="flex justify-center items-center h-full">
                                    <div className="w-8 h-8 border-3 border-[#0F5132] border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-[#475569]/60 gap-2">
                                    <AlertCircle size={28} />
                                    <p className="text-sm font-semibold">No messages in this chat yet.</p>
                                </div>
                            ) : (
                                messages.map((msg) => {
                                    const isMe = msg.sender?._id === userInfo?._id || msg.sender === userInfo?._id;
                                    
                                    return (
                                        <div 
                                            key={msg._id || msg.createdAt} 
                                            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div className={`max-w-xs md:max-w-md rounded-2xl px-4 py-3 shadow-sm ${
                                                isMe 
                                                    ? 'bg-gradient-to-tr from-[#0F5132] to-[#064E3B] text-white rounded-tr-none' 
                                                    : 'bg-white border border-[#E2E8F0] text-[#2D2D2D] rounded-tl-none'
                                            }`}>
                                                <p className="text-sm leading-relaxed">{msg.message}</p>
                                                <div className="flex items-center justify-end gap-1 mt-1">
                                                    <span className={`text-[9px] ${isMe ? 'text-white/70' : 'text-[#475569]/60'}`}>
                                                        {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    {isMe && <Check size={10} className="text-white/80" />}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input form */}
                        <form onSubmit={handleSendMessage} className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC]/20 flex gap-2">
                            <input
                                type="text"
                                placeholder="Type your support message..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                className="input-dark flex-1 h-11"
                            />
                            <button
                                type="submit"
                                disabled={!inputValue.trim()}
                                className="btn-primary h-11 px-5 flex items-center justify-center rounded-xl cursor-pointer disabled:opacity-40"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#FFFDFE]">
                        <div className="w-16 h-16 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#0F5132] mb-4">
                            <MessageSquare size={32} />
                        </div>
                        <h3 className="text-lg font-black text-[#2D2D2D] tracking-tight">No Chat Selected</h3>
                        <p className="text-sm text-[#475569] max-w-sm mt-1">
                            Select a customer from the left sidebar to view history and start a live chat session.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminSupport;

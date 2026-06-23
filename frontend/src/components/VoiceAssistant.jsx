import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Loader2, Zap, Radio } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import axios from 'axios';

const VoiceAssistant = () => {
    const [isListening, setIsListening] = useState(false);
    const [isThinking, setIsThinking] = useState(false);
    const [isContinuousMode, setIsContinuousMode] = useState(false); // Continuous mode
    const [transcript, setTranscript] = useState('');
    const [aiResponse, setAiResponse] = useState('');
    const [showBubble, setShowBubble] = useState(false);
    
    const recognitionRef = useRef(null);
    const transcriptRef = useRef('');
    const isContinuousModeRef = useRef(false);

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    // Keep transcript ref in sync
    useEffect(() => {
        transcriptRef.current = transcript;
    }, [transcript]);

    // Keep continuous mode ref in sync
    useEffect(() => {
        isContinuousModeRef.current = isContinuousMode;
    }, [isContinuousMode]);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Browser does not support SpeechRecognition.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
            setAiResponse('');
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error:", event.error);
            if (event.error === 'no-speech') {
                // Ignore silent timeouts
            } else {
                setIsListening(false);
            }
        };

        recognition.onend = () => {
            setIsListening(false);
            
            // Only auto-hide transcription bubble if we are not processing a response
            if (!isThinking && !aiResponse) {
                setTimeout(() => {
                    // Only hide if we aren't displaying AI response/thinking
                    if (!isThinking && !aiResponse) setShowBubble(false);
                }, 2000);
            }

            // Auto-restart if Continuous Mode is active and not currently speaking
            if (isContinuousModeRef.current && !window.speechSynthesis.speaking) {
                setTimeout(() => {
                    if (isContinuousModeRef.current) {
                        try { recognitionRef.current?.start(); } catch (e) {}
                    }
                }, 500);
            }
        };

        recognition.onresult = (event) => {
            const commandText = event.results[0][0].transcript;
            setTranscript(commandText);
            
            // Check if Chat Window is open
            const isChatOpen = document.getElementById('vocomart-chat-window') !== null;
            
            if (isChatOpen) {
                // If user says close chat / exit support
                if (/close chat|close support|exit chat|stop chat|exit support/i.test(commandText)) {
                    setIsThinking(true);
                    setShowBubble(true);
                    setAiResponse("Closing support chat.");
                    
                    const closeBtn = document.querySelector('.chat-widget-close-btn');
                    if (closeBtn) closeBtn.click();
                    
                    setTimeout(() => {
                        setIsThinking(false);
                        setShowBubble(false);
                        setTranscript('');
                        setAiResponse('');
                    }, 2000);
                    return;
                }
                
                // Transcribe and send message to support chat
                setIsThinking(true);
                setShowBubble(true);
                setAiResponse("Transcribed to support chat.");
                
                window.dispatchEvent(new CustomEvent('voice-send-message', { detail: { text: commandText } }));
                
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance("Sent to support chat.");
                utterance.rate = 1.1;
                window.speechSynthesis.speak(utterance);
                
                setTimeout(() => {
                    setIsThinking(false);
                    setShowBubble(false);
                    setTranscript('');
                    setAiResponse('');
                }, 2000);
                return;
            }
            
            setIsThinking(true);
            setShowBubble(true);
            
            // Send to NLP Backend
            processCommand(commandText);
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, []);

    // Listen for custom request to wake up mic (e.g. from Guided Tour)
    useEffect(() => {
        const handleListenRequest = () => {
            if (!isListening) {
                setShowBubble(true);
                setTranscript('');
                setAiResponse('');
                try {
                    recognitionRef.current?.start();
                } catch (e) {
                    console.warn("Speech recognition already running or failed to start", e);
                }
            }
        };
        window.addEventListener('voice-listen-request', handleListenRequest);
        return () => window.removeEventListener('voice-listen-request', handleListenRequest);
    }, [isListening]);

    const toggleListening = () => {
        if (isListening) {
            setIsContinuousMode(false);
            recognitionRef.current?.stop();
        } else {
            recognitionRef.current?.start();
        }
    };

    const toggleContinuousMode = (e) => {
        e.stopPropagation();
        const nextMode = !isContinuousMode;
        setIsContinuousMode(nextMode);
        if (nextMode) {
            recognitionRef.current?.start();
        } else {
            recognitionRef.current?.stop();
        }
    };

    // Auto-restart continuous mode after speaking finishes
    useEffect(() => {
        if (!isContinuousMode) return;
        
        const checkSpeech = setInterval(() => {
            if (!window.speechSynthesis.speaking && !isListening && !isThinking) {
                 try { recognitionRef.current?.start(); } catch (e) {}
            }
        }, 1000);

        return () => clearInterval(checkSpeech);
    }, [isContinuousMode, isListening, isThinking]);

    const processCommand = async (commandText) => {
        try {
            const currentUserInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = currentUserInfo ? { headers: { Authorization: `Bearer ${currentUserInfo.token}` } } : {};
            const { data } = await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/ai/command`,
                { command: commandText },
                config
            );

            setIsThinking(false);
            setAiResponse(data.reply);
            
            // Speak response
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(data.reply);
            utterance.rate = 1.05;
            utterance.pitch = 0.95;
            
            utterance.onend = () => {
                if (isContinuousModeRef.current && !isListening) {
                    try { recognitionRef.current?.start(); } catch(e) {}
                }
            };
            
            window.speechSynthesis.speak(utterance);

            // Execute Actions
            if (data.action === "NAVIGATE") {
                const targetUrl = data.url || data.path;
                if (targetUrl) {
                    setIsListening(false);
                    navigate(targetUrl);
                    
                    // Dispatch custom routing completion event
                    setTimeout(() => {
                        const event = new CustomEvent('voice-action', { detail: data.payload });
                        window.dispatchEvent(event);
                    }, 350);
                }
            } else if (data.action === "ADD_TO_CART") {
                if (data.product) {
                    dispatch(addToCart({
                        ...data.product,
                        quantity: 1,
                        selectedColor: data.product.colors?.[0] || '',
                        selectedSize: data.product.sizes?.[0] || ''
                    }));
                }
            } else if (data.action === "SEARCH") {
                const params = new URLSearchParams();
                if (data.query) params.append('search', data.query);
                if (data.filters?.color) params.append('color', data.filters.color);
                if (data.filters?.category) params.append('category', data.filters.category);
                if (data.filters?.maxPrice) params.append('maxPrice', data.filters.maxPrice);
                navigate(`/?${params.toString()}`);
            } else if (data.action === "LOGOUT") {
                localStorage.removeItem('userInfo');
                setTimeout(() => { window.location.href = '/login'; }, 2000);
            } else if (data.action === "CLEAR_CART") {
                localStorage.removeItem('cartItems');
                setTimeout(() => { window.location.reload(); }, 1500);
            } else if (data.action === "OPEN_CHAT") {
                const chatBtn = document.querySelector('.chat-widget-toggle');
                if (chatBtn) chatBtn.click();
            } else if (data.action === "TRIGGER_EVENT") {
                const event = new CustomEvent('voice-action', { detail: data.payload });
                window.dispatchEvent(event);
            } else if (data.action === "TOGGLE_CONTINUOUS") {
                setIsContinuousMode(prev => !prev);
            }

            // Hide bubble after a few seconds
            setTimeout(() => {
                setShowBubble(false);
                setTranscript('');
                setAiResponse('');
            }, 6000);

        } catch (error) {
            console.error("AI processing error:", error);
            setIsThinking(false);
            setAiResponse("My neural network is currently offline.");
            setTimeout(() => setShowBubble(false), 3000);
        }
    };

    return (
        <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {showBubble && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.9 }}
                        className="mb-4 bg-white/95 backdrop-blur-xl border border-[#F3C5D0] p-4 rounded-2xl max-w-xs shadow-2xl shadow-[#E91E8C]/5"
                    >
                        {transcript && (
                            <p className="text-[#7B5C6E] text-sm italic mb-2">"{transcript}"</p>
                        )}
                        {isThinking && (
                            <div className="flex items-center gap-2 text-[#E91E8C] text-sm font-bold">
                                <Loader2 size={16} className="animate-spin" /> Processing...
                            </div>
                        )}
                        {aiResponse && (
                            <p className="text-[#E91E8C] text-sm font-bold">{aiResponse}</p>
                        )}
                        {isContinuousMode && (
                             <div className="mt-2 text-[10px] text-[#B07CC6] uppercase font-bold flex items-center gap-1">
                                 <Radio size={10} className="animate-pulse" /> Continuous Listening Active
                             </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex flex-col gap-2 items-center">
                {/* Continuous Mode Toggle Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleContinuousMode}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                        isContinuousMode
                            ? 'bg-[#C9A7D4] text-[#2D2D2D] shadow-[#C9A7D4]/50'
                            : 'bg-white border border-[#F3C5D0] text-[#7B5C6E]/80 hover:text-[#E91E8C]'
                    }`}
                    title="Toggle Continuous Listening Mode"
                >
                    <Radio size={18} className={isContinuousMode ? "animate-pulse" : ""} />
                </motion.button>

                {/* Main Mic Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleListening}
                    id="tour-assistant-btn"
                    className={`relative w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 ${
                        isListening 
                            ? 'bg-red-500 text-white shadow-red-500/50 pulse-ring' 
                            : 'bg-gradient-to-tr from-[#E91E8C] to-[#C9A7D4] text-white shadow-[#E91E8C]/20'
                    }`}
                >
                    {isListening ? (
                        <MicOff size={28} className="animate-pulse" />
                    ) : (
                        <Zap size={28} fill="currentColor" />
                    )}
                    
                    {/* GLOWING RINGS */}
                    {!isListening && (
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#E91E8C] animate-[spin_4s_linear_infinite] opacity-50" />
                    )}
                </motion.button>
            </div>
        </div>
    );
};

export default VoiceAssistant;

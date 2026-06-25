import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Loader2, Zap, Radio, Globe } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart, clearCart } from '../redux/cartSlice';
import { useCartDrawer } from '../context/CartDrawerContext';
import axios from 'axios';

const VoiceAssistant = () => {
    const { setIsCartOpen } = useCartDrawer();
    const [isListening, setIsListening] = useState(false);
    const [isThinking, setIsThinking] = useState(false);
    const [isContinuousMode, setIsContinuousMode] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [aiResponse, setAiResponse] = useState('');
    const [showBubble, setShowBubble] = useState(false);
    const [language, setLanguage] = useState('en-US'); // Language setting: 'en-US', 'ur-PK', 'hi-IN'
    const [isFormFilling, setIsFormFilling] = useState(false);
    const [formField, setFormField] = useState(null); // Which form field to fill
    
    const recognitionRef = useRef(null);
    const transcriptRef = useRef('');
    const isContinuousModeRef = useRef(false);
    const languageRef = useRef(language);

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    // Keep refs in sync
    useEffect(() => {
        transcriptRef.current = transcript;
    }, [transcript]);

    useEffect(() => {
        isContinuousModeRef.current = isContinuousMode;
    }, [isContinuousMode]);

    useEffect(() => {
        languageRef.current = language;
    }, [language]);

    // Greet user on first load - new vs returning customer
    useEffect(() => {
        if (!userInfo) return;
        
        const lastVisit = localStorage.getItem('lastVisit');
        const now = Date.now();
        
        if (!lastVisit || (now - parseInt(lastVisit)) > 24 * 60 * 60 * 1000) {
            // New or returning customer (after 24 hours)
            const greeting = userInfo.isAdmin 
                ? `Welcome back, Administrator ${userInfo.name}. Command Center ready.`
                : `Welcome back, ${userInfo.name}! How can VocoMart help you today?`;
            
            setTimeout(() => {
                speakText(greeting);
            }, 1500);
        }
        
        localStorage.setItem('lastVisit', now.toString());
    }, []);

    // Speech synthesis helper
    const speakText = (text) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 0.95;
        utterance.lang = language;
        window.speechSynthesis.speak(utterance);
    };

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Browser does not support SpeechRecognition.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = language;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
            setAiResponse('');
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error:", event.error);
            if (event.error !== 'no-speech') {
                setIsListening(false);
            }
        };

        recognition.onend = () => {
            setIsListening(false);
            
            if (!isThinking && !aiResponse) {
                setTimeout(() => {
                    if (!isThinking && !aiResponse) setShowBubble(false);
                }, 2000);
            }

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
            
            // Check if we're in form filling mode
            if (isFormFilling && formField) {
                handleFormFilling(commandText, formField);
                return;
            }
            
            const isChatOpen = document.getElementById('vocomart-chat-window') !== null;
            
            if (isChatOpen) {
                if (/close chat|close support|exit chat|stop chat|exit support|بند کریں|بند/i.test(commandText)) {
                    setIsThinking(true);
                    setShowBubble(true);
                    setAiResponse(language.startsWith('ur') ? "سپورٹ چیٹ بند کیا جا رہا ہے۔" : "Closing support chat.");
                    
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
                
                setIsThinking(true);
                setShowBubble(true);
                setAiResponse(language.startsWith('ur') ? "سپورٹ چیٹ میں بھیجا جا رہا ہے۔" : "Sent to support chat.");
                
                window.dispatchEvent(new CustomEvent('voice-send-message', { detail: { text: commandText } }));
                
                speakText(language.startsWith('ur') ? "سپورٹ چیٹ میں بھیجا جا رہا ہے۔" : "Sent to support chat.");
                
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
            
            processCommand(commandText);
        };

        recognitionRef.current = recognition;

        return () => {
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, [language, isFormFilling, formField]);

    // Handle voice form filling
    const handleFormFilling = (commandText, fieldType) => {
        try {
            let value = commandText.trim();
            
            if (fieldType === 'email') {
                // Basic email validation
                if (!value.includes('@')) {
                    speakText('Please provide a valid email address');
                    setAiResponse('Please provide a valid email address');
                    return;
                }
            } else if (fieldType === 'phone') {
                // Extract numbers
                value = commandText.replace(/\D/g, '');
                if (value.length < 10) {
                    speakText('Please provide a valid phone number');
                    setAiResponse('Please provide a valid phone number');
                    return;
                }
            } else if (fieldType === 'name') {
                // Remove numbers and special chars
                value = commandText.replace(/[0-9]/g, '').trim();
                if (value.length < 2) {
                    speakText('Please provide a valid name');
                    setAiResponse('Please provide a valid name');
                    return;
                }
            }
            
            // Fill the form field
            const input = document.querySelector(`input[data-voice-field="${fieldType}"]`);
            if (input) {
                input.value = value;
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
                
                speakText(`Got it, ${value}. Ready for the next field.`);
                setAiResponse(`Filled: ${value}`);
                setIsFormFilling(false);
                setFormField(null);
            }
        } catch (error) {
            console.error('Form filling error:', error);
            speakText('Error filling form. Please try again.');
        }
    };

    // Detect form fields and enable voice filling
    useEffect(() => {
        const handleFormFocus = (e) => {
            if (e.target.dataset.voiceField) {
                setFormField(e.target.dataset.voiceField);
                setIsFormFilling(true);
                setShowBubble(true);
                const fieldName = e.target.placeholder || e.target.dataset.voiceField;
                speakText(`Please say your ${fieldName}`);
                setAiResponse(`Listening for ${fieldName}...`);
            }
        };
        
        document.addEventListener('focus', handleFormFocus, true);
        return () => document.removeEventListener('focus', handleFormFocus, true);
    }, []);

    // Listen for custom request to wake up mic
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

    const toggleLanguage = () => {
        const languages = ['en-US', 'ur-PK', 'hi-IN'];
        const currentIndex = languages.indexOf(language);
        const nextLanguage = languages[(currentIndex + 1) % languages.length];
        setLanguage(nextLanguage);
        speakText(
            nextLanguage === 'ur-PK' 
                ? 'اردو منتخب کیا گیا'
                : nextLanguage === 'hi-IN'
                ? 'हिंदी चुना गया'
                : 'English selected'
        );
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
                { command: commandText, language: language },
                config
            );

            setIsThinking(false);
            setAiResponse(data.reply);
            
            // Speak response
            speakText(data.reply);

            // Execute Actions
            if (data.action === "NAVIGATE") {
                const targetUrl = data.url || data.path;
                if (targetUrl) {
                    setIsListening(false);
                    if (targetUrl === '/cart') {
                        setIsCartOpen(true);
                    } else {
                        navigate(targetUrl);
                    }
                    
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
                dispatch(clearCart());
            } else if (data.action === "OPEN_CHAT") {
                const chatBtn = document.querySelector('.chat-widget-toggle');
                if (chatBtn) chatBtn.click();
            } else if (data.action === "VOICE_FORM_FILL") {
                setFormField(data.fieldType);
                setIsFormFilling(true);
            } else if (data.action === "TRIGGER_EVENT") {
                const event = new CustomEvent('voice-action', { detail: data.payload });
                window.dispatchEvent(event);
            } else if (data.action === "TOGGLE_CONTINUOUS") {
                setIsContinuousMode(prev => !prev);
            }

            setTimeout(() => {
                setShowBubble(false);
                setTranscript('');
                setAiResponse('');
            }, 6000);

        } catch (error) {
            console.error("AI processing error:", error);
            setIsThinking(false);
            const errorMsg = language.startsWith('ur') 
                ? "معافی چاہتا ہوں، میں آفلائن ہوں۔ براہ کرم دوبارہ کوشش کریں۔"
                : "My neural network is currently offline. Please try again.";
            setAiResponse(errorMsg);
            speakText(errorMsg);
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
                        className="mb-4 bg-white/95 backdrop-blur-xl border border-[#E2E8F0] p-4 rounded-2xl max-w-xs shadow-2xl shadow-[#0F5132]/5"
                    >
                        {transcript && (
                            <p className="text-[#475569] text-sm italic mb-2">"{transcript}"</p>
                        )}
                        {isThinking && (
                            <div className="flex items-center gap-2 text-[#0F5132] text-sm font-bold">
                                <Loader2 size={16} className="animate-spin" /> Processing...
                            </div>
                        )}
                        {aiResponse && (
                            <p className="text-[#0F5132] text-sm font-bold">{aiResponse}</p>
                        )}
                        {isContinuousMode && (
                             <div className="mt-2 text-[10px] text-[#F59E0B] uppercase font-bold flex items-center gap-1">
                                 <Radio size={10} className="animate-pulse" /> Continuous Listening Active
                             </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex flex-col gap-2 items-center">
                {/* Language Toggle Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleLanguage}
                    className="w-10 h-10 rounded-full flex items-center justify-center shadow-lg bg-white border border-[#E2E8F0] text-[#475569]/80 hover:text-[#0F5132] transition-all duration-300"
                    title={`Language: ${language === 'en-US' ? 'English' : language === 'ur-PK' ? 'اردو' : 'हिंदी'}`}
                >
                    <Globe size={18} />
                </motion.button>

                {/* Continuous Mode Toggle Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleContinuousMode}
                    className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                        isContinuousMode
                            ? 'bg-[#D97706] text-[#2D2D2D] shadow-[#D97706]/50'
                            : 'bg-white border border-[#E2E8F0] text-[#475569]/80 hover:text-[#0F5132]'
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
                            : 'bg-gradient-to-tr from-[#0F5132] to-[#D97706] text-white shadow-[#0F5132]/20'
                    }`}
                >
                    {isListening ? (
                        <MicOff size={28} className="animate-pulse" />
                    ) : (
                        <Zap size={28} fill="currentColor" />
                    )}
                    
                    {/* GLOWING RINGS */}
                    {!isListening && (
                        <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#0F5132] animate-[spin_4s_linear_infinite] opacity-50" />
                    )}
                </motion.button>
            </div>
        </div>
    );
};

export default VoiceAssistant;
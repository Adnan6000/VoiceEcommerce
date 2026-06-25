import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Mic, ShoppingBag, Search, User, Sparkles, Zap, Volume2, Play } from 'lucide-react';

const TOUR_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to VocoMart.',
    description: "Pakistan's first AI-powered voice commerce platform. Shop hands-free using your voice in English or Roman Urdu, or type like a traditional store. Let us guide you through our premium upgrades.",
    icon: Sparkles,
    selector: null,
  },
  {
    id: 'navbar-search',
    title: 'Smart Search',
    description: 'Type any product name to search. Our catalog auto-suggests matching products instantly as you type.',
    icon: Search,
    selector: '#tour-search-input',
    tip: 'Press Enter or click the search icon to load all results.',
    demoAction: async (isActive) => {
      const searchInput = document.querySelector('#tour-search-input');
      if (searchInput) {
        searchInput.focus();
        const word = "shirt";
        let current = "";
        for (let i = 0; i < word.length; i++) {
          if (!isActive()) return;
          await new Promise(r => setTimeout(r, 150));
          current += word[i];
          searchInput.value = current;
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        await new Promise(r => setTimeout(r, 1200));
        if (!isActive()) return;
        searchInput.blur();
      }
    }
  },
  {
    id: 'voice-button',
    title: 'Voice Commands & AI',
    description: "Click the mic and speak naturally. Our AI understands plain English or Roman Urdu commands like 'Show me red shirts' or 'Mera order status check karo'.",
    icon: Mic,
    selector: '#tour-voice-btn',
    tip: 'Say "start tour" or "exit tour" to control the tutorial with your voice.',
    demoAction: async (isActive) => {
      const voiceBtn = document.querySelector('#tour-voice-btn');
      if (voiceBtn) {
        voiceBtn.classList.add('scale-110');
        if (!isActive()) return;
        const voiceEvent = new CustomEvent('voice-listen-request');
        window.dispatchEvent(voiceEvent);
        await new Promise(r => setTimeout(r, 1500));
        if (!isActive()) return;
        voiceBtn.classList.remove('scale-110');
      }
    }
  },
  {
    id: 'products',
    title: 'Explore Collections',
    description: 'Browse our curated catalog. Click any product to view details, select variants, and read verified buyer reviews with photos/videos.',
    icon: ShoppingBag,
    selector: '#tour-product-grid',
    tip: 'Review submissions are restricted to verified buyers who purchased and received the product, ensuring authentic feedback.',
  },
  {
    id: 'cart',
    title: 'Shopping Cart',
    description: 'Review your items and proceed to checkout. Shipping charges are automatically calculated based on your city shipping zone.',
    icon: ShoppingBag,
    selector: '#tour-cart-btn',
  },
  {
    id: 'account',
    title: 'Track Orders & Refunds',
    description: 'Manage your profile, track shipments, and request quick refunds within the return policy window directly from your order dashboard.',
    icon: User,
    selector: '#tour-account-btn',
  },
  {
    id: 'ready',
    title: "Continuous Assistant Mode",
    description: "Toggle continuous mode to keep the assistant always listening. Speak freely to shop, navigate, or control the interface hands-free.",
    icon: Zap,
    selector: '#tour-assistant-btn',
  },
];

const GuidedTour = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isAutoDemo, setIsAutoDemo] = useState(false);
  const [highlightRect, setHighlightRect] = useState(null);

  // Virtual cursor state
  const [cursorPos, setCursorPos] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorClicking, setCursorClicking] = useState(false);

  const step = TOUR_STEPS[currentStep];
  const totalSteps = TOUR_STEPS.length;
  const isLast = currentStep === totalSteps - 1;
  const isFirst = currentStep === 0;

  const handleNext = () => {
    if (isLast) handleComplete();
    else setCurrentStep(prev => prev + 1);
  };

  const handlePrev = () => {
    if (!isFirst) setCurrentStep(prev => prev - 1);
  };

  const handleComplete = () => {
    setIsVisible(false);
    setIsAutoDemo(false);
    window.speechSynthesis?.cancel();
    localStorage.setItem('vocomart_tour_done', 'true');
    if (onComplete) onComplete();
  };

  // Text-To-Speech: Speak when step content changes
  useEffect(() => {
    if (!isVisible) return;

    const speak = () => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();

      // Read title and description
      const text = `${step.title}. ${step.description}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;

      utterance.onend = () => {
        // If not in auto demo, open user voice recognition automatically for interaction
        if (!isAutoDemo) {
          const event = new CustomEvent('voice-listen-request');
          window.dispatchEvent(event);
        }
      };

      window.speechSynthesis.speak(utterance);
    };

    const timer = setTimeout(speak, 600);
    return () => {
      clearTimeout(timer);
      window.speechSynthesis?.cancel();
    };
  }, [currentStep, isVisible, step.title, step.description, isAutoDemo]);

  // Calculate & monitor element highlight positions
  useEffect(() => {
    if (!isVisible) return;

    const updateRect = () => {
      if (step.selector) {
        const el = document.querySelector(step.selector);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const rect = el.getBoundingClientRect();
          setHighlightRect({
            top: rect.top + window.scrollY,
            left: rect.left + window.scrollX,
            width: rect.width,
            height: rect.height,
          });
        }
      } else {
        setHighlightRect(null);
      }
    };

    updateRect();
    // Add small delay to account for scrolling/page rendering
    const scrollTimer = setTimeout(updateRect, 300);

    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect);

    return () => {
      clearTimeout(scrollTimer);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [currentStep, step.selector, isVisible]);

  // Voice navigation control listeners
  useEffect(() => {
    const handleVoiceAction = (e) => {
      const { type } = e.detail || {};
      if (type === 'NEXT_TOUR_STEP') {
        handleNext();
      } else if (type === 'PREV_TOUR_STEP') {
        handlePrev();
      } else if (type === 'STOP_TOUR') {
        handleComplete();
      }
    };

    window.addEventListener('voice-action', handleVoiceAction);
    return () => window.removeEventListener('voice-action', handleVoiceAction);
  }, [currentStep, isVisible]);

  // Auto-running simulation demo driver
  useEffect(() => {
    if (!isAutoDemo || !isVisible) {
      setCursorVisible(false);
      return;
    }

    let active = true;
    let checkSpeakingInterval;

    const runStepDemo = async () => {
      const currentSelector = step.selector;
      if (currentSelector) {
        const el = document.querySelector(currentSelector);
        if (el) {
          const rect = el.getBoundingClientRect();
          const targetX = rect.left + rect.width / 2;
          const targetY = rect.top + rect.height / 2;

          setCursorVisible(true);
          setCursorPos({ x: targetX, y: targetY });

          // Hover transition time
          await new Promise(r => setTimeout(r, 700));
          if (!active) return;

          // Virtual Click
          setCursorClicking(true);
          await new Promise(r => setTimeout(r, 150));
          setCursorClicking(false);
          if (!active) return;

          // Perform action simulation
          if (step.demoAction) {
            await step.demoAction(() => active);
          }
        }
      } else {
        setCursorVisible(false);
      }

      // Check speaking status
      checkSpeakingInterval = setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          clearInterval(checkSpeakingInterval);
          if (active) {
            // Pause shortly before transitioning to next step automatically
            setTimeout(() => {
              if (active) {
                if (isLast) {
                  handleComplete();
                } else {
                  handleNext();
                }
              }
            }, 2500);
          }
        }
      }, 500);
    };

    runStepDemo();

    return () => {
      active = false;
      if (checkSpeakingInterval) clearInterval(checkSpeakingInterval);
    };
  }, [currentStep, isAutoDemo, isVisible]);

  if (!isVisible) return null;

  const Icon = step.icon;

  // Decide position coordinates center/top/bottom to avoid covering element
  const getCardPositionClass = () => {
    if (!highlightRect) {
      return 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2';
    }
    const elementCenterY = highlightRect.top - window.scrollY + highlightRect.height / 2;
    const isTopHalf = elementCenterY < window.innerHeight / 2;

    if (isTopHalf) {
      return 'left-1/2 bottom-12 -translate-x-1/2';
    } else {
      return 'left-1/2 top-32 -translate-x-1/2';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Black darkened backdrop mask overlay - non-blocking in auto demo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[9000] bg-black/20 backdrop-blur-[1px] transition-all duration-300 ${isAutoDemo ? 'pointer-events-none' : 'pointer-events-auto'}`}
            onClick={handleComplete}
          />

          {/* Target Element Highlight Box */}
          {highlightRect && (
            <div
              className="fixed pointer-events-none transition-all duration-300 rounded-xl"
              style={{
                top: `${highlightRect.top - window.scrollY - 6}px`,
                left: `${highlightRect.left - window.scrollX - 6}px`,
                width: `${highlightRect.width + 12}px`,
                height: `${highlightRect.height + 12}px`,
                boxShadow: '0 0 0 9999px rgba(3, 7, 18, 0.45), 0 0 25px rgba(233, 30, 99, 0.4)',
                border: '2.5px solid #0F5132',
                zIndex: '8999',
              }}
            />
          )}

          {/* Virtual Simulated Cursor for Auto-Demo Mode */}
          {isAutoDemo && cursorVisible && (
            <motion.div
              animate={{ x: cursorPos.x, y: cursorPos.y }}
              transition={{ type: 'spring', stiffness: 90, damping: 16 }}
              className="fixed pointer-events-none z-[10000] -translate-x-1/2 -translate-y-1/2"
            >
              <div className={`w-8 h-8 rounded-full border border-[#0F5132] flex items-center justify-center transition-transform duration-150 ${cursorClicking ? 'scale-75 bg-[#0F5132]/30' : 'scale-100 bg-[#0F5132]/10'}`}>
                <div className="w-2.5 h-2.5 rounded-full bg-[#0F5132] shadow-[0_0_12px_#0F5132]" />
              </div>
            </motion.div>
          )}

          {/* Tour Modal Card */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className={`fixed z-[9001] w-full max-w-md px-4 ${getCardPositionClass()}`}
            onClick={e => e.stopPropagation()}
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#E2E8F0]" style={{ boxShadow: '0 8px 32px rgba(233, 30, 99, 0.15)' }}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-16 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-[#0F5132]" 
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[#475569] uppercase tracking-widest">
                    {currentStep + 1} / {totalSteps}
                  </span>
                </div>
                <button
                  onClick={handleComplete}
                  className="text-[#475569] hover:text-[#2D2D2D] transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-8 flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full flex items-center justify-center mb-6">
                  <Icon size={28} className="text-[#0F5132]" />
                </div>
                <h2 className="text-2xl font-black text-[#2D2D2D] mb-3 tracking-tight">
                  {step.title}
                </h2>
                <p className="text-[#475569] leading-relaxed text-sm mb-6 font-medium">
                  {step.description}
                </p>

                {isFirst && !isAutoDemo && (
                  <button
                    onClick={() => setIsAutoDemo(true)}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 mb-6 bg-gradient-to-r from-[#0F5132] to-[#064E3B] text-white rounded-xl text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-[#0F5132]/20 cursor-pointer"
                  >
                    <Play size={14} fill="currentColor" /> Watch Auto Demo
                  </button>
                )}

                {isAutoDemo && (
                  <div className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 mb-6 text-left flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#0F5132] animate-ping" />
                    <span className="text-[11px] font-black uppercase text-[#0F5132] tracking-wider">
                      Auto Demo Running (Watching System Simulation)
                    </span>
                  </div>
                )}

                {step.voiceDemo && !isAutoDemo && (
                  <div className="w-full bg-[#F1F5F9] border border-[#E2E8F0]/60 rounded-xl p-4 mb-6 text-left">
                    <p className="text-[10px] font-bold text-[#0F5132] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <Volume2 size={12} /> Try saying
                    </p>
                    <p className="text-[#2D2D2D] font-bold text-sm tracking-wide">{step.voiceDemo}</p>
                  </div>
                )}

                {step.tip && !isAutoDemo && (
                  <div className="w-full bg-[#F1F5F9] border border-[#E2E8F0]/60 rounded-xl p-4 mb-6 flex items-start gap-3 text-left">
                    <Sparkles size={16} className="text-[#0F5132] mt-0.5 flex-shrink-0" />
                    <p className="text-[#475569] text-xs leading-relaxed font-semibold">{step.tip}</p>
                  </div>
                )}

                <div className="w-full flex items-center justify-between mt-4">
                  {!isFirst && !isAutoDemo ? (
                    <button
                      onClick={handlePrev}
                      className="text-[#475569] hover:text-[#2D2D2D] text-sm font-bold transition-colors uppercase tracking-wider text-[11px] cursor-pointer"
                    >
                      Back
                    </button>
                  ) : <div />}
                  <button
                    onClick={handleNext}
                    className="flex items-center gap-2 px-6 py-3 bg-[#0F5132] hover:bg-[#064E3B] text-white rounded-xl text-sm font-bold transition-colors shadow-[0_0_20px_rgba(233,30,99,0.3)] cursor-pointer"
                  >
                    {isLast ? 'Start Shopping' : 'Next'} <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default GuidedTour;

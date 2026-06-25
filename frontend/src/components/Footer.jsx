import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag, Mic, Heart, HelpCircle, Github,
  ExternalLink, Zap, Shield, Truck, HeadphonesIcon
} from 'lucide-react';

const Footer = () => {
  const handleRestartTour = () => {
    localStorage.removeItem('vocomart_tour_done');
    window.location.href = '/';
  };

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const quickLinks = [
    { label: 'Home', to: '/' },
    { label: 'Cart', to: '/cart' },
    { label: 'My Account', to: '/profile' },
    { label: 'Track Order', to: '/track' },
    { label: 'Refund Policy', to: '/refund-policy' },
    { label: 'Register', to: '/register' },
    { label: 'Admin Panel', to: '/admin', adminOnly: true },
  ];

  const voiceCommands = [
    '"Show me laptops"',
    '"Add this to cart"',
    '"Where is my order?"',
    '"Find blue shirts under 3000"',
    '"Open admin panel"',
  ];

  const features = [
    { icon: Truck, label: 'Fast Delivery', desc: 'Nationwide shipping' },
    { icon: Shield, label: 'Secure Pay', desc: 'Protected payments' },
    { icon: HeadphonesIcon, label: '24/7 Support', desc: 'Always here to help' },
  ];

  const techStack = [
    'React', 'Node.js', 'MongoDB', 'Express',
    'Three.js', 'NLP/NER', 'Redux', 'JWT', 'Socket.io'
  ];

  return (
    <footer className="relative z-10 border-t border-slate-800/80 bg-[#0B0F19] text-slate-300 mt-24">
      {/* Top gradient accent */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#F85606]/40 to-transparent" />

      {/* Features Bar */}
      <div className="border-b border-slate-800/40 bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4 p-5 rounded-2xl bg-[#1A1A2E]/40 border border-slate-800 hover:bg-[#1A1A2E]/60 transition-all">
                <div className="w-12 h-12 rounded-xl bg-[#F85606]/10 border border-[#F85606]/20 flex items-center justify-center">
                  <Icon size={22} className="text-[#F85606]" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{label}</h4>
                  <p className="text-slate-400 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[#F85606] to-[#D97706] rounded-xl blur-md opacity-60 group-hover:opacity-100 transition-opacity" />
                <img
                  src="/logo.png"
                  alt="VocoMart Logo"
                  className="relative w-11 h-11 object-cover rounded-xl border border-white/20 shadow-lg bg-white"
                />
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight">
                  Voco<span className="text-[#F85606]">Mart</span>
                </span>
                <span className="block text-[9px] font-bold text-[#F85606] tracking-[0.2em] uppercase">
                  Voice Commerce
                </span>
              </div>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              Pakistan's first AI-powered voice-enabled e-commerce platform.
              Experience the future of shopping with our conversational AI voice assistant.
            </p>

            <button
              onClick={handleRestartTour}
              className="inline-flex items-center gap-2 text-xs text-white hover:text-[#F85606] transition-colors font-medium bg-white/5 px-4 py-2.5 rounded-xl border border-white/10 hover:border-[#F85606]/50 cursor-pointer"
            >
              <HelpCircle size={14} className="text-[#F85606]" /> Restart Guided Tour
            </button>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-6">
              Quick Links
            </h4>
            <ul className="space-y-3.5">
              {quickLinks
                .filter(link => !link.adminOnly || userInfo?.isAdmin)
                .map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-slate-400 hover:text-[#F85606] text-sm transition-colors flex items-center gap-2 group font-medium"
                  >
                    <span className="w-0 h-px bg-[#F85606] group-hover:w-3 transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Voice Commands */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
              <Mic size={12} className="text-[#F85606]" /> Voice Commands
            </h4>
            <ul className="space-y-3.5">
              {voiceCommands.map((cmd, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-slate-400 text-xs font-mono hover:text-[#F85606] transition-colors cursor-default"
                >
                  <Zap size={10} className="text-[#F85606]/50 flex-shrink-0" /> {cmd}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-6">
                Tech Stack
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {techStack.map((tech, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-bold bg-white/5 text-slate-300 px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-[#F85606] hover:text-[#F85606] transition-colors cursor-default"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/50">
              <p className="text-[10px] text-[#F85606] font-bold uppercase tracking-wider mb-1.5">
                FYP Project
              </p>
              <p className="text-white text-xs font-semibold">Emerson University, Multan</p>
              <p className="text-slate-400 text-[11px] mt-0.5">Computer Science — 2026</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-800/50 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-xs font-medium">
            © {new Date().getFullYear()} VocoMart — Final Year Project. All rights reserved.
          </p>
          <p className="text-slate-500 text-xs font-medium flex items-center gap-1.5">
            Made with <Heart size={12} className="text-rose-500 fill-rose-500 animate-pulse" /> by Team VocoMart
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
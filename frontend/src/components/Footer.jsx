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
    <footer className="relative z-10 border-t border-white/5 bg-gradient-to-b from-[#030712] to-[#020617] mt-25">
      {/* Top gradient accent */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      {/* Features Bar */}
      <div className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/20 flex items-center justify-center">
                  <Icon size={22} className="text-cyan-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{label}</h4>
                  <p className="text-white/30 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-xl blur-md opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-gradient-to-br from-cyan-500 to-purple-600 text-white p-2.5 rounded-xl shadow-lg">
                  <ShoppingBag size={22} />
                </div>
              </div>
              <div>
                <span className="text-xl font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  VocoMart
                </span>
                <span className="block text-[9px] font-bold text-cyan-400 tracking-[0.2em] uppercase">
                  Voice Commerce
                </span>
              </div>
            </Link>

            <p className="text-white/30 text-sm leading-relaxed max-w-xs mb-6">
              Pakistan's first AI-powered voice-enabled e-commerce platform.
              Experience the future of shopping with our AI voice assistant.
            </p>

            <button
              onClick={handleRestartTour}
              className="inline-flex items-center gap-2 text-xs text-cyan-400/60 hover:text-cyan-400 transition-colors font-medium bg-cyan-400/5 px-4 py-2 rounded-lg border border-cyan-400/20 hover:border-cyan-400/40"
            >
              <HelpCircle size={14} /> Restart Guided Tour
            </button>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-6">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks
                .filter(link => !link.adminOnly || userInfo?.isAdmin)
                .map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-white/30 hover:text-cyan-400 text-sm transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-0 h-px bg-gradient-to-r from-cyan-400 to-purple-400 group-hover:w-3 transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Voice Commands */}
          <div>
            <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-6 flex items-center gap-2">
              <Mic size={12} className="text-cyan-400" /> Voice Commands
            </h4>
            <ul className="space-y-3">
              {voiceCommands.map((cmd, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-white/30 text-xs font-mono hover:text-cyan-400 transition-colors cursor-default"
                >
                  <Zap size={10} className="text-cyan-400/50 flex-shrink-0" /> {cmd}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-6">
              Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2 mb-6">
              {techStack.map((tech, i) => (
                <span
                  key={i}
                  className="text-[11px] font-bold bg-white/5 text-white/30 px-3 py-1.5 rounded-lg border border-white/5 hover:border-cyan-500/20 hover:text-cyan-400 transition-colors cursor-default"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <p className="text-[10px] text-white/20 font-bold uppercase tracking-wider mb-2">
                FYP Project
              </p>
              <p className="text-white/25 text-xs">Emerson University, Multan</p>
              <p className="text-white/20 text-xs">Computer Science — 2026</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/15 text-xs font-medium">
            © {new Date().getFullYear()} VocoMart — Final Year Project. All rights reserved.
          </p>
          <p className="text-white/15 text-xs font-medium flex items-center gap-1.5">
            Made with <Heart size={12} className="text-red-400 fill-red-400 animate-pulse" /> by Team VocoMart
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
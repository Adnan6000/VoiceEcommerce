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
    <footer className="relative z-10 border-t border-[#F3C5D0] bg-gradient-to-b from-[#FFF5F7] to-[#FDF0F4] mt-25">
      {/* Top gradient accent */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E91E8C]/50 to-transparent" />

      {/* Features Bar */}
      <div className="border-b border-[#F3C5D0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4 p-4 rounded-xl bg-white border border-[#F3C5D0] hover:bg-[#FFF5F7] transition-all">
                <div className="w-12 h-12 rounded-xl bg-[#E91E8C]/10 border border-[#E91E8C]/20 flex items-center justify-center">
                  <Icon size={22} className="text-[#E91E8C]" />
                </div>
                <div>
                  <h4 className="font-bold text-[#2D2D2D] text-sm">{label}</h4>
                  <p className="text-[#7B5C6E] text-xs">{desc}</p>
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
                <div className="absolute inset-0 bg-gradient-to-br from-[#E91E8C] to-[#C9A7D4] rounded-xl blur-md opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-gradient-to-br from-[#E91E8C] to-[#C2185B] text-white p-2.5 rounded-xl shadow-lg">
                  <ShoppingBag size={22} />
                </div>
              </div>
              <div>
                <span className="text-xl font-black bg-gradient-to-r from-[#E91E8C] to-[#B07CC6] bg-clip-text text-transparent">
                  VocoMart
                </span>
                <span className="block text-[9px] font-bold text-[#E91E8C] tracking-[0.2em] uppercase">
                  Voice Commerce
                </span>
              </div>
            </Link>

            <p className="text-[#7B5C6E] text-sm leading-relaxed max-w-xs mb-6">
              Pakistan's first AI-powered voice-enabled e-commerce platform.
              Experience the future of shopping with our AI voice assistant.
            </p>

            <button
              onClick={handleRestartTour}
              className="inline-flex items-center gap-2 text-xs text-[#E91E8C] hover:text-[#C2185B] transition-colors font-medium bg-[#E91E8C]/5 px-4 py-2 rounded-lg border border-[#F3C5D0] hover:border-[#E91E8C]/40 cursor-pointer"
            >
              <HelpCircle size={14} /> Restart Guided Tour
            </button>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-6">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks
                .filter(link => !link.adminOnly || userInfo?.isAdmin)
                .map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-[#7B5C6E] hover:text-[#E91E8C] text-sm transition-colors flex items-center gap-2 group font-medium"
                  >
                    <span className="w-0 h-px bg-gradient-to-r from-[#E91E8C] to-[#C9A7D4] group-hover:w-3 transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Voice Commands */}
          <div>
            <h4 className="text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-6 flex items-center gap-2">
              <Mic size={12} className="text-[#E91E8C]" /> Voice Commands
            </h4>
            <ul className="space-y-3">
              {voiceCommands.map((cmd, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-[#7B5C6E] text-xs font-mono hover:text-[#E91E8C] transition-colors cursor-default"
                >
                  <Zap size={10} className="text-[#E91E8C]/50 flex-shrink-0" /> {cmd}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <h4 className="text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-6">
              Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2 mb-6">
              {techStack.map((tech, i) => (
                <span
                  key={i}
                  className="text-[11px] font-bold bg-white text-[#7B5C6E] px-3 py-1.5 rounded-lg border border-[#F3C5D0] hover:border-[#E91E8C] hover:text-[#E91E8C] transition-colors cursor-default"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#F3C5D0]">
              <p className="text-[10px] text-[#E91E8C] font-bold uppercase tracking-wider mb-2">
                FYP Project
              </p>
              <p className="text-[#7B5C6E] text-xs">Emerson University, Multan</p>
              <p className="text-[#7B5C6E] text-xs">Computer Science — 2026</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#F3C5D0] mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[#7B5C6E]/60 text-xs font-medium">
            © {new Date().getFullYear()} VocoMart — Final Year Project. All rights reserved.
          </p>
          <p className="text-[#7B5C6E]/60 text-xs font-medium flex items-center gap-1.5">
            Made with <Heart size={12} className="text-[#E91E8C] fill-[#E91E8C] animate-pulse" /> by Team VocoMart
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
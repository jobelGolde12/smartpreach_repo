'use client';
import { useState, useEffect } from 'react';
import Link from "next/link";
import { BookOpen } from "lucide-react";

interface ScrollableHeaderProps {
  session: any;
}

export default function ScrollableHeader({ session }: ScrollableHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const heroSection = document.getElementById('hero-section');
      if (heroSection) {
        const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;
        setIsScrolled(window.scrollY >= heroBottom - 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial scroll position
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200/60' 
        : 'bg-transparent border-transparent'
    }`}>
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`${isScrolled ? 'bg-indigo-600' : 'bg-white/90 backdrop-blur-md'} text-indigo-600 p-1.5 rounded-lg transition-all duration-300`}>
            <BookOpen size={20} className={isScrolled ? 'text-white' : ''} />
          </div>
          <h1 className={`text-xl font-bold tracking-tight transition-colors duration-300 ${
            isScrolled ? 'text-slate-900' : 'text-white'
          }`}>
            Smart Preach
          </h1>
        </div>
        <nav className="hidden md:flex gap-8 text-sm font-medium">
          <Link 
            href="#" 
            className={`transition-colors ${
              isScrolled 
                ? 'text-slate-600 hover:text-indigo-600' 
                : 'text-white/90 hover:text-white'
            }`}
          >
            Home
          </Link>
          <Link 
            href="#" 
            className={`transition-colors ${
              isScrolled 
                ? 'text-slate-600 hover:text-indigo-600' 
                : 'text-white/90 hover:text-white'
            }`}
          >
            Scripture
          </Link>
          <Link 
            href="#" 
            className={`transition-colors ${
              isScrolled 
                ? 'text-slate-600 hover:text-indigo-600' 
                : 'text-white/90 hover:text-white'
            }`}
          >
            Teachings
          </Link>
          <Link 
            href="#" 
            className={`transition-colors ${
              isScrolled 
                ? 'text-slate-600 hover:text-indigo-600' 
                : 'text-white/90 hover:text-white'
            }`}
          >
            Community
          </Link>
          <Link 
            href="/about" 
            className={`transition-colors ${
              isScrolled 
                ? 'text-slate-600 hover:text-indigo-600' 
                : 'text-white/90 hover:text-white'
            }`}
          >
            About
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className={`px-4 py-2 text-sm font-medium transition-all ${
              isScrolled
                ? 'text-slate-700 hover:text-indigo-600'
                : 'text-white/90 hover:text-white border border-white/20 hover:border-white/40'
            }`}
          >
            Login
          </Link>
          <Link
            href="/register"
            className={`px-5 py-2.5 rounded-xl text-sm font-medium shadow-lg transition-all hover:scale-105 active:scale-95 ${
              isScrolled
                ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/10'
                : 'bg-white/20 backdrop-blur-md hover:bg-white/30 text-white border border-white/20'
            }`}
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
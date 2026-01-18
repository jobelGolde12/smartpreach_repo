import Link from "next/link";
import DotGrid from './DotGrid';
import { ArrowRight } from 'lucide-react';

export default function WelcomeHero() {
  return (
    <section className="relative overflow-hidden min-h-screen flex items-center justify-center">
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 z-0 opacity-40 [mask-image:linear-gradient(to_bottom,white,transparent,transparent)]">
        <div 
          className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"
        ></div>
      </div>
      
      {/* Gradient Blooms */}
      <div className="absolute top-0 right-0 -z-10 w-[800px] h-[800px] bg-indigo-100/50 rounded-full blur-3xl opacity-60 mix-blend-multiply filter"></div>

      <div className="container mx-auto px-6 py-1 lg:py-7 flex flex-col lg:flex-row items-center justify-center gap-16 relative z-10">
        {/* Text Content - Centered */}
        <div className="text-center w-full max-w-3xl mx-auto content">
          
          <h2 className="text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-8 text-slate-900">
            Bringing the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Word</span> to Life
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto mb-10 leading-relaxed">
            A modern preaching companion that brings Scripture, clarity, and
            divine focus into every service — simple, powerful, and faithful.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/login"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-2 group"
            >
              Get Started <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#features"
              className="bg-white border border-slate-200 hover:border-indigo-200 hover:bg-slate-50 text-slate-700 px-8 py-3.5 rounded-xl font-medium transition-all hover:-translate-y-1 active:scale-95"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* DotGrid Visualization - Centered below on mobile, beside on desktop */}
        <div className="relative flex justify-center w-full max-w-2xl mx-auto lg:max-w-none">
          <div style={{ width: '100%', height: '400px', position: 'relative' }}>
            <DotGrid
              dotSize={10}
              gap={15}
              baseColor="#5227FF"
              activeColor="#5227FF"
              proximity={120}
              shockRadius={250}
              shockStrength={5}
              resistance={750}
              returnDuration={1.5}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
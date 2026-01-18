'use client';
import { useEffect, useRef } from 'react';
import { ThreeDBible as ModernBible } from '@/components/ModernBible';

interface ModernBibleComponentProps {
  className?: string;
}

export default function ModernBibleComponent({ className = '' }: ModernBibleComponentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bibleRef = useRef<ModernBible | null>(null);

  useEffect(() => {
    if (containerRef.current && !bibleRef.current) {
      // Generate unique ID for this instance
      const uniqueId = `modern-bible-${Math.random().toString(36).substr(2, 9)}`;
      containerRef.current.id = uniqueId;
      
      bibleRef.current = new ModernBible(uniqueId);
    }

    return () => {
      if (bibleRef.current) {
        bibleRef.current.destroy();
        bibleRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} className={`min-h-[400px] ${className}`} />;
}
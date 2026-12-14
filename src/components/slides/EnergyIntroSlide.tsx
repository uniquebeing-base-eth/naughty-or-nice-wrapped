

import { useEffect, useState } from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EnergyIntroSlideProps {
  onStart: () => void;
}

const EnergyIntroSlide = ({ onStart }: EnergyIntroSlideProps) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-6 text-center">
      <div 
        className={`relative isolate w-full max-w-sm overflow-hidden rounded-[28px] border border-violet-200/15 p-6 sm:p-7 transition-all duration-1000 ${
          animate ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
        style={{ background: 'linear-gradient(155deg, #261b20 0%, #171015 72%)' }}
      >
        <div className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full bg-violet-300/[0.07]" />
        <div className="relative z-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-white/55">
            <Sparkles className="h-3.5 w-3.5 text-violet-200" />
            A little extra
          </div>

          <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-violet-200/20 bg-violet-200/[0.08] text-5xl transition-all duration-700 delay-200 ${animate ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
            🔮
          </div>

          <h1 className={`mb-3 font-display text-2xl font-bold text-white transition-all duration-700 delay-300 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
            Energy Personality Test
          </h1>
          <p className={`mb-6 text-sm leading-relaxed text-white/65 transition-all duration-700 delay-400 ${animate ? 'opacity-100' : 'opacity-0'}`}>
            Discover your unique energy signature. Answer 5 magical questions to reveal your <span className="font-semibold text-violet-200">energy glow</span> and what the universe has in store for you.
          </p>

          <div className={`mb-6 space-y-2 text-left transition-all duration-700 delay-500 ${animate ? 'opacity-100' : 'opacity-0'}`}>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-sm text-white/75">
              <Sparkles className="h-4 w-4 shrink-0 text-violet-200" />
              <span>Your unique energy type</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-sm text-white/75">
              <Sparkles className="h-4 w-4 shrink-0 text-rose-200" />
              <span>Personalized predictions</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-sm text-white/75">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-100" />
              <span>Your power affirmation</span>
            </div>
          </div>

          <Button 
            onClick={(e) => { e.stopPropagation(); onStart(); }}
            className={`border border-violet-200/20 bg-[#624a87] px-7 py-3.5 text-base font-semibold text-white hover:bg-[#705695] pointer-events-auto transition-all duration-700 delay-600 ${animate ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
          >
            <Wand2 className="mr-2 h-5 w-5" />
            Reveal My Energy
          </Button>
        </div>
      </div>

      <p className={`mt-5 text-xs text-white/45 transition-all duration-700 delay-700 ${animate ? 'opacity-100' : 'opacity-0'}`}>
        Takes less than 30 seconds ✨
      </p>
    </div>
  );
};

export default EnergyIntroSlide;

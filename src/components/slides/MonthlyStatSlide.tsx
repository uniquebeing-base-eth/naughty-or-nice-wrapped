import { useEffect, useState } from 'react';
import { MonthlySlideContent, MonthlyStats } from '@/types/monthly';
import ChristmasCharacterIcon from '../ChristmasCharacterIcon';
import { Button } from '@/components/ui/button';
import { Download, Share2 } from 'lucide-react';
import ShareOnXButton from '@/components/ShareOnXButton';

interface MonthlyStatSlideProps {
  slide: MonthlySlideContent;
  stats: MonthlyStats;
  onShare: () => void;
  onDownload: () => void;
  isGeneratingShare?: boolean;
  isDownloading?: boolean;
}


const MonthlyStatSlide = ({ slide, stats, onShare, onDownload, isGeneratingShare = false, isDownloading = false }: MonthlyStatSlideProps) => {
  const [animate, setAnimate] = useState(false);
  const [countValue, setCountValue] = useState(0);

  const numericValue = typeof slide.value === 'number' ? slide.value : 0;
  const isNumeric = typeof slide.value === 'number';

  useEffect(() => {
    setAnimate(false);
    setCountValue(0);
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, [slide.id]);

  useEffect(() => {
    if (!animate || !isNumeric) return;
    
    const duration = 1500;
    const steps = 60;
    const increment = numericValue / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= numericValue) {
        setCountValue(numericValue);
        clearInterval(timer);
      } else {
        setCountValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [animate, numericValue, isNumeric]);

  const colorClasses = {
    red: {
      solid: '#ff8178',
      text: 'text-rose-200',
      border: 'border-rose-200/20',
      bg: 'bg-rose-200/[0.08]',
    },
    green: {
      solid: '#72e0a5',
      text: 'text-emerald-200',
      border: 'border-emerald-200/20',
      bg: 'bg-emerald-200/[0.08]',
    },
    gold: {
      solid: '#e7c876',
      text: 'text-amber-100',
      border: 'border-amber-100/20',
      bg: 'bg-amber-100/[0.08]',
    },
    purple: {
      solid: '#c4a7ff',
      text: 'text-violet-200',
      border: 'border-violet-200/20',
      bg: 'bg-violet-200/[0.08]',
    },
  };

  const colors = colorClasses[slide.color];

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-6 text-center">
      <div 
        id={`stat-card-${slide.id}`}
        className={`relative isolate w-full max-w-sm overflow-hidden rounded-[28px] border ${colors.border} p-6 transition-all duration-700 ${
          animate ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
        style={{ background: 'linear-gradient(155deg, #261b20 0%, #171015 72%)' }}
      >
        <div className={`pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full ${colors.bg}`} />
        <div className="relative z-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-white/55">
            <span className={colors.text}>✦</span>
            {stats.periodLabel}
          </div>

          <div 
            className={`mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border ${colors.border} ${colors.bg} transition-all duration-700 delay-200 ${
              animate ? 'opacity-100 scale-100 animate-bounce-in' : 'opacity-0 scale-50'
            }`}
          >
            <ChristmasCharacterIcon emoji={slide.emoji} className="scale-[0.72]" />
          </div>

          <h2 
            className={`mb-3 font-display text-xl font-semibold ${colors.text} transition-all duration-500 delay-300 ${
              animate ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {slide.title}
          </h2>

          <div 
            className={`mb-4 font-display text-6xl font-bold leading-none tabular-nums transition-all duration-700 delay-400 ${colors.text} ${
              animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {isNumeric ? countValue.toLocaleString() : slide.value}
          </div>

          <div className="mx-auto mb-5 h-px w-14" style={{ backgroundColor: `${colors.solid}80` }}>
          </div>

          <p 
            className={`rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3 text-sm leading-relaxed text-white/75 whitespace-pre-line transition-all duration-700 delay-500 ${
              animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {slide.funnyText}
          </p>

        </div>
      </div>

      {/* Share button for all stat slides */}
      <div className={`mt-4 flex w-full max-w-sm flex-col gap-2 transition-all duration-700 delay-700 relative z-50 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onShare();
            }}
            disabled={isGeneratingShare || isDownloading}
            className="border border-emerald-200/20 bg-[#315f4c] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#3b765a] pointer-events-auto disabled:opacity-70 cursor-pointer touch-manipulation"
          >
            {isGeneratingShare ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                Farcaster
              </>
            )}
          </Button>
          <ShareOnXButton
            text={`${slide.emoji} My ${slide.title}: ${slide.value}. ${stats.year} Farcaster Wrapped 🎄`}
            disabled={isGeneratingShare || isDownloading}
          />
        </div>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onDownload();
          }}
          disabled={isDownloading || isGeneratingShare}
          variant="outline"
          className="border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08] hover:text-white pointer-events-auto disabled:opacity-70 cursor-pointer touch-manipulation"
        >
          {isDownloading ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Preparing download...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Download card
            </>
          )}
        </Button>
      </div>
    </div>
  );
};


export default MonthlyStatSlide;

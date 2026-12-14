

import { useEffect, useState } from 'react';
import { EnergyPersonality } from '@/types/energy';
import { MonthlyStats } from '@/types/monthly';
import { Button } from '@/components/ui/button';
import { Download, Share2, Sparkles, Flower2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ShareOnXButton from '@/components/ShareOnXButton';

interface EnergyRevealSlideProps {
  personality: EnergyPersonality;
  stats: MonthlyStats;
  onShare: () => void;
  onDownload: () => void;
  isGeneratingShare?: boolean;
  isDownloading?: boolean;
}

const EnergyRevealSlide = ({ 
  personality, 
  stats, 
  onShare, 
  onDownload,
  isGeneratingShare = false,
  isDownloading = false,
}: EnergyRevealSlideProps) => {
  const [animate, setAnimate] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);

  useEffect(() => {
    setAnimate(false);
    setShowPredictions(false);
    const timer = setTimeout(() => setAnimate(true), 100);
    const predTimer = setTimeout(() => setShowPredictions(true), 1500);
    return () => {
      clearTimeout(timer);
      clearTimeout(predTimer);
    };
  }, [personality.id]);

  const textColors: Record<string, string> = {
    purple: 'text-violet-200',
    slate: 'text-slate-200',
    orange: 'text-orange-200',
    gold: 'text-amber-100',
    teal: 'text-cyan-100',
    pink: 'text-rose-200',
    emerald: 'text-emerald-200',
    violet: 'text-violet-200',
  };

  const borderColors: Record<string, string> = {
    purple: 'border-violet-200/20',
    slate: 'border-slate-200/20',
    orange: 'border-orange-200/20',
    gold: 'border-amber-100/20',
    teal: 'border-cyan-100/20',
    pink: 'border-rose-200/20',
    emerald: 'border-emerald-200/20',
    violet: 'border-violet-200/20',
  };

  const accentColors: Record<string, string> = {
    purple: '#c4a7ff',
    slate: '#cbd5e1',
    orange: '#ffb36b',
    gold: '#e7c876',
    teal: '#82d4d0',
    pink: '#f5a8cb',
    emerald: '#72e0a5',
    violet: '#c4a7ff',
  };

  return (
    <div className="flex h-[calc(100vh-100px)] flex-col items-center justify-start overflow-y-auto px-3 py-2 text-center">
      <div 
        id="energy-card"
        className={`relative isolate w-full max-w-[340px] overflow-hidden rounded-[28px] border ${borderColors[personality.glowColor]} p-5 transition-all duration-1000 ${
          animate ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
        style={{ background: 'linear-gradient(155deg, #261b20 0%, #171015 72%)' }}
      >
        <div
          className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full opacity-[0.07]"
          style={{ backgroundColor: accentColors[personality.glowColor] }}
        />
        <div className="relative z-10">
          <div className={`mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-white/55 transition-opacity duration-700 delay-200 ${animate ? 'opacity-100' : 'opacity-0'}`}>
            <Sparkles className={`h-3.5 w-3.5 ${textColors[personality.glowColor]}`} />
            ✨ Your Energy Revealed ✨
          </div>

          <div className={`mb-4 flex items-center justify-center gap-3 transition-all duration-700 delay-300 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
            <img src={stats.pfp} alt={stats.username} className="h-11 w-11 rounded-full border-2 border-white/15 object-cover" />
            <span className="text-sm font-semibold text-white/80">@{stats.username}</span>
          </div>

          <div className={`mb-4 transition-all duration-1000 delay-500 ${animate ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
            <div
              className={`mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full border ${borderColors[personality.glowColor]} text-5xl`}
              style={{ backgroundColor: `${accentColors[personality.glowColor]}14` }}
            >
              {personality.emoji}
            </div>
            <h2 className={`font-display text-2xl font-bold leading-tight ${textColors[personality.glowColor]}`}>
              {personality.name}
            </h2>
          </div>

          <div className={`mb-4 space-y-2 text-left transition-all duration-700 delay-700 ${animate ? 'opacity-100' : 'opacity-0'}`}>
            {personality.reveal.map((point, index) => (
              <p 
                key={index} 
                className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-xs leading-relaxed text-white/75"
                style={{ animationDelay: `${700 + index * 150}ms` }}
              >
                <span className={`font-bold ${textColors[personality.glowColor]}`}>✦</span>
                {point}
              </p>
            ))}
          </div>

          {showPredictions && (
            <div className={`mb-4 rounded-2xl border border-white/10 bg-white/[0.035] p-3 text-left transition-all duration-700 ${showPredictions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <h3 className={`mb-2 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] ${textColors[personality.glowColor]}`}>
                <Sparkles className="h-3 w-3" />
                Your Prediction
              </h3>
              <div className="space-y-1.5 text-left">
                {personality.predictions.map((prediction, index) => (
                  <p key={index} className="flex items-start gap-1.5 text-xs leading-relaxed text-white/65">
                    <span className="text-amber-100/70">✦</span>
                    {prediction}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className={`mt-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 transition-all duration-700 delay-1000 ${animate ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            <p className={`text-sm font-semibold leading-relaxed italic ${textColors[personality.glowColor]}`}>
              "{personality.affirmation}"
            </p>
          </div>
        </div>
      </div>

      <div className={`mt-3 flex flex-col gap-2 w-full max-w-[320px] transition-all duration-700 delay-1200 relative z-30 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={(e) => { e.stopPropagation(); onShare(); }}
            disabled={isGeneratingShare || isDownloading}
            className="border border-violet-200/20 bg-[#624a87] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#705695] pointer-events-auto disabled:opacity-70"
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
            text={`✨ My ${stats.year} Farcaster energy: ${personality.emoji} ${personality.name} — ${personality.shareCaption}`}
            disabled={isGeneratingShare || isDownloading}
          />
        </div>

        <Button
          onClick={(e) => { e.stopPropagation(); onDownload(); }}
          disabled={isDownloading || isGeneratingShare}
          variant="outline"
          className="border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08] hover:text-white px-5 py-2.5 rounded-full font-semibold gap-2 text-sm pointer-events-auto disabled:opacity-70"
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
        
        <Link to="/bloomers" onClick={(e) => e.stopPropagation()} className="w-full">
          <Button 
            disabled={isDownloading || isGeneratingShare}
            className="w-full border border-rose-200/20 bg-[#713c5d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#85456c] pointer-events-auto"
          >
            <Flower2 className="w-4 h-4" />
            Mint Your Bloomer 🌸
          </Button>
        </Link>
      </div>

      <p className={`mt-2 text-[10px] text-white/35 font-medium transition-all duration-700 delay-1300 ${animate ? 'opacity-100' : 'opacity-0'}`}>
        Made with ✨ by @uniquebeing404
      </p>
    </div>
  );
};

export default EnergyRevealSlide;

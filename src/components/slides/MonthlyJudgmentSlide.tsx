
import { useEffect, useState } from 'react';
import { MonthlyJudgment, MonthlyStats } from '@/types/monthly';
import { Button } from '@/components/ui/button';
import { Download, Share2, Sparkles } from 'lucide-react';
import ShareOnXButton from '@/components/ShareOnXButton';

interface MonthlyJudgmentSlideProps {
  stats: MonthlyStats;
  judgment: MonthlyJudgment;
  onShare: () => void;
  onDownload: () => void;
  isGeneratingShare?: boolean;
  isDownloading?: boolean;
  onProceedToEnergy?: () => void;
}

const MonthlyJudgmentSlide = ({ stats, judgment, onShare, onDownload, isGeneratingShare = false, isDownloading = false, onProceedToEnergy }: MonthlyJudgmentSlideProps) => {
  const [animate, setAnimate] = useState(false);
  const [scoreValue, setScoreValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!animate) return;
    const duration = 2000;
    const steps = 60;
    const increment = judgment.score / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= judgment.score) {
        setScoreValue(judgment.score);
        clearInterval(timer);
      } else {
        setScoreValue(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [animate, judgment.score]);

  const niceDescriptions = [
    "You showed up.\nYou engaged.\nGood internet behavior confirmed.",
    "Not perfect.\nBut consistent.\nWe respect the effort.",
    "Talked less.\nImpacted more.",
    "Community energy.\nGood vibes.\nThe timeline thanks you.",
  ];

  const naughtyDescriptions = [
    "You caused a little chaos.\nOn purpose.\nWe noticed 😈",
    "Dangerous takes.\nZero remorse.\nNaughty behavior confirmed.",
    "Chaos creator.\nImpact maker.\nWe'll allow it.",
    "You chose violence.\nSometimes.\nThe timeline felt it.",
  ];

  const description = judgment.isNice
    ? niceDescriptions[Math.floor(Math.random() * niceDescriptions.length)]
    : naughtyDescriptions[Math.floor(Math.random() * naughtyDescriptions.length)];

  return (
    <div className="flex h-[calc(100vh-100px)] flex-col items-center justify-start overflow-y-auto px-4 py-2 text-center">
      <div
        id="judgment-card"
        className={`relative isolate w-full max-w-[340px] overflow-hidden rounded-[28px] border border-white/10 p-5 transition-all duration-1000 ${animate ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        style={{ background: 'linear-gradient(155deg, #261b20 0%, #171015 72%)' }}
      >
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full opacity-10"
          style={{ backgroundColor: judgment.isNice ? '#65d49b' : '#ff766d' }}
        />
        <div className="relative z-10">
          <div className={`mb-4 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55 transition-opacity duration-700 delay-200 ${animate ? 'opacity-100' : 'opacity-0'}`}>
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {stats.year} · Naughty or Nice
          </div>

          <div className={`mb-5 flex items-center justify-center gap-3 transition-all duration-700 delay-300 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}>
            <img
              src={stats.pfp}
              alt={stats.username}
              className="h-12 w-12 rounded-full border-2 border-white/20 object-cover"
            />
            <div className="text-left">
              <p className="text-xs text-white/50">Your year on Farcaster</p>
              <p className="font-semibold text-white">@{stats.username}</p>
            </div>
          </div>

          <div className={`mb-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-5 transition-all duration-700 delay-500 ${animate ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-white/50">The timeline says</p>
            <p
              className="font-display text-[62px] font-black leading-none tracking-tight"
              style={{ color: judgment.isNice ? '#72e0a5' : '#ff8178' }}
            >
              {scoreValue}%
            </p>
            <p
              className="mt-1 text-sm font-bold uppercase tracking-[0.22em]"
              style={{ color: judgment.isNice ? '#72e0a5' : '#ff8178' }}
            >
              {judgment.isNice ? 'Nice' : 'Naughty'}
            </p>
          </div>

          <div className={`mb-3 inline-flex items-center gap-2 rounded-full border border-amber-200/15 bg-amber-100/[0.07] px-3.5 py-2 text-xs font-semibold text-amber-100 transition-all duration-700 delay-700 ${animate ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {judgment.badge}
          </div>

          <p className={`mb-4 whitespace-pre-line text-xs leading-relaxed text-white/70 transition-opacity duration-700 delay-800 ${animate ? 'opacity-100' : 'opacity-0'}`}>
            {description}
          </p>

          <div className={`grid grid-cols-2 gap-2 transition-opacity duration-700 delay-900 ${animate ? 'opacity-100' : 'opacity-0'}`}>
            <div className="rounded-xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5">
              <p className="text-lg font-bold tabular-nums text-emerald-300">{judgment.nicePoints.toLocaleString()}</p>
              <p className="text-[10px] uppercase tracking-wide text-white/50">Nice moments</p>
            </div>
            <div className="rounded-xl border border-rose-300/10 bg-rose-300/[0.06] px-3 py-2.5">
              <p className="text-lg font-bold tabular-nums text-rose-300">{judgment.naughtyPoints.toLocaleString()}</p>
              <p className="text-[10px] uppercase tracking-wide text-white/50">Naughty moments</p>
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-3 text-[9px] font-medium uppercase tracking-[0.18em] text-white/35">
            Made with care by @uniquebeing404
          </div>
        </div>
      </div>

      
      <div className={`mt-3 flex flex-col gap-2 transition-all duration-700 delay-1000 relative z-30 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={(e) => { e.stopPropagation(); onShare(); }}
            disabled={isGeneratingShare || isDownloading}
            className="bg-gradient-to-r from-christmas-green to-christmas-green-dark hover:from-christmas-green-light hover:to-christmas-green text-white px-3 py-2.5 rounded-full font-bold gap-2 text-sm pointer-events-auto disabled:opacity-70"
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
            text={`${judgment.isNice ? '😇' : '😈'} I'm ${judgment.score}% ${judgment.isNice ? 'NICE' : 'NAUGHTY'}! 🏅 ${judgment.badge} ${stats.year} Farcaster Wrapped 🎄`}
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
        
        {onProceedToEnergy && (
          <Button 
            onClick={(e) => { e.stopPropagation(); onProceedToEnergy(); }} 
            disabled={isDownloading || isGeneratingShare}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-5 py-2.5 rounded-full font-bold gap-2 text-sm pointer-events-auto disabled:opacity-70"
          >
            <Sparkles className="w-4 h-4" />
            Reveal My Energy
          </Button>
        )}
      </div>

    </div>
  );
};

export default MonthlyJudgmentSlide;

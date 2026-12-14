
import { useEffect, useState, useMemo } from 'react';

interface WelcomeSlideProps {
  username: string;
  pfp: string;
  year: number;
  periodLabel: string;
  followerCount: number | null;
  followingCount: number | null;
}

const welcomeTexts = [
{ main: "Ho ho ho... we’ve been keeping score all year 👀", sub: "Ready to see if you’ve been naughty or nice?" },
{ main: "Santa’s elves reviewed your yearly casts 🎅", sub: "It’s reveal time!" },
{ main: "Your year on Farcaster is wrapped up... 🎄", sub: "Let’s rate your timeline vibes!" },
{ main: "The North Pole audited your year of energy ❄️", sub: "Nice? Naughty? Or somewhere in between?" },
{ main: "Jingle bells, your year tells 🔔", sub: "Your posts have a story to tell!" },
];

const WelcomeSlide = ({ username, pfp, year, periodLabel, followerCount, followingCount }: WelcomeSlideProps) => {
  const [animate, setAnimate] = useState(false);
  
  const welcomeText = useMemo(() => welcomeTexts[Math.floor(Math.random() * welcomeTexts.length)], []);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-6 text-center">
      <div
        className={`relative isolate w-full max-w-md overflow-hidden rounded-[30px] border border-white/10 p-6 sm:p-8 transition-all duration-700 ${
          animate ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        style={{ background: 'linear-gradient(155deg, #261b20 0%, #171015 72%)' }}
      >
        <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-amber-200/[0.06]" />
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-200/15 bg-amber-100/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-100/80">
            <span className="text-amber-300">✦</span>
            Your Farcaster year
          </div>

          <div className={`mb-5 flex flex-col items-center transition-all duration-700 delay-200 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
            <img
              src={pfp}
              alt={username}
              className="mb-3 h-20 w-20 rounded-full border-2 border-amber-100/30 object-cover"
            />
            <p className="font-semibold text-white">@{username}</p>
          </div>

          <div className={`mb-5 transition-all duration-700 delay-300 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
            <h1 className="font-display text-6xl font-bold leading-none text-white">{year}</h1>
            <p className="mt-2 text-xs font-medium text-white/50">{periodLabel}</p>
            <h2 className="mt-4 font-display text-2xl font-bold text-amber-100">
              Naughty or Nice <span className="text-white/45">Wrapped</span>
            </h2>
          </div>

          <div className={`mb-5 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-4 transition-all duration-700 delay-400 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
            <p className="font-display text-lg font-semibold leading-snug text-white">{welcomeText.main}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/60">{welcomeText.sub}</p>
          </div>

          <div className={`grid grid-cols-2 gap-3 transition-all duration-700 delay-500 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
            <div className="rounded-2xl border border-emerald-200/15 bg-emerald-200/[0.06] px-3 py-3">
              <p className="font-display text-2xl font-bold tabular-nums text-emerald-200">
                {followerCount === null ? '—' : followerCount.toLocaleString()}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">Followers</p>
            </div>
            <div className="rounded-2xl border border-rose-200/15 bg-rose-200/[0.06] px-3 py-3">
              <p className="font-display text-2xl font-bold tabular-nums text-rose-200">
                {followingCount === null ? '—' : followingCount.toLocaleString()}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/55">Following</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeSlide;

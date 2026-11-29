
import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WelcomeSlideProps {
  username: string;
  pfp: string;
  followerCount: number | null;
  followingCount: number | null;
}

const welcomeTexts = [
{ main: "Ho ho ho... we’ve been spying on your December 👀", sub: "Ready to see if you’ve been naughty or nice?" },
{ main: "Santa’s elves stalked your December casts 🎅", sub: "It’s reveal time!" },
{ main: "December is almost wrapped up... 🎄", sub: "But first, let’s rate your timeline vibes!" },
{ main: "The North Pole audited your December energy ❄️", sub: "Nice? Naughty? Or somewhere in between?" },
{ main: "Jingle bells, your December tells 🔔", sub: "Your posts have a story to tell!" },
];

const WelcomeSlide = ({ username, pfp, followerCount, followingCount }: WelcomeSlideProps) => {
  const [animate, setAnimate] = useState(false);
  const navigate = useNavigate();
  
  const welcomeText = useMemo(() => welcomeTexts[Math.floor(Math.random() * welcomeTexts.length)], []);

  useEffect(() => {
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] text-center px-6">
      {/* Profile picture with glow */}
      <div 
        className={`relative mb-8 transition-all duration-700 ${
          animate ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        <div className="absolute inset-0 rounded-full bg-christmas-gold blur-2xl opacity-60 animate-pulse scale-125" />
        <div className="absolute inset-0 rounded-full bg-christmas-red blur-xl opacity-40 animate-pulse scale-110" style={{ animationDelay: '0.5s' }} />
        <img
          src={pfp}
          alt={username}
          className="w-32 h-32 rounded-full border-4 border-christmas-gold relative z-10 shadow-2xl"
        />
        <div className="absolute -bottom-2 -right-2 text-4xl z-20 animate-bounce">🎅</div>
        <div className="absolute -top-2 -left-2 text-2xl z-20 animate-float">⭐</div>
      </div>

      {/* Title */}
      <h1 
        className={`font-display text-4xl md:text-5xl font-bold mb-2 transition-all duration-700 delay-200 ${
          animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <span className="text-christmas-snow">December</span>
      </h1>
      <h2
        className={`font-display text-3xl md:text-4xl font-bold mb-2 transition-all duration-700 delay-300 ${
          animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <span className="text-gradient-gold">Naughty or Nice</span>
      </h2>
      <h3
        className={`font-display text-4xl md:text-5xl font-bold mb-6 transition-all duration-700 delay-350 ${
          animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <span className="text-christmas-red-light">Wrapped</span>
        <span className="ml-3 text-4xl">🎄</span>
      </h3>

      {/* Subtitle */}
      <p 
        className={`text-xl md:text-2xl text-christmas-snow font-medium max-w-md leading-relaxed transition-all duration-700 delay-400 ${
          animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        {welcomeText.main}
      </p>
      <p 
        className={`text-lg text-christmas-gold/80 mt-2 transition-all duration-700 delay-500 ${
          animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        {welcomeText.sub}
      </p>

      {/* Username badge */}
      <div 
        className={`mt-10 px-8 py-4 rounded-full bg-gradient-to-r from-christmas-red to-christmas-red-dark border-2 border-christmas-gold/40 shadow-lg transition-all duration-700 delay-600 ${
          animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <span className="text-christmas-gold font-bold text-lg">@{username}</span>
      </div>

      <div className={`mt-5 grid w-full max-w-sm grid-cols-2 gap-3 transition-all duration-700 delay-650 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="rounded-xl border-2 border-christmas-gold/40 bg-christmas-green px-4 py-3">
          <p className="font-display text-2xl font-bold text-christmas-gold">
            {followerCount === null ? '—' : followerCount.toLocaleString()}
          </p>
          <p className="text-sm font-semibold text-christmas-snow">Followers</p>
        </div>
        <div className="rounded-xl border-2 border-christmas-gold/40 bg-christmas-red px-4 py-3">
          <p className="font-display text-2xl font-bold text-christmas-gold">
            {followingCount === null ? '—' : followingCount.toLocaleString()}
          </p>
          <p className="text-sm font-semibold text-christmas-snow">Following</p>
        </div>
      </div>

      {/* Tip BLOOM Button */}
      <Button
        onClick={() => navigate('/bloom-tipping')}
        className={`mt-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-full font-bold gap-2 shadow-lg shadow-purple-500/30 border border-purple-400/30 transition-all duration-700 delay-700 ${
          animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <Coins className="w-4 h-4" />
        Tip BLOOM
      </Button>
    </div>
  );
};

export default WelcomeSlide;

import { useState, useCallback, useEffect } from 'react';
import { MonthlyStats, MonthlyJudgment } from '@/types/monthly';
import { useMonthlyWrappedData } from '@/hooks/useMonthlyWrappedData';
import { useEnergyQuiz } from '@/hooks/useEnergyQuiz';
import { useFarcaster } from '@/contexts/FarcasterContext';
import { useChristmasMusic } from '@/hooks/useChristmasMusic';
import Snowfall from './Snowfall';
import ChristmasLights from './ChristmasLights';
import ChristmasDecorations from './ChristmasDecorations';
import LoadingScreen from './LoadingScreen';
import WelcomeSlide from './slides/WelcomeSlide';
import MonthlyStatSlide from './slides/MonthlyStatSlide';
import MonthlyJudgmentSlide from './slides/MonthlyJudgmentSlide';
import EnergyIntroSlide from './slides/EnergyIntroSlide';
import EnergyQuizSlide from './slides/EnergyQuizSlide';
import EnergyRevealSlide from './slides/EnergyRevealSlide';
import SlideProgress from './SlideProgress';
import SlideNavigation from './SlideNavigation';
import MusicControl from './MusicControl';
import { useToast } from '@/hooks/use-toast';
import { sdk } from '@farcaster/miniapp-sdk';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { downloadCardImage } from '@/lib/download-card-image';
import html2canvas from 'html2canvas';
import { ExternalLink } from 'lucide-react';
import { getFarcasterAccountCounts } from '@/lib/farcaster-account-stats';


const FARCASTER_MINIAPP_URL = 'https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped';

const getCurrentPeriodLabel = () => {
  const now = new Date();
  const today = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(now);
  return `January 1 – ${today}, ${now.getUTCFullYear()}`;
};


const FarcasterOnlyGuard = () => (
  <div className="relative min-h-screen overflow-hidden flex items-center justify-center">
    <Snowfall />
    <ChristmasLights />
    <ChristmasDecorations />
    <div className="relative z-10 text-center px-6 max-w-md">
      <div className="christmas-card p-8 border-2 border-christmas-gold/30">
        <div className="text-6xl mb-6">🎄</div>
        <h1 className="font-display text-3xl font-bold text-christmas-gold mb-4">Naughty or Nice Wrapped</h1>
        <p className="text-christmas-snow/90 text-lg mb-2">This experience is exclusively available on Farcaster!</p>
        <p className="text-christmas-snow/60 text-sm mb-8">Open the Farcaster app to discover if you made Santa's nice list or naughty list this year. Your yearly Farcaster journey awaits! ❄️</p>
        <Button onClick={() => window.open(FARCASTER_MINIAPP_URL, '_blank')} className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white px-8 py-4 rounded-full font-bold gap-2 text-lg shadow-lg shadow-purple-500/30 border-2 border-purple-400/30">
          <ExternalLink className="w-5 h-5" />
          Open in Farcaster
        </Button>
        <p className="text-christmas-snow/40 text-xs mt-6">Made with ❄️ by @uniquebeing404</p>
      </div>
    </div>
  </div>
);

const WrappedApp = () => {
  const { user, isSDKLoaded, isInMiniApp } = useFarcaster();
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingStats, setIsFetchingStats] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { isMuted, toggleMute } = useChristmasMusic();
  const { toast } = useToast();

  // Energy quiz state
  const energyQuiz = useEnergyQuiz();
  const [energyQuizStarted, setEnergyQuizStarted] = useState(false);
  const [savedEnergyResult, setSavedEnergyResult] = useState<typeof energyQuiz.result>(null);

  const [stats, setStats] = useState<MonthlyStats>({
    fid: user?.fid || 12345,
    username: user?.username || 'uniquebeing404',
    pfp: user?.pfpUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=uniquebeing404',
    followerCount: null, followingCount: null,
    totalCasts: 0, replies: 0, likesReceived: 0, recastsReceived: 0,
    activeDays: 0, longestStreak: 0, mostActiveHour: 12,
    mostRepliedCast: null, peakMoment: null,
    lateNightPosts: 0, hasGapReturn: false, flavorTitles: [],
    periodLabel: getCurrentPeriodLabel(), year: new Date().getUTCFullYear(), topEngagedUsers: [],
  });

  // Store saved judgment from API
  const [savedJudgment, setSavedJudgment] = useState<MonthlyJudgment | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.fid) {
        setStats(prev => ({ ...prev, followerCount: null, followingCount: null, totalCasts: 50 + Math.floor(Math.random() * 100), replies: 30 + Math.floor(Math.random() * 50), likesReceived: 200 + Math.floor(Math.random() * 300), recastsReceived: 50 + Math.floor(Math.random() * 100), activeDays: 15 + Math.floor(Math.random() * 15), longestStreak: 3 + Math.floor(Math.random() * 7) }));
        setIsFetchingStats(false);
        return;
      }
      try {
        const { data, error } = await supabase.functions.invoke('fetch-monthly-stats', { body: { fid: user.fid } });
        if (error) throw error;
        if (data?.stats) {
          const accountCounts = getFarcasterAccountCounts(data.user);
          setStats(prev => ({ 
            ...prev, 
            fid: user.fid, 
            username: user.username, 
            pfp: user.pfpUrl,
            followerCount: accountCounts.followerCount,
            followingCount: accountCounts.followingCount,
            totalCasts: data.stats.totalCasts || 0,
            replies: data.stats.replies || 0, 
            likesReceived: data.stats.likesReceived || 0, 
            recastsReceived: data.stats.recastsReceived || 0, 
            activeDays: data.stats.activeDays || 0, 
            longestStreak: data.stats.longestStreak || 0,
            mostActiveHour: data.stats.mostActiveHour || 12,
            mostRepliedCast: data.stats.mostRepliedCast,
            peakMoment: data.stats.peakMoment,
            lateNightPosts: data.stats.lateNightPosts || 0,
            hasGapReturn: data.stats.hasGapReturn || false,
            flavorTitles: data.stats.flavorTitles || [],
            periodLabel: data.stats.periodLabel || getCurrentPeriodLabel(),
            year: data.stats.year || new Date().getUTCFullYear(),
            topEngagedUsers: data.stats.topEngagedUsers || [],
          }));
          
          if (data.stats.judgment) {
            setSavedJudgment(data.stats.judgment);
          }
          
          if (data.energy_result) {
            console.log('Found saved energy result:', data.energy_result);
            setSavedEnergyResult(data.energy_result);
          }
        }
      } catch {
        setStats(prev => ({ ...prev, fid: user.fid, username: user.username, pfp: user.pfpUrl, followerCount: null, followingCount: null, totalCasts: 75, replies: 40, likesReceived: 300, recastsReceived: 80, activeDays: 20, longestStreak: 5, periodLabel: getCurrentPeriodLabel(), year: new Date().getUTCFullYear() }));
      } finally { setIsFetchingStats(false); }
    };
    if (isSDKLoaded) fetchStats();
  }, [user?.fid, isSDKLoaded]);

  const { slides, judgment } = useMonthlyWrappedData(stats, savedJudgment);
  
  // Slide structure:
  // 0: Welcome
  // 1 to slides.length: Stats slides
  // slides.length + 1: Judgment slide
  // slides.length + 2: Energy intro slide
  // slides.length + 3 to slides.length + 7: Quiz questions (5)
  // slides.length + 8: Energy reveal slide
  const judgmentSlideIndex = slides.length + 1;
  const energyIntroSlideIndex = slides.length + 2;
  const energyQuizStartIndex = slides.length + 3;
  const energyRevealSlideIndex = slides.length + 8;
  const totalSlides = slides.length + 9; // Welcome + stats + judgment + energy intro + 5 questions + reveal
  
  const isJudgmentSlide = currentSlide === judgmentSlideIndex;
  const isEnergyIntroSlide = currentSlide === energyIntroSlideIndex;
  const isEnergyQuizSlide = currentSlide >= energyQuizStartIndex && currentSlide < energyRevealSlideIndex;
  const isEnergyRevealSlide = currentSlide === energyRevealSlideIndex;
  const isLastSlide = currentSlide === totalSlides - 1;
  const isFirstSlide = currentSlide === 0;

  const handleNext = useCallback(() => { 
    if (currentSlide < totalSlides - 1) setCurrentSlide(prev => prev + 1); 
  }, [currentSlide, totalSlides]);
  
  const handlePrev = useCallback(() => { 
    if (currentSlide > 0) setCurrentSlide(prev => prev - 1); 
  }, [currentSlide]);

  const handleTap = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a')) return;
    
    // Don't allow tap navigation during quiz questions or on special slides
    if (isEnergyQuizSlide || isJudgmentSlide || isEnergyIntroSlide || isEnergyRevealSlide) return;
    
    const clientX = 'touches' in e ? e.changedTouches?.[0]?.clientX || 0 : (e as React.MouseEvent).clientX;
    const tapZone = clientX / window.innerWidth;
    if (tapZone < 0.4) { if (!isFirstSlide) handlePrev(); } else { if (!isLastSlide) handleNext(); }
  }, [handleNext, handlePrev, isLastSlide, isFirstSlide, isEnergyQuizSlide, isJudgmentSlide, isEnergyIntroSlide, isEnergyRevealSlide]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't allow keyboard nav during quiz
      if (isEnergyQuizSlide) return;
      
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { 
        if (!isLastSlide && !isJudgmentSlide && !isEnergyIntroSlide && !isEnergyRevealSlide) handleNext(); 
      }
      else if (e.key === 'ArrowLeft') { 
        if (!isFirstSlide) handlePrev(); 
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, isLastSlide, isFirstSlide, isEnergyQuizSlide, isJudgmentSlide, isEnergyIntroSlide, isEnergyRevealSlide]);

  const [isGeneratingShare, setIsGeneratingShare] = useState(false);
  const [isDownloadingCard, setIsDownloadingCard] = useState(false);

  const handleCardDownload = async (cardId: string, filename: string) => {
    setIsDownloadingCard(true);
    try {
      await downloadCardImage(cardId, filename);
      toast({ title: "Download started", description: `${filename}.png should appear in your downloads` });
    } catch (err) {
      console.error('Card download error:', err);
      toast({ title: "Download failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsDownloadingCard(false);
    }
  };

  // Contract address on Base network
  const CONTRACT_ADDRESS = '0x301dA08F829F9da52eBe7fF1F6d1f0c3E2017d38';
  const MICRO_AMOUNT = '0x2540BE400'; // 0.00000001 ETH in hex (10000000000 wei)

  const sendMicroTransaction = async (): Promise<boolean> => {
    if (!isInMiniApp || !sdk?.wallet?.ethProvider) {
      console.log('Wallet not available, skipping transaction');
      return true;
    }

    try {
      toast({ title: "🎁 Supporting the app...", description: "Confirm the transaction" });
      
      const provider = sdk.wallet.ethProvider;
      const accounts = await provider.request({ method: 'eth_requestAccounts' }) as string[];
      if (!accounts || accounts.length === 0) {
        console.log('No accounts available');
        return true;
      }

      const txHash = await provider.request({
        method: 'eth_sendTransaction',
        params: [{
          from: accounts[0],
          to: CONTRACT_ADDRESS,
          value: MICRO_AMOUNT,
          chainId: '0x2105',
        }],
      });

      console.log('Transaction sent:', txHash);
      toast({ title: "✅ Thanks for supporting!", description: "Generating your card..." });
      return true;
    } catch (err) {
      console.log('Transaction skipped or failed:', err);
      return true;
    }
  };

  const handleShare = async () => {
    const topTags = getTopUserTags();
    const shareText = `${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨\n\nI'm ${judgment.score}% ${judgment.isNice ? 'NICE' : 'NAUGHTY'} — ${judgment.badge}!\n\nThe timeline has spoken. 🎅${topTags}`;
    
    setIsGeneratingShare(true);

    try {
      await sendMicroTransaction();
      toast({ title: "🎨 Generating your card...", description: "This takes a few seconds" });

      const cardElement = document.getElementById('judgment-card');
      if (!cardElement) throw new Error('Card element not found');

      const canvas = await html2canvas(cardElement, {
        backgroundColor: '#1a0505',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to create blob'));
        }, 'image/png', 0.95);
      });

      const filename = `share-cards/${stats.username}-${Date.now()}.png`;
      const { error: uploadError } = await supabase.storage
        .from('share-images')
        .upload(filename, blob, { contentType: 'image/png', upsert: true });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage.from('share-images').getPublicUrl(filename);
      const imageUrl = urlData.publicUrl;
      console.log('Share image captured and uploaded:', imageUrl);

      if (sdk?.actions?.composeCast) {
        try {
          const result = await sdk.actions.composeCast({ 
            text: shareText, 
            embeds: [imageUrl, 'https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped'] 
          });
          console.log('composeCast result:', result);
          toast({ title: "🎄 Shared!", description: "Your verdict has been posted" });
        } catch (castError) {
          console.error('composeCast error:', castError);
          await navigator.clipboard.writeText(`${shareText}\n\nMy Wrapped: ${imageUrl}\n\nGet yours: https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped`);
          toast({ title: "🎄 Copied!", description: "Paste to share" });
        }
      } else {
        await navigator.clipboard.writeText(`${shareText}\n\nMy Wrapped: ${imageUrl}\n\nGet yours: https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped`);
        toast({ title: "🎄 Copied!", description: "Paste to share" });
      }
    } catch (err) {
      console.error('Share error:', err);
      toast({ title: "Failed to generate", description: "Please try again", variant: "destructive" });
    } finally {
      setIsGeneratingShare(false);
    }
  };

  // Energy share handler
  const handleEnergyShare = async () => {
    const personality = savedEnergyResult || energyQuiz.result;
    if (!personality) return;
    
    const topTags = getTopUserTags();
    const shareText = `🎅✨ ${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 — my energy!\n\nApparently I'm ${personality.name} — ${personality.shareCaption}${topTags}`;
    
    setIsGeneratingShare(true);

    try {
      await sendMicroTransaction();
      toast({ title: "✨ Generating your energy card...", description: "This takes a few seconds" });

      const cardElement = document.getElementById('energy-card');
      if (!cardElement) throw new Error('Card element not found');

      const canvas = await html2canvas(cardElement, {
        backgroundColor: '#1a0505',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to create blob'));
        }, 'image/png', 0.95);
      });

      const filename = `energy-cards/${stats.username}-${Date.now()}.png`;
      const { error: uploadError } = await supabase.storage
        .from('share-images')
        .upload(filename, blob, { contentType: 'image/png', upsert: true });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage.from('share-images').getPublicUrl(filename);
      const imageUrl = urlData.publicUrl;
      console.log('Energy card captured and uploaded:', imageUrl);

      if (sdk?.actions?.composeCast) {
        try {
          const result = await sdk.actions.composeCast({ 
            text: shareText, 
            embeds: [imageUrl, 'https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped'] 
          });
          console.log('composeCast result:', result);
          toast({ title: "✨ Shared!", description: "Your energy has been posted" });
        } catch (castError) {
          console.error('composeCast error:', castError);
          await navigator.clipboard.writeText(`${shareText}\n\nMy Energy: ${imageUrl}\n\nGet yours: https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped`);
          toast({ title: "✨ Copied!", description: "Paste to share" });
        }
      } else {
        await navigator.clipboard.writeText(`${shareText}\n\nMy Energy: ${imageUrl}\n\nGet yours: https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped`);
        toast({ title: "✨ Copied!", description: "Paste to share" });
      }
    } catch (err) {
      console.error('Share error:', err);
      toast({ title: "Failed to generate", description: "Please try again", variant: "destructive" });
    } finally {
      setIsGeneratingShare(false);
    }
  };

  // Generate tags for top engaged users
  const getTopUserTags = () => {
    if (!stats.topEngagedUsers || stats.topEngagedUsers.length === 0) return '';
    const tags = stats.topEngagedUsers.slice(0, 4).map(u => `@${u.username}`).join(' ');
    return `\n\n${tags}`;
  };

  // Stat slide share handler - fun yearly captions with top user tags
  const handleStatShare = async (slide: typeof slides[0]) => {
    const topTags = getTopUserTags();
    
    const funCaptions: Record<string, string[]> = {
      'total-casts': [
        `I dropped ${slide.value} casts this year 🎄\n\nSanta saw every single one.\nNo regrets.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
        `${slide.value} casts this year.\n\nI talked my talk.\nThe timeline listened.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🎅`,
        `This year gave me ${slide.value} things to say.\n\nI said them all.\nLoudly.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🔥`,
      ],
      'replies-received': [
        `${slide.value} people replied to me this year 💬\n\nI started conversations.\nThey couldn't resist.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
        `This year brought me ${slide.value} replies.\n\nI said things.\nPeople had opinions.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🎄`,
        `${slide.value} replies this year.\n\nMy casts? Irresistible.\nMy takes? Undeniable.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🎅`,
      ],
      'recasts-received': [
        `My words traveled ${slide.value} times this year 🔄\n\nPeople didn't just read.\nThey spread the gospel.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
        `${slide.value} recasts this year.\n\nMy energy? Contagious.\nMy influence? Growing.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🎄`,
        `This year saw ${slide.value} people share my thoughts.\n\nI'm basically a movement now.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🚀`,
      ],
      'likes-received': [
        `${slide.value} hearts collected this year ❤️\n\nThe timeline loved me.\nRepeatedly.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
        `This year brought me ${slide.value} likes.\n\nI'm not saying I'm lovable.\nBut the numbers don't lie.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 💙`,
        `${slide.value} people smashed that heart button for me this year.\n\nValidation: unlocked.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🎅`,
      ],
      'active-days': [
        `I showed up ${slide.value} days this year 🔥\n\nConsistency is my love language.\nThe timeline knows.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
        `${slide.value} active days this year.\n\nI didn't miss a beat.\nThe elves were impressed.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🎄`,
        `This year saw me online ${slide.value} days.\n\nTouch grass?\nNever heard of her.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 😈`,
      ],
      'peak-moment': [
        `My biggest moment this year hit ${slide.value} total engagement ⚡\n\nOne cast.\nMaximum chaos.\nMain character activated.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
        `${slide.value} engagement on my peak cast this year.\n\nI broke the internet.\nBriefly.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 🔥`,
      ],
      'late-night': [
        `${slide.value} late-night bangers this year 🌙\n\nThe best takes drop after midnight.\nProven fact.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 😈`,
        `This year gave us ${slide.value} viral moments.\n\nNaughty behavior?\nMaybe.\nWorth it?\nAlways.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
      ],
      'most-active-hour': [
        `My power hour this year: ${slide.value} ⏰\n\nThis is when I hit different.\nThe algorithm knows.${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`,
      ],
    };

    const captions = funCaptions[slide.id] || [`Check out my yearly stats! 🎄${topTags}\n\n${stats.year} Yearly Naughty-or-Nice Wrapped by @uniquebeing404 ✨`];
    const shareText = captions[Math.floor(Math.random() * captions.length)];

    setIsGeneratingShare(true);

    try {
      // Wait for transaction to confirm before sharing
      const txSuccess = await sendMicroTransaction();
      if (!txSuccess) {
        toast({ title: "Transaction needed", description: "Please confirm to share" });
        setIsGeneratingShare(false);
        return;
      }
      
      toast({ title: "🎨 Generating your card...", description: "This takes a few seconds" });

      const cardElement = document.getElementById(`stat-card-${slide.id}`);
      if (!cardElement) throw new Error('Card element not found');

      const canvas = await html2canvas(cardElement, {
        backgroundColor: '#1a0505',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to create blob'));
        }, 'image/png', 0.95);
      });

      const filename = `stat-cards/${stats.username}-${slide.id}-${Date.now()}.png`;
      const { error: uploadError } = await supabase.storage
        .from('share-images')
        .upload(filename, blob, { contentType: 'image/png', upsert: true });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage.from('share-images').getPublicUrl(filename);
      const imageUrl = urlData.publicUrl;
      console.log('Stat card captured and uploaded:', imageUrl);

      if (sdk?.actions?.composeCast) {
        try {
          const result = await sdk.actions.composeCast({ 
            text: shareText, 
            embeds: [imageUrl, 'https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped'] 
          });
          console.log('composeCast result:', result);
          toast({ title: "🎄 Shared!", description: "Your stat has been posted" });
        } catch (castError) {
          console.error('composeCast error:', castError);
          await navigator.clipboard.writeText(`${shareText}\n\nMy Stat: ${imageUrl}\n\nGet yours: https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped`);
          toast({ title: "🎄 Copied!", description: "Paste to share" });
        }
      } else {
        await navigator.clipboard.writeText(`${shareText}\n\nMy Stat: ${imageUrl}\n\nGet yours: https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped`);
        toast({ title: "🎄 Copied!", description: "Paste to share" });
      }
    } catch (err) {
      console.error('Share error:', err);
      toast({ title: "Failed to generate", description: "Please try again", variant: "destructive" });
    } finally {
      setIsGeneratingShare(false);
    }
  };

  // Handle proceeding from judgment to energy quiz
  const handleProceedToEnergy = useCallback(() => {
    setCurrentSlide(energyIntroSlideIndex);
  }, [energyIntroSlideIndex]);

  // Handle starting energy quiz - skip if already have saved result
  const handleStartEnergyQuiz = useCallback(() => {
    if (savedEnergyResult) {
      // Skip directly to reveal if we have saved result
      setCurrentSlide(energyRevealSlideIndex);
    } else {
      setEnergyQuizStarted(true);
      setCurrentSlide(energyQuizStartIndex);
    }
  }, [energyQuizStartIndex, energyRevealSlideIndex, savedEnergyResult]);

  // Save energy result when quiz completes
  const saveEnergyResult = useCallback(async (result: typeof energyQuiz.result) => {
    if (!result || !user?.fid) return;
    
    try {
      const { error } = await supabase.functions.invoke('save-energy-result', { 
        body: { fid: user.fid, energy_result: result } 
      });
      if (error) console.error('Failed to save energy result:', error);
      else console.log('Energy result saved successfully');
    } catch (err) {
      console.error('Error saving energy result:', err);
    }
  }, [user?.fid]);

  // Handle quiz answer selection - auto advances through quiz
  const handleQuizAnswer = useCallback((optionLabel: string) => {
    energyQuiz.selectAnswer(optionLabel);
    
    // Auto-advance handled by hook, but we need to update slide
    setTimeout(() => {
      if (energyQuiz.currentQuestionIndex < energyQuiz.totalQuestions - 1) {
        setCurrentSlide(prev => prev + 1);
      } else {
        // Move to reveal slide and save result
        setCurrentSlide(energyRevealSlideIndex);
      }
    }, 400);
  }, [energyQuiz, energyRevealSlideIndex]);

  // Save result when quiz completes
  useEffect(() => {
    if (energyQuiz.isQuizComplete && energyQuiz.result && !savedEnergyResult) {
      saveEnergyResult(energyQuiz.result);
      setSavedEnergyResult(energyQuiz.result);
    }
  }, [energyQuiz.isQuizComplete, energyQuiz.result, savedEnergyResult, saveEnergyResult]);

  const handleLoadingComplete = useCallback(() => setIsLoading(false), []);

  if (isSDKLoaded && !isInMiniApp) return <FarcasterOnlyGuard />;

  if (!isSDKLoaded || isFetchingStats) {
    return (<div className="relative min-h-screen overflow-hidden"><Snowfall /><ChristmasLights /><ChristmasDecorations /><LoadingScreen onComplete={() => {}} username={stats.username} pfp={stats.pfp} /></div>);
  }

  const renderSlide = () => {
    // Welcome slide
    if (currentSlide === 0) {
      return (
        <WelcomeSlide
          username={stats.username}
          pfp={stats.pfp}
          year={stats.year}
          periodLabel={stats.periodLabel}
          followerCount={stats.followerCount}
          followingCount={stats.followingCount}
        />
      );
    }
    
    // Stats slides
    if (currentSlide >= 1 && currentSlide <= slides.length) {
      return (
        <MonthlyStatSlide 
          key={slides[currentSlide - 1].id} 
          slide={slides[currentSlide - 1]} 
          stats={stats}
          onShare={() => handleStatShare(slides[currentSlide - 1])}
          onDownload={() => handleCardDownload(
            `stat-card-${slides[currentSlide - 1].id}`,
            `${stats.username}-${slides[currentSlide - 1].id}-${stats.year}`,
          )}
          isGeneratingShare={isGeneratingShare}
          isDownloading={isDownloadingCard}
        />
      );
    }
    
    // Judgment slide
    if (currentSlide === judgmentSlideIndex) {
      return (
        <MonthlyJudgmentSlide 
          stats={stats} 
          judgment={judgment} 
          onShare={handleShare} 
          onDownload={() => handleCardDownload('judgment-card', `${stats.username}-verdict-${stats.year}`)}
          isGeneratingShare={isGeneratingShare}
          isDownloading={isDownloadingCard}
          onProceedToEnergy={handleProceedToEnergy}
        />
      );
    }
    
    // Energy intro slide
    if (currentSlide === energyIntroSlideIndex) {
      return <EnergyIntroSlide onStart={handleStartEnergyQuiz} />;
    }
    
    // Energy quiz slides
    if (currentSlide >= energyQuizStartIndex && currentSlide < energyRevealSlideIndex) {
      const questionIndex = currentSlide - energyQuizStartIndex;
      const question = energyQuiz.currentQuestion;
      
      // Make sure we show the correct question based on slide
      if (question && questionIndex === energyQuiz.currentQuestionIndex) {
        return (
          <EnergyQuizSlide
            question={question}
            questionIndex={questionIndex}
            totalQuestions={energyQuiz.totalQuestions}
            selectedAnswer={energyQuiz.getSelectedAnswer(question.id)}
            onSelectAnswer={handleQuizAnswer}
          />
        );
      }
      
      // Fallback for viewing previous questions
      const questions = [1, 2, 3, 4, 5];
      const qId = questions[questionIndex];
      const q = { id: qId, question: '', options: [] };
      return (
        <EnergyQuizSlide
          question={energyQuiz.currentQuestion || q as any}
          questionIndex={questionIndex}
          totalQuestions={5}
          selectedAnswer={null}
          onSelectAnswer={() => {}}
        />
      );
    }
    
    // Energy reveal slide - use saved result or quiz result
    const energyResultToShow = savedEnergyResult || energyQuiz.result;
    if (currentSlide === energyRevealSlideIndex && energyResultToShow) {
      return (
        <EnergyRevealSlide
          personality={energyResultToShow}
          stats={stats}
          onShare={handleEnergyShare}
          onDownload={() => handleCardDownload('energy-card', `${stats.username}-energy-${stats.year}`)}
          isGeneratingShare={isGeneratingShare}
          isDownloading={isDownloadingCard}
        />
      );
    }

    return (
      <WelcomeSlide
        username={stats.username}
        pfp={stats.pfp}
        year={stats.year}
        periodLabel={stats.periodLabel}
        followerCount={stats.followerCount}
        followingCount={stats.followingCount}
      />
    );
  };

  // Calculate progress - don't count quiz internals in main progress
  const getProgressSlide = () => {
    if (currentSlide <= judgmentSlideIndex) {
      return currentSlide;
    }
    if (currentSlide === energyIntroSlideIndex) {
      return judgmentSlideIndex + 1;
    }
    if (isEnergyQuizSlide) {
      return judgmentSlideIndex + 2;
    }
    if (currentSlide === energyRevealSlideIndex) {
      return judgmentSlideIndex + 3;
    }
    return currentSlide;
  };

  const progressTotalSlides = judgmentSlideIndex + 4; // Welcome + stats + judgment + energy intro + quiz + reveal

  // Determine which nav buttons to show
  const showPrevNav = currentSlide > 0 && !isEnergyQuizSlide;
  const showNextNav = currentSlide < totalSlides - 1 && !isJudgmentSlide && !isEnergyIntroSlide && !isEnergyQuizSlide && !isEnergyRevealSlide;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Snowfall /><ChristmasLights /><ChristmasDecorations /><MusicControl isMuted={isMuted} onToggle={toggleMute} />
      {isLoading ? <LoadingScreen onComplete={handleLoadingComplete} username={stats.username} pfp={stats.pfp} /> : (
        <>
          {!isLastSlide && !isJudgmentSlide && !isEnergyIntroSlide && !isEnergyQuizSlide && !isEnergyRevealSlide && (
            <div className="fixed inset-0 z-20 pointer-events-auto" onClick={handleTap} />
          )}
          <div className="relative z-30 pb-24 pt-12 min-h-screen pointer-events-none">
            <div className="pointer-events-auto">{renderSlide()}</div>
          </div>
          <SlideNavigation 
            onPrev={handlePrev}
            onNext={handleNext}
            showPrev={showPrevNav}
            showNext={showNextNav}
          />
          <SlideProgress currentSlide={getProgressSlide()} totalSlides={progressTotalSlides} />
        </>
      )}
    </div>
  );
};

export default WrappedApp;

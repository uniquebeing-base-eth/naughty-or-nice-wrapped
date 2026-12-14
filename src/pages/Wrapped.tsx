
import { useState, useEffect } from 'react';
import { useFarcaster } from '@/contexts/FarcasterContext';
import { Button } from '@/components/ui/button';
import { Share2, ArrowLeft, ExternalLink, Calendar, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { sdk } from '@farcaster/miniapp-sdk';
import html2canvas from 'html2canvas';
import { downloadCardImage } from '@/lib/download-card-image';
import ShareOnXButton from '@/components/ShareOnXButton';

const FARCASTER_MINIAPP_URL = 'https://farcaster.xyz/miniapps/m0Hnzx2HWtB5/naughty-or-nice-wrapped';

// Contract address for gasless transaction
const CONTRACT_ADDRESS = '0x301dA08F829F9da52eBe7fF1F6d1f0c3E2017d38';
const MICRO_AMOUNT = '0x2540BE400'; // 0.00000001 ETH

interface SavedJudgment {
  score: number;
  isNice: boolean;
  badge: string;
  nicePoints?: number;
  naughtyPoints?: number;
}

interface SavedStats {
  replies?: number;
  likes_given?: number;
  likes_received?: number;
  recasts_given?: number;
  active_days?: number;
  silent_days?: number;
  longest_streak?: number;
  most_active_hour?: number;
  top_channel?: string;
  judgment?: SavedJudgment;
  topEngagedUsers?: { username: string }[];
}

const Wrapped = () => {
  const { user, isSDKLoaded, isInMiniApp } = useFarcaster();
  const { toast } = useToast();
  const [judgment, setJudgment] = useState<SavedJudgment | null>(null);
  const [recap, setRecap] = useState<SavedStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [isDownloadingCard, setIsDownloadingCard] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [topEngagedUsers, setTopEngagedUsers] = useState<{ username: string }[]>([]);


  useEffect(() => {
    const fetchVerdict = async () => {
      if (!user?.fid) {
        setIsLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('wrapped_stats')
          .select('stats')
          .eq('fid', user.fid)
          .maybeSingle();

        if (error) throw error;

        if (data?.stats) {
          const stats = data.stats as SavedStats;
          setRecap(stats);
          if (stats.judgment) {
            setJudgment(stats.judgment);
          }
          if (stats.topEngagedUsers) {
            setTopEngagedUsers(stats.topEngagedUsers);
          }
        }

      } catch (err) {
        console.error('Error fetching verdict:', err);
      } finally {
        setIsLoading(false);
        setTimeout(() => setAnimate(true), 100);
      }
    };

    if (isSDKLoaded) fetchVerdict();
  }, [user?.fid, isSDKLoaded]);

  // Get top user tags for sharing
  const getTopUserTags = () => {
    if (!topEngagedUsers || topEngagedUsers.length === 0) return '';
    const tags = topEngagedUsers.slice(0, 4).map(u => `@${u.username}`).join(' ');
    return `\n\n${tags}`;
  };

  // Gasless transaction before sharing
  const sendMicroTransaction = async (): Promise<boolean> => {
    if (!isInMiniApp || !sdk?.wallet?.ethProvider) {
      console.log('Wallet not available, skipping transaction');
      return true;
    }

    try {
      toast({ title: "🎁 Supporting the app...", description: "Confirm the micro transaction" });
      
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
    if (!judgment) return;
    
    setIsSharing(true);
    const topTags = getTopUserTags();
    const shareText = `🎁 Naughty or Nice Wrapped by @uniquebeing404\n\nI'm ${judgment.score}% ${judgment.isNice ? 'NICE' : 'NAUGHTY'} — ${judgment.badge}!\n\nThe timeline has spoken. See you next December! 🎅${topTags}`;

    try {
      await sendMicroTransaction();
      toast({ title: "🎨 Generating your card...", description: "This takes a few seconds" });

      const cardElement = document.getElementById('verdict-card');
      if (!cardElement) throw new Error('Card element not found');

      const canvas = await html2canvas(cardElement, {
        backgroundColor: '#1a0a15',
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

      const filename = `wrapped-cards/${user?.username}-${Date.now()}.png`;
      const { error: uploadError } = await supabase.storage
        .from('share-images')
        .upload(filename, blob, { contentType: 'image/png', upsert: true });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage.from('share-images').getPublicUrl(filename);
      const imageUrl = urlData.publicUrl;

      if (sdk?.actions?.composeCast) {
        await sdk.actions.composeCast({ 
          text: shareText, 
          embeds: [imageUrl, FARCASTER_MINIAPP_URL] 
        });
        toast({ title: "🎁 Shared!", description: "Your verdict has been posted" });
      } else {
        await navigator.clipboard.writeText(`${shareText}\n\nGet yours: ${FARCASTER_MINIAPP_URL}`);
        toast({ title: "📋 Copied!", description: "Paste to share" });
      }
    } catch (err) {
      console.error('Share error:', err);
      toast({ title: "Failed to generate", description: "Please try again", variant: "destructive" });
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownloadCard = async () => {
    setIsDownloadingCard(true);
    try {
      const filename = `${user?.username || 'wrapped'}-verdict`;
      await downloadCardImage('verdict-card', filename);
      toast({ title: "Download started", description: `${filename}.png should appear in your downloads` });
    } catch (err) {
      console.error('Card download error:', err);
      toast({ title: "Download failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsDownloadingCard(false);
    }
  };

  if (isSDKLoaded && !isInMiniApp) {
    return (
      <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1a0a15] via-[#0f0a15] to-[#0a0510]">
        <div className="text-center px-6 max-w-md">
          <div className="p-8 rounded-3xl bg-gradient-to-b from-white/5 to-white/[0.02] border border-white/10">
            <div className="text-6xl mb-6">🎁</div>
            <h1 className="font-display text-3xl font-bold text-white mb-4">Wrapped</h1>
            <p className="text-white/60 mb-8">Open in Farcaster to view your verdict</p>
            <Button onClick={() => window.open(FARCASTER_MINIAPP_URL, '_blank')} className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-8 py-4 rounded-full font-bold gap-2">
              <ExternalLink className="w-5 h-5" />
              Open in Farcaster
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1a0a15] via-[#0f0a15] to-[#0a0510]">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎁</div>
          <p className="text-white/60">Loading your verdict...</p>
        </div>
      </div>
    );
  }

  if (!judgment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1a0a15] via-[#0f0a15] to-[#0a0510] px-6">
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-4">🎁</div>
          <h2 className="font-display text-2xl font-bold text-white mb-4">No Verdict Yet</h2>
          <p className="text-white/60 mb-4">You haven't received your Naughty or Nice verdict yet.</p>
          
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-6">
            <div className="flex items-center gap-2 text-amber-400 mb-2">
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-bold">Annual Event</span>
            </div>
            <p className="text-white/50 text-sm">
              Wrapped happens once a year in December. Come back next December to see your verdict!
            </p>
          </div>
          
          <Link to="/">
            <Button className="bg-white/10 hover:bg-white/20 text-white rounded-full gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const verdictColor = judgment.isNice ? 'from-green-500 to-emerald-600' : 'from-red-500 to-rose-600';
  const verdictAccent = judgment.isNice ? '#72e0a5' : '#ff8178';
  const verdictText = judgment.isNice ? 'NICE' : 'NAUGHTY';

  const fmt = (n?: number) => (n === undefined || n === null ? '—' : n.toLocaleString());
  const recapItems = [
    { label: 'Replies', value: fmt(recap?.replies), emoji: '💬' },
    { label: 'Likes given', value: fmt(recap?.likes_given), emoji: '❤️' },
    { label: 'Likes received', value: fmt(recap?.likes_received), emoji: '✨' },
    { label: 'Recasts given', value: fmt(recap?.recasts_given), emoji: '🔁' },
    { label: 'Active days', value: fmt(recap?.active_days), emoji: '🔥' },
    { label: 'Silent days', value: fmt(recap?.silent_days), emoji: '😴' },
  ];


  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a0a15] via-[#0f0a15] to-[#0a0510] px-4 py-8">
      {/* Back button */}
      <Link 
        to="/" 
        className="fixed top-4 left-4 z-50 flex items-center gap-2 text-white/60 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm font-medium">Back</span>
      </Link>

      <div className="flex flex-col items-center justify-center min-h-screen pt-8">
        {/* Verdict Card */}
        <div 
          id="verdict-card"
          className={`relative isolate w-full max-w-sm overflow-hidden rounded-[28px] border border-white/10 p-6 transition-all duration-700 ${animate ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
          style={{ background: 'linear-gradient(155deg, #261b20 0%, #171015 72%)' }}
        >
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full opacity-10"
            style={{ backgroundColor: verdictAccent }}
          />
          <div className="relative z-10 text-center">
            <div className="mb-5 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
              <span className="text-amber-300">✦</span>
              Your Farcaster year
              <span className="text-amber-300">✦</span>
            </div>

            {user?.pfpUrl && (
              <div className="mb-3 flex justify-center">
                <img
                  src={user.pfpUrl}
                  alt={user.username}
                  className="h-16 w-16 rounded-full border-2 border-white/20 object-cover"
                />
              </div>
            )}
            <p className="mb-5 text-sm font-semibold text-white/85">@{user?.username}</p>

            <div className="mb-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-5">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.24em] text-white/50">The timeline says</p>
              <p className="font-display text-[62px] font-black leading-none tracking-tight" style={{ color: verdictAccent }}>
                {judgment.score}%
              </p>
              <p className="mt-1 text-sm font-bold uppercase tracking-[0.22em]" style={{ color: verdictAccent }}>
                {verdictText}
              </p>
            </div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200/15 bg-amber-100/[0.07] px-4 py-2 text-sm font-semibold text-amber-100">
              <span className="text-amber-300">✦</span>
              {judgment.badge}
            </div>

            {(judgment.nicePoints !== undefined || judgment.naughtyPoints !== undefined) && (
              <div className="mb-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5">
                  <p className="text-lg font-bold tabular-nums text-emerald-300">
                    {(judgment.nicePoints ?? 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] uppercase tracking-wide text-white/50">Nice moments</p>
                </div>
                <div className="rounded-xl border border-rose-300/10 bg-rose-300/[0.06] px-3 py-2.5">
                  <p className="text-lg font-bold tabular-nums text-rose-300">
                    {(judgment.naughtyPoints ?? 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] uppercase tracking-wide text-white/50">Naughty moments</p>
                </div>
              </div>
            )}

            <div className="border-t border-white/10 pt-3 text-[9px] font-medium uppercase tracking-[0.18em] text-white/35">
              Made with care by @uniquebeing404
            </div>
          </div>
        </div>

        {/* Recap preview of the full wrapped */}
        {recap && (
          <div className={`w-full max-w-sm mt-6 transition-all duration-500 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <h3 className="font-display text-lg font-bold text-white/90 mb-3 text-center">
              🎞️ Your Wrapped Recap
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {recapItems.map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center"
                >
                  <div className="text-2xl mb-1">{item.emoji}</div>
                  <p className="font-display text-xl font-bold text-white">{item.value}</p>
                  <p className="text-white/50 text-[11px] uppercase tracking-wide">{item.label}</p>
                </div>
              ))}
            </div>
            {(judgment.nicePoints !== undefined || judgment.naughtyPoints !== undefined) && (
              <div className="mt-3 flex gap-3">
                <div className="flex-1 p-3 rounded-2xl bg-green-500/10 border border-green-500/20 text-center">
                  <p className="font-display text-lg font-bold text-green-400">
                    {(judgment.nicePoints ?? 0).toLocaleString()}
                  </p>
                  <p className="text-white/50 text-[11px] uppercase">Nice moments</p>
                </div>
                <div className="flex-1 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-center">
                  <p className="font-display text-lg font-bold text-red-400">
                    {(judgment.naughtyPoints ?? 0).toLocaleString()}
                  </p>
                  <p className="text-white/50 text-[11px] uppercase">Naughty moments</p>
                </div>
              </div>
            )}
          </div>
        )}


        {/* Annual reminder */}
        <div className={`p-4 rounded-2xl bg-white/5 border border-white/10 w-full max-w-sm mt-4 transition-all duration-500 ${animate ? 'opacity-100' : 'opacity-0'}`}>
          <div className="flex items-center gap-2 text-amber-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Yearly Event</span>
          </div>
          <p className="text-white/50 text-xs">
            Wrapped happens every December. Share your verdict and see you next year! ✨
          </p>
        </div>

        {/* Share buttons */}
        <div className={`mt-6 grid w-full max-w-sm grid-cols-2 gap-2 transition-all duration-300 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ transitionDelay: '200ms' }}>
          <Button
            onClick={handleShare}
            disabled={isSharing || isDownloadingCard}
            className={`bg-gradient-to-r ${verdictColor} hover:brightness-110 text-white px-3 py-3 rounded-full font-bold gap-2 shadow-lg`}
          >
            {isSharing ? (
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
            text={`${judgment.isNice ? '😇' : '😈'} I'm ${judgment.score}% ${judgment.isNice ? 'NICE' : 'NAUGHTY'}! 🏅 ${judgment.badge} Naughty or Nice Wrapped 🎄`}
            url="https://naughty-or-nice-wrapped.vercel.app/wrapped"
            disabled={isSharing || isDownloadingCard}
          />
        </div>
        <Button
          onClick={handleDownloadCard}
          disabled={isDownloadingCard || isSharing}
          variant="outline"
          className={`mt-3 border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.08] hover:text-white px-8 py-3 rounded-full font-semibold gap-2 transition-all duration-300 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          style={{ transitionDelay: '250ms' }}
        >
          {isDownloadingCard ? (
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

export default Wrapped;

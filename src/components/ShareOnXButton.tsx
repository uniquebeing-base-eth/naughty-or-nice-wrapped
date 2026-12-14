import type { MouseEvent } from 'react';
import { Button } from '@/components/ui/button';
import { useFarcaster } from '@/contexts/FarcasterContext';
import { useToast } from '@/hooks/use-toast';
import { sdk } from '@farcaster/miniapp-sdk';

interface ShareOnXButtonProps {
  text: string;
  url?: string;
  disabled?: boolean;
  className?: string;
}

const ShareOnXButton = ({
  text,
  url = 'https://naughty-or-nice-wrapped.vercel.app',
  disabled = false,
  className = '',
}: ShareOnXButtonProps) => {
  const { isInMiniApp } = useFarcaster();
  const { toast } = useToast();

  const handleShare = async (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const intentUrl = new URL('https://x.com/intent/tweet');
    intentUrl.searchParams.set('text', text);
    intentUrl.searchParams.set('url', url);

    try {
      if (isInMiniApp && sdk?.actions?.openUrl) {
        await sdk.actions.openUrl(intentUrl.toString());
      } else {
        window.open(intentUrl.toString(), '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.error('X share error:', error);
      toast({ title: "Couldn't open X", description: "Please try again.", variant: "destructive" });
    }
  };

  return (
    <Button
      onClick={handleShare}
      disabled={disabled}
      variant="outline"
      className={`rounded-full border-white/10 bg-[#21171c] text-white/80 hover:bg-[#302229] hover:text-white disabled:opacity-70 ${className}`}
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
      Share on X
    </Button>
  );
};

export default ShareOnXButton;

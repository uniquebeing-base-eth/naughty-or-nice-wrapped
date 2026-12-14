import { ChevronLeft, ChevronRight } from 'lucide-react';


interface SlideNavigationProps {
  onPrev: () => void;
  onNext: () => void;
  showPrev: boolean;
  showNext: boolean;
}


const SlideNavigation = ({ onPrev, onNext, showPrev, showNext }: SlideNavigationProps) => {
  return (
    <div className="fixed bottom-28 left-0 right-0 flex justify-between px-6 z-40 pointer-events-none">
      {showPrev ? (
        <button
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#21171c]/90 text-white/75 transition-colors hover:bg-[#302229] hover:text-white pointer-events-auto touch-manipulation active:scale-95"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      ) : (
        <div className="w-12" />
      )}
      
      {showNext ? (
        <button
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#21171c]/90 text-white/75 transition-colors hover:bg-[#302229] hover:text-white pointer-events-auto touch-manipulation active:scale-95"
          aria-label="Next slide"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      ) : (
        <div className="w-12" />
      )}
    </div>
  );
};

export default SlideNavigation;

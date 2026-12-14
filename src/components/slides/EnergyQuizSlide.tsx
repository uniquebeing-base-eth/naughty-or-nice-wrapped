

import { useEffect, useState } from 'react';
import { QuizQuestion } from '@/types/energy';
import { Sparkles } from 'lucide-react';

interface EnergyQuizSlideProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  selectedAnswer: string | null;
  onSelectAnswer: (optionLabel: string) => void;
}

const EnergyQuizSlide = ({ 
  question, 
  questionIndex, 
  totalQuestions,
  selectedAnswer,
  onSelectAnswer 
}: EnergyQuizSlideProps) => {
  const [animate, setAnimate] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  useEffect(() => {
    setAnimate(false);
    setSelectedOption(null);
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, [question.id]);

  const handleSelect = (label: string) => {
    setSelectedOption(label);
    onSelectAnswer(label);
  };

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-start px-4 pt-5 text-center">
      <div className={`mb-5 w-full max-w-sm transition-all duration-500 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <div className="mb-3 flex items-center justify-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-200" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
            Energy Personality Test
          </span>
          <Sparkles className="h-4 w-4 text-violet-200" />
        </div>
        <div className="mb-2 flex items-center justify-between text-xs text-white/45">
          <span>Question {questionIndex + 1} of {totalQuestions}</span>
          <span>Trust your instinct</span>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: totalQuestions }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i < questionIndex
                  ? 'bg-emerald-200/80'
                  : i === questionIndex
                  ? 'bg-amber-100'
                  : 'bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      <div 
        className={`relative isolate w-full max-w-sm overflow-hidden rounded-[28px] border border-violet-200/15 p-5 sm:p-6 transition-all duration-700 ${
          animate ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
        style={{ background: 'linear-gradient(155deg, #261b20 0%, #171015 72%)' }}
      >
        <div className="pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-violet-300/[0.06]" />
        <h2 className={`relative mb-6 font-display text-xl font-semibold leading-relaxed text-white transition-all duration-500 delay-200 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {question.question}
        </h2>

        <div className="relative space-y-2.5">
          {question.options.map((option, index) => {
            const isSelected = selectedOption === option.label || selectedAnswer === option.label;
            
            return (
              <button
                key={option.label}
                onClick={() => handleSelect(option.label)}
                disabled={selectedOption !== null}
                className={`w-full rounded-2xl border px-3.5 py-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-200/70 ${
                  isSelected
                    ? 'border-violet-200/45 bg-violet-200/[0.12] text-white'
                    : 'border-white/10 bg-white/[0.035] text-white/75 hover:border-white/20 hover:bg-white/[0.06]'
                } ${animate ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}
                style={{ transitionDelay: `${300 + index * 100}ms` }}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                    isSelected ? 'bg-violet-200/20 text-violet-100' : 'bg-white/[0.08] text-white/55'
                  }`}>
                    {option.label}
                  </span>
                  <span className="font-medium">{option.text}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <p className={`mt-5 text-xs text-white/40 transition-all duration-500 delay-700 ${animate ? 'opacity-100' : 'opacity-0'}`}>
        Trust your instinct ✨
      </p>
    </div>
  );
};

export default EnergyQuizSlide;

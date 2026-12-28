import { useState } from 'react';
import { RotateCw, ArrowRight } from 'lucide-react';
import { FLIP_CARDS } from '../data/ubaData';

interface WhyNotSectionProps {
  onOpenJoin: () => void;
}

export function WhyNotSection({ onOpenJoin }: WhyNotSectionProps) {
  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  const toggleCard = (id: string) => {
    setFlippedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="why-not-uba"
      aria-labelledby="why-not-heading"
      className="relative z-10 border-t border-[#4B3321]/12 px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="why-not-heading"
            className="font-display text-[clamp(2.25rem,6vw,4rem)] font-bold leading-[1.04] tracking-[-0.02em] text-[#1E3B27] [text-wrap:balance]"
          >
            WHY NOT UBA?
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#62564B] sm:text-base">
            Every common doubt students whisper before their first visit — tap any card to flip it over.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FLIP_CARDS.map((card, index) => {
            const isFlipped = flippedIds.includes(card.id);
            return (
              <div key={card.id} className="flip-perspective min-h-[250px] sm:min-h-[270px]">
                <button
                  type="button"
                  onClick={() => toggleCard(card.id)}
                  aria-pressed={isFlipped}
                  aria-label={`${card.excuse} ${isFlipped ? 'Showing answer. Tap to flip back.' : 'Tap to reveal answer.'}`}
                  className="group relative h-full min-h-[250px] w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E5639] sm:min-h-[270px]"
                >
                  <div
                    className={`flip-inner relative h-full w-full ${isFlipped ? 'is-flipped' : ''}`}
                  >
                    {/* Front face */}
                    <div className="flip-face absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#4B3321]/16 bg-[#EDE5D4]/85 p-6 shadow-sm transition-colors group-hover:border-[#2E5639]/40 group-hover:bg-[#E7DEC9]">
                      <div className="flex items-center justify-between text-xs font-medium text-[#6A4D35]">
                        <span className="tabular-nums">0{index + 1}</span>
                        <RotateCw
                          className="h-4 w-4 text-[#4B3321]/65 transition-transform duration-300 group-hover:rotate-45"
                          aria-hidden="true"
                        />
                      </div>

                      <p className="font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-[#241C16]">
                        {card.excuse}
                      </p>

                      <p className="text-xs font-medium text-[#4B3321]/80">
                        {card.shortPrompt}
                      </p>
                    </div>

                    {/* Back face */}
                    <div className="flip-face flip-back absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#1E3B27] bg-[#1E3B27] p-6 text-[#F6F1E6] shadow-md">
                      <div className="flex items-center justify-between text-xs font-medium text-[#DCE5D5]/80">
                        <span>{card.excuse}</span>
                        <RotateCw className="h-4 w-4" aria-hidden="true" />
                      </div>

                      <div>
                        <p className="font-display text-xl font-semibold leading-snug text-[#F6F1E6]">
                          {card.answerTitle}
                        </p>
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#EDE5D4]/92">
                          {card.answer}
                        </p>
                      </div>

                      <p className="border-t border-[#F6F1E6]/18 pt-2.5 text-xs font-medium text-[#DCE5D5]">
                        {card.takeaway}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={onOpenJoin}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#2E5639] px-8 py-3 text-sm font-semibold text-[#F6F1E6] shadow-sm transition-all duration-200 hover:bg-[#1E3B27] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E5639] whitespace-nowrap"
          >
            Join us
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="text-xs text-[#62564B]">
            Try one open briefing before you commit.
          </p>
        </div>
      </div>
    </section>
  );
}

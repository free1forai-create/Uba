import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { DriftingBackground } from './components/DriftingBackground';
import { LandingSection } from './components/LandingSection';
import { WhyNotSection } from './components/WhyNotSection';
import { BanyanTreeSection } from './components/BanyanTreeSection';
import { YourVoiceSection } from './components/YourVoiceSection';
import { MoreAboutView } from './components/MoreAboutView';
import { UbaAiView } from './components/UbaAiView';
import { PlantCoolLogo } from './components/PlantCoolLogo';
import { JoinModal } from './components/JoinModal';
import { SecretaryModal } from './components/SecretaryModal';
import { CONTACT_INFO, SITE_META, WAITING_LEAF } from './data/ubaData';

type AppView = 'main' | 'about' | 'ai';

function readInitialView(): AppView {
  if (typeof window === 'undefined') return 'main';
  if (window.location.hash === '#uba-ai') return 'ai';
  if (window.location.hash === '#more-about-uba') return 'about';
  return 'main';
}

export default function App() {
  const [view, setView] = useState<AppView>(() => readInitialView());
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinTriggerLabel, setJoinTriggerLabel] = useState<string | undefined>(undefined);
  const [secretaryOpen, setSecretaryOpen] = useState(false);
  const [showFloatingAi, setShowFloatingAi] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setView(readInitialView());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingAi(window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navigate = (nextView: AppView, hash: string) => {
    setView(nextView);
    window.history.replaceState(null, '', hash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openJoin = (label?: string) => {
    setJoinTriggerLabel(label);
    setJoinOpen(true);
  };

  const openMoreAbout = () => navigate('about', '#more-about-uba');
  const openAi = () => navigate('ai', '#uba-ai');
  const goBackToMain = () => navigate('main', '#top');

  const scrollToWhyNot = () => {
    const target = document.getElementById('why-not-uba');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#F6F1E6] text-[#241C16]">
      {/* Faint drifting "Waiting for you" background across all views */}
      <DriftingBackground />

      {view === 'main' ? (
        <>
          <main>
            <LandingSection onScrollDown={scrollToWhyNot} onOpenAi={openAi} />
            <WhyNotSection onOpenJoin={() => openJoin('From Why Not UBA?')} />
            <BanyanTreeSection
              onOpenMoreAbout={openMoreAbout}
              onOpenJoinFromLeaf={() => openJoin(WAITING_LEAF.helperText)}
            />
            <YourVoiceSection />

            {/* Talk to Secretary section */}
            <section
              id="talk-to-secretary"
              aria-labelledby="secretary-heading"
              className="relative z-10 border-t border-[#4B3321]/12 px-5 py-16 text-center sm:px-8 sm:py-20"
            >
              <div className="mx-auto max-w-2xl">
                <h2
                  id="secretary-heading"
                  className="font-display text-[clamp(1.85rem,4vw,2.6rem)] font-bold text-[#1E3B27]"
                >
                  Have a village need or an idea?
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#62564B]">
                  Send your views and needs directly to the chapter secretary through WhatsApp.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSecretaryOpen(true)}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-[#4B3321] px-8 py-3 text-sm font-semibold text-[#F6F1E6] shadow-sm transition-all duration-200 hover:bg-[#312014] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4B3321] whitespace-nowrap"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    Talk to Secretary
                  </button>
                  <button
                    type="button"
                    onClick={openAi}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#2E5639]/35 bg-[#FBF8F1] px-6 py-2.5 text-sm font-semibold text-[#1E3B27] shadow-xs transition-colors hover:border-[#2E5639] hover:bg-[#DCE5D5]/65 whitespace-nowrap"
                  >
                    <PlantCoolLogo size={26} />
                    Ask UBA AI
                  </button>
                </div>
              </div>
            </section>
          </main>

          <footer className="relative z-10 border-t border-[#4B3321]/14 bg-[#EDE5D4]/65 px-5 py-10 sm:px-8">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div>
                <p className="font-display text-lg font-bold text-[#1E3B27]">
                  {SITE_META.brandShort}
                </p>
                <p className="text-xs text-[#62564B]">
                  {SITE_META.brandFull} · {SITE_META.institution}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[#4B3321]">
                <a href="#why-not-uba" className="hover:text-[#1E3B27]">
                  Why not UBA
                </a>
                <a href="#banyan-tree" className="hover:text-[#1E3B27]">
                  Banyan Tree
                </a>
                <button
                  type="button"
                  onClick={openMoreAbout}
                  className="hover:text-[#1E3B27]"
                >
                  More about UBA
                </button>
                <button
                  type="button"
                  onClick={openAi}
                  className="font-semibold text-[#1E3B27] hover:underline"
                >
                  UBA AI
                </button>
                <span className="text-[#62564B]">{CONTACT_INFO.instagramHandle}</span>
              </div>

              <p className="text-xs font-semibold text-[#4B3321]">
                {SITE_META.footerDisclaimer}
              </p>
            </div>
          </footer>
        </>
      ) : view === 'about' ? (
        <MoreAboutView
          onBack={goBackToMain}
          onOpenJoin={() => openJoin('From More about UBA')}
          onOpenSecretary={() => setSecretaryOpen(true)}
        />
      ) : (
        <UbaAiView
          onBack={goBackToMain}
          onOpenJoin={() => openJoin('From UBA AI')}
        />
      )}

      {/* Compact floating quick-access UBA AI logo while scrolling main/about */}
      {view !== 'ai' && showFloatingAi && (
        <button
          type="button"
          onClick={openAi}
          aria-label="Chat with UBA AI"
          className="fixed right-4 bottom-4 z-40 flex flex-col items-center gap-1 rounded-2xl border border-[#2E5639]/25 bg-[#FBF8F1]/94 px-3 py-2 shadow-lg backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#2E5639] focus-visible:outline-2 focus-visible:outline-[#2E5639]"
        >
          <PlantCoolLogo size={38} />
          <span className="text-[9.5px] font-bold tracking-[0.08em] text-[#1E3B27] uppercase whitespace-nowrap">
            CHAT WITH UBA AI
          </span>
        </button>
      )}

      {/* Shared Modals */}
      <JoinModal
        isOpen={joinOpen}
        triggerLabel={joinTriggerLabel}
        onClose={() => setJoinOpen(false)}
      />
      <SecretaryModal
        isOpen={secretaryOpen}
        onClose={() => setSecretaryOpen(false)}
      />
    </div>
  );
}

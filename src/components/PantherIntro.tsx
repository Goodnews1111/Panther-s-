import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { pantherSoundtrack } from '../utils/soundtrack';

interface PantherIntroProps {
  onComplete: () => void;
}

type IntroPhase = 'enter' | 'split-charge' | 'book-open' | 'done';

export function PantherIntro({ onComplete }: PantherIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>('enter');
  const [soundState, setSoundState] = useState({ playing: false, muted: false, blocked: false });

  useEffect(() => {
    const unsub = pantherSoundtrack.subscribe(setSoundState);
    pantherSoundtrack.start(false);

    // Unlock soundtrack synchronously on the very first click/tap/touch/key anywhere (iOS Safari + Android + Desktop)
    const unlock = () => {
      pantherSoundtrack.unlockFromGesture();
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);

    return () => {
      unsub();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const t1 = window.setTimeout(() => setPhase('split-charge'), 1200);
    const t2 = window.setTimeout(() => {
      setPhase('book-open');
      pantherSoundtrack.playMaskSplitCue();
    }, 1850);
    const t3 = window.setTimeout(() => {
      setPhase('done');
      document.body.style.overflow = '';
      onComplete();
    }, 2950);

    return () => {
      document.body.style.overflow = '';
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete]);

  const handleSkip = () => {
    document.body.style.overflow = '';
    setPhase('done');
    onComplete();
  };

  if (phase === 'done') return null;

  const isSplitting = phase === 'split-charge';
  const isOpening = phase === 'book-open';

  const CenterArtwork = () => (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 select-none">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{
          opacity: isOpening ? 0.3 : 1,
          y: 0,
        }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mb-4 text-center sm:mb-5"
      >
        <p className="font-brand text-[10px] font-semibold tracking-[0.22em] whitespace-nowrap text-[#D4A843] uppercase sm:text-xs sm:tracking-[0.3em]">
          Welcome to Panther Page
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{
          opacity: 1,
          scale: isSplitting ? 1.03 : 1,
        }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-56 sm:w-76 md:w-92"
      >
        <img
          src={STORE_CONFIG.logoPath}
          alt="Panther Fashion & Apparel"
          className="h-auto w-full object-contain"
          draggable={false}
        />

        <motion.div
          initial={{ x: '-120%', opacity: 0 }}
          animate={{ x: '140%', opacity: [0, 0.45, 0] }}
          transition={{ duration: 1.0, delay: 0.3, ease: 'easeInOut' }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-[#E2B33C]/40 to-transparent"
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpening ? 0 : 0.75 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="mt-5 flex items-center gap-2.5 sm:mt-6 sm:gap-3"
      >
        <span className="h-px w-6 bg-[#C89D3C]/50 sm:w-8" />
        <span className="text-[9px] font-medium tracking-[0.22em] whitespace-nowrap text-stone-400 uppercase sm:text-[10px] sm:tracking-[0.26em]">
          {isSplitting ? 'Opening Collection' : 'Enter Store'}
        </span>
        <span className="h-px w-6 bg-[#C89D3C]/50 sm:w-8" />
      </motion.div>
    </div>
  );

  return (
    <div
      aria-label="Welcome to Panther Page"
      className={`panther-book-stage fixed inset-0 z-[100] flex h-[100dvh] w-full overflow-hidden ${
        isOpening ? 'pointer-events-none' : ''
      }`}
    >
      {/* LEFT BOOK COVER */}
      <motion.div
        initial={{ rotateY: 0, x: 0 }}
        animate={
          isOpening
            ? { rotateY: -108, x: '-16%', opacity: [1, 1, 0.85] }
            : isSplitting
              ? { rotateY: -3, x: '-3px' }
              : { rotateY: 0, x: 0 }
        }
        transition={
          isOpening
            ? { duration: 1.0, ease: [0.76, 0, 0.24, 1] }
            : { duration: 0.35, ease: 'easeOut' }
        }
        style={{ transformOrigin: 'left center', backfaceVisibility: 'hidden' }}
        className="relative h-full w-1/2 overflow-hidden bg-[#060606] will-change-transform"
      >
        <div className="h-full w-[200%]">{CenterArtwork()}</div>
        <motion.div
          animate={{ opacity: isSplitting || isOpening ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#E2B33C] to-transparent shadow-[0_0_18px_rgba(226,179,60,0.85)]"
        />
        <motion.div
          animate={{ opacity: isOpening ? 0.55 : 0 }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-black/30"
        />
      </motion.div>

      {/* RIGHT BOOK COVER */}
      <motion.div
        initial={{ rotateY: 0, x: 0 }}
        animate={
          isOpening
            ? { rotateY: 108, x: '16%', opacity: [1, 1, 0.85] }
            : isSplitting
              ? { rotateY: 3, x: '3px' }
              : { rotateY: 0, x: 0 }
        }
        transition={
          isOpening
            ? { duration: 1.0, ease: [0.76, 0, 0.24, 1] }
            : { duration: 0.35, ease: 'easeOut' }
        }
        style={{ transformOrigin: 'right center', backfaceVisibility: 'hidden' }}
        className="relative h-full w-1/2 overflow-hidden bg-[#060606] will-change-transform"
      >
        <div className="h-full w-[200%] -translate-x-1/2">{CenterArtwork()}</div>
        <motion.div
          animate={{ opacity: isSplitting || isOpening ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] bg-gradient-to-b from-transparent via-[#E2B33C] to-transparent shadow-[0_0_18px_rgba(226,179,60,0.85)]"
        />
        <motion.div
          animate={{ opacity: isOpening ? 0.55 : 0 }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/70 via-transparent to-black/30"
        />
      </motion.div>

      {/* Center Action Slice Line */}
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          isSplitting
            ? { scaleY: 1, opacity: 1 }
            : isOpening
              ? { scaleY: 1, opacity: 0 }
              : { scaleY: 0, opacity: 0 }
        }
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'center center' }}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 bottom-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#E2B33C] to-transparent shadow-[0_0_28px_rgba(226,179,60,0.95)]"
      />

      {!isOpening && (
        <>
          {/* Live Sound / Tap-for-Sound Pill during intro */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              scale: soundState.blocked ? [1, 1.06, 1] : 1,
            }}
            transition={
              soundState.blocked
                ? { scale: { repeat: Infinity, duration: 1.2 }, opacity: { delay: 0.1 } }
                : { delay: 0.2 }
            }
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              pantherSoundtrack.toggleMute();
            }}
            className={`fixed bottom-6 left-4 z-30 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-bold tracking-wider uppercase backdrop-blur-xs transition ${
              soundState.blocked
                ? 'border-[#E2B33C] bg-[#C89D3C] text-[#08080A] shadow-[0_0_20px_rgba(226,179,60,0.55)]'
                : 'border-[#C89D3C]/45 bg-black/60 text-[#E2B33C] hover:border-[#E2B33C] hover:bg-[#C89D3C] hover:text-[#08080A]'
            }`}
          >
            {soundState.muted || soundState.blocked ? (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>{soundState.blocked ? 'Tap for Sound' : 'Sound Off'}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>Sound On</span>
              </>
            )}
          </motion.button>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            whileHover={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            onClick={handleSkip}
            className="fixed right-4 bottom-6 z-30 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] text-stone-300 uppercase backdrop-blur-xs transition hover:border-[#C89D3C]/60 hover:text-[#E2B33C]"
          >
            Skip
          </motion.button>
        </>
      )}
    </div>
  );
}

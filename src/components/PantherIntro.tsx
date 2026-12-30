import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { STORE_CONFIG } from '../config/store';

interface PantherIntroProps {
  onComplete: () => void;
}

type IntroPhase = 'enter' | 'split-charge' | 'book-open' | 'done';

/**
 * Full-screen interactive opening sequence:
 * 1. "Welcome to Panther Page" + real symmetrical Panther mask awakens on pure obsidian (#0A0A0A).
 * 2. A sharp golden seam shoots down the exact 50% center line of the mask, creating a slight tension crack.
 * 3. The Panther mask physically divides into two 50% panels hinged at the left & right edges,
 *    swinging outward in 3D perspective like opening a hardcover book to reveal the live storefront behind it.
 */
export function PantherIntro({ onComplete }: PantherIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>('enter');

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const t1 = window.setTimeout(() => setPhase('split-charge'), 1250);
    const t2 = window.setTimeout(() => setPhase('book-open'), 1950);
    const t3 = window.setTimeout(() => {
      setPhase('done');
      document.body.style.overflow = '';
      onComplete();
    }, 3100);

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

  // Shared centered artwork rendered identically inside BOTH halves so the logo aligns with 0px seam
  const CenterArtwork = () => (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 select-none">
      {/* Welcome Eyebrow */}
      <motion.div
        initial={{ opacity: 0, y: 14, letterSpacing: '0.18em' }}
        animate={{
          opacity: isOpening ? 0.35 : 1,
          y: 0,
          letterSpacing: '0.32em',
        }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="mb-5 text-center"
      >
        <p className="font-brand text-[11px] font-semibold text-[#D4A843] uppercase sm:text-xs">
          Welcome to Panther Page
        </p>
      </motion.div>

      {/* Symmetrical Panther Mask Logo — splits cleanly right down the center nose axis */}
      <motion.div
        initial={{ opacity: 0, scale: 0.84 }}
        animate={{
          opacity: 1,
          scale: isSplitting ? 1.03 : 1,
        }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-64 sm:w-80 md:w-96"
      >
        <img
          src={STORE_CONFIG.logoPath}
          alt="Panther Fashion & Apparel"
          className="h-auto w-full object-contain"
          draggable={false}
        />

        {/* Subtle golden light glint sweeping across the panther mask on entry */}
        <motion.div
          initial={{ x: '-120%', opacity: 0 }}
          animate={{ x: '140%', opacity: [0, 0.45, 0] }}
          transition={{ duration: 1.05, delay: 0.35, ease: 'easeInOut' }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-[#E2B33C]/40 to-transparent"
        />
      </motion.div>

      {/* Subtle Loading / Action Status Line */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isOpening ? 0 : 0.75 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="mt-6 flex items-center gap-3"
      >
        <span className="h-px w-8 bg-[#C89D3C]/50" />
        <span className="text-[10px] font-medium tracking-[0.26em] text-stone-400 uppercase">
          {isSplitting ? 'Opening Collection' : 'Enter Store'}
        </span>
        <span className="h-px w-8 bg-[#C89D3C]/50" />
      </motion.div>
    </div>
  );

  return (
    <div
      aria-label="Welcome to Panther Page"
      className={`panther-book-stage fixed inset-0 z-[100] flex overflow-hidden ${
        isOpening ? 'pointer-events-none' : ''
      }`}
    >
      {/* LEFT HALF OF THE MASK / LEFT BOOK COVER */}
      <motion.div
        initial={{ rotateY: 0, x: 0 }}
        animate={
          isOpening
            ? {
                rotateY: -108,
                x: '-16%',
                opacity: [1, 1, 0.85],
              }
            : isSplitting
              ? {
                  rotateY: -3,
                  x: '-4px',
                }
              : {
                  rotateY: 0,
                  x: 0,
                }
        }
        transition={
          isOpening
            ? { duration: 1.05, ease: [0.76, 0, 0.24, 1] }
            : { duration: 0.35, ease: 'easeOut' }
        }
        style={{
          transformOrigin: 'left center',
          backfaceVisibility: 'hidden',
        }}
        className="relative h-full w-1/2 overflow-hidden bg-[#060606] will-change-transform"
      >
        {/* Full-viewport-width inner canvas showing the EXACT left 50% of the Panther logo */}
        <div className="h-full w-[200%]">{CenterArtwork()}</div>

        {/* Crisp inner book-page edge highlight on the split seam */}
        <motion.div
          animate={{ opacity: isSplitting || isOpening ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-[#E2B33C] to-transparent shadow-[0_0_18px_rgba(226,179,60,0.85)]"
        />

        {/* Realistic 3D book fold shadow as panel swings open */}
        <motion.div
          animate={{ opacity: isOpening ? 0.55 : 0 }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-black/30"
        />
      </motion.div>

      {/* RIGHT HALF OF THE MASK / RIGHT BOOK COVER */}
      <motion.div
        initial={{ rotateY: 0, x: 0 }}
        animate={
          isOpening
            ? {
                rotateY: 108,
                x: '16%',
                opacity: [1, 1, 0.85],
              }
            : isSplitting
              ? {
                  rotateY: 3,
                  x: '4px',
                }
              : {
                  rotateY: 0,
                  x: 0,
                }
        }
        transition={
          isOpening
            ? { duration: 1.05, ease: [0.76, 0, 0.24, 1] }
            : { duration: 0.35, ease: 'easeOut' }
        }
        style={{
          transformOrigin: 'right center',
          backfaceVisibility: 'hidden',
        }}
        className="relative h-full w-1/2 overflow-hidden bg-[#060606] will-change-transform"
      >
        {/* Full-viewport-width inner canvas shifted -50% showing the EXACT right 50% of the Panther logo */}
        <div className="h-full w-[200%] -translate-x-1/2">{CenterArtwork()}</div>

        {/* Crisp inner book-page edge highlight on the split seam */}
        <motion.div
          animate={{ opacity: isSplitting || isOpening ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] bg-gradient-to-b from-transparent via-[#E2B33C] to-transparent shadow-[0_0_18px_rgba(226,179,60,0.85)]"
        />

        {/* Realistic 3D book fold shadow as panel swings open */}
        <motion.div
          animate={{ opacity: isOpening ? 0.55 : 0 }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/70 via-transparent to-black/30"
        />
      </motion.div>

      {/* Center Action Slice Line — shoots down the exact center of the Panther mask right before it divides */}
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          isSplitting
            ? { scaleY: 1, opacity: 1 }
            : isOpening
              ? { scaleY: 1, opacity: 0 }
              : { scaleY: 0, opacity: 0 }
        }
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'center center' }}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 bottom-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#E2B33C] to-transparent shadow-[0_0_28px_rgba(226,179,60,0.95)]"
      />

      {/* Discreet Skip Button */}
      {!isOpening && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.65 }}
          whileHover={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          onClick={handleSkip}
          className="fixed right-5 bottom-6 z-30 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] text-stone-300 uppercase backdrop-blur-xs transition hover:border-[#C89D3C]/60 hover:text-[#E2B33C]"
        >
          Skip
        </motion.button>
      )}
    </div>
  );
}

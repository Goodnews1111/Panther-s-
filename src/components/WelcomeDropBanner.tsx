import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, X } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { pantherSoundtrack } from '../utils/soundtrack';

interface WelcomeDropBannerProps {
  /** Triggered as soon as the main page is revealed */
  visible: boolean;
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 7000;

/**
 * Animated welcome notification:
 * A gleaming gold arrow stem shoots down from the very top of the viewport,
 * carrying an attached obsidian-and-gold welcome box with elastic spring bounce
 * and gentle pendulum settle, then cleanly retracts upward when dismissed or timed out.
 */
export function WelcomeDropBanner({ visible, onDismiss }: WelcomeDropBannerProps) {
  const [paused, setPaused] = useState(false);
  const [soundState, setSoundState] = useState({ playing: false, muted: false, blocked: false });

  useEffect(() => {
    const unsub = pantherSoundtrack.subscribe(setSoundState);
    return unsub;
  }, []);

  // Trigger golden drop chime when the welcome box appears, and unlock audio on first tap if browser blocked autoplay
  useEffect(() => {
    if (!visible) return;
    pantherSoundtrack.playWelcomeDropCue();

    const unlock = () => {
      pantherSoundtrack.unlockFromGesture();
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('click', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('click', unlock);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || paused) return;
    const timer = window.setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [visible, paused, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center px-3.5"
        >
          {/* Entire hanging arrow + box assembly drops from the top edge with bouncy spring physics */}
          <motion.div
            initial={{ y: -280, opacity: 0, rotate: -2.2 }}
            animate={{
              y: 0,
              opacity: 1,
              rotate: [-2.2, 1.4, -0.6, 0],
            }}
            exit={{
              y: -300,
              opacity: 0,
              transition: { duration: 0.42, ease: [0.4, 0, 1, 1] },
            }}
            transition={{
              y: { type: 'spring', stiffness: 250, damping: 16, mass: 0.95 },
              opacity: { duration: 0.25 },
              rotate: { duration: 0.95, ease: 'easeOut' },
            }}
            style={{ transformOrigin: 'top center' }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="pointer-events-auto flex w-full max-w-lg flex-col items-center"
          >
            {/* Top Anchor Pin + Dropping Vertical Arrow attached directly to the box */}
            <div className="flex flex-col items-center">
              {/* Glowing gold anchor dot flush with top edge */}
              <div className="h-2 w-10 rounded-b-full bg-gradient-to-r from-[#8D6C22] via-[#E2B33C] to-[#8D6C22] shadow-[0_0_14px_rgba(226,179,60,0.75)]" />

              {/* Animated Gold Arrow Stem + Arrowhead pointing straight into the box */}
              <motion.svg
                width="32"
                height="54"
                viewBox="0 0 32 54"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top center' }}
                className="-mb-1.5 drop-shadow-[0_2px_12px_rgba(226,179,60,0.75)]"
              >
                <defs>
                  <linearGradient id="pantherArrowGrad" x1="16" y1="0" x2="16" y2="52" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#8D6C22" />
                    <stop offset="65%" stopColor="#E2B33C" />
                    <stop offset="100%" stopColor="#FFF0B8" />
                  </linearGradient>
                </defs>
                {/* Vertical drop line */}
                <line
                  x1="16"
                  y1="0"
                  x2="16"
                  y2="44"
                  stroke="url(#pantherArrowGrad)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                {/* Crisp animated downward arrowhead */}
                <motion.path
                  d="M8.5 36.5L16 46L23.5 36.5"
                  stroke="url(#pantherArrowGrad)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animate={{ y: [0, 2.5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                />
              </motion.svg>
            </div>

            {/* Attached Hanging Welcome Box */}
            <div className="relative w-full overflow-hidden rounded-3xl border border-[#C89D3C]/65 bg-[#0B0B10]/96 p-5 text-white shadow-[0_24px_70px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-6">
              {/* Shimmering gold light sweep across the box on arrival */}
              <motion.div
                initial={{ x: '-120%' }}
                animate={{ x: '220%' }}
                transition={{ duration: 1.15, delay: 0.35, ease: 'easeInOut' }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-22deg] bg-gradient-to-r from-transparent via-[#E2B33C]/25 to-transparent"
              />

              {/* Subtle top gold highlight seam where the arrow attaches */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E2B33C] to-transparent"
              />

              <div className="relative flex items-center gap-4">
                {/* Pulsing Panther Emblem */}
                <motion.div
                  animate={{
                    boxShadow: [
                      '0 0 0 0 rgba(200, 157, 60, 0.45)',
                      '0 0 0 8px rgba(200, 157, 60, 0)',
                    ],
                  }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#060606] ring-1 ring-[#C89D3C]/70 sm:h-16 sm:w-16"
                >
                  <img
                    src={STORE_CONFIG.logoPath}
                    alt={STORE_CONFIG.brandName}
                    className="h-full w-full scale-[1.2] object-cover object-top"
                  />
                </motion.div>

                <div className="min-w-0 flex-1 pr-6">
                  <div className="flex items-center gap-2">
                    <p className="font-brand text-[10px] font-semibold tracking-[0.22em] text-[#E2B33C] uppercase sm:text-[11px]">
                      Panther Fashion &amp; Apparel
                    </p>
                    {/* Live Mini Audio Control / Equalizer Pill */}
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        pantherSoundtrack.toggleMute();
                      }}
                      aria-label={soundState.muted || soundState.blocked ? 'Enable soundtrack' : 'Mute soundtrack'}
                      className="inline-flex items-center gap-1 rounded-full border border-[#C89D3C]/40 bg-[#C89D3C]/12 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#E2B33C] uppercase transition hover:bg-[#C89D3C] hover:text-[#08080A]"
                    >
                      {soundState.blocked ? (
                        <>
                          <VolumeX className="h-2.5 w-2.5" />
                          <span>Play Beat</span>
                        </>
                      ) : soundState.muted ? (
                        <>
                          <VolumeX className="h-2.5 w-2.5" />
                          <span>Muted</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-2.5 w-2.5" />
                          <span className="flex items-end gap-[2px] h-2.5">
                            <motion.span
                              animate={{ height: ['35%', '100%', '45%'] }}
                              transition={{ repeat: Infinity, duration: 0.55 }}
                              className="w-[2px] rounded-full bg-current"
                            />
                            <motion.span
                              animate={{ height: ['90%', '30%', '85%'] }}
                              transition={{ repeat: Infinity, duration: 0.45 }}
                              className="w-[2px] rounded-full bg-current"
                            />
                            <motion.span
                              animate={{ height: ['50%', '95%', '35%'] }}
                              transition={{ repeat: Infinity, duration: 0.6 }}
                              className="w-[2px] rounded-full bg-current"
                            />
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.35 }}
                    className="mt-1 text-base font-extrabold tracking-tight text-white sm:text-xl"
                  >
                    Welcome to Panther Store
                  </motion.p>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35, duration: 0.4 }}
                    className="mt-1 text-xs leading-snug text-stone-300 sm:text-sm"
                  >
                    Explore our latest fits &amp; tap any photo to pick your size.
                  </motion.p>
                </div>

                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Dismiss welcome message"
                  className="absolute top-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-stone-300 transition hover:bg-[#C89D3C] hover:text-[#08080A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Thin Gold Auto-Dismiss Progress Line */}
              <div className="mt-4 h-[2.5px] w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  key={paused ? 'paused' : 'running'}
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: paused ? 1 : 0 }}
                  transition={{
                    duration: paused ? 0 : AUTO_DISMISS_MS / 1000,
                    ease: 'linear',
                  }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="h-full w-full bg-gradient-to-r from-[#8D6C22] via-[#E2B33C] to-[#C89D3C]"
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

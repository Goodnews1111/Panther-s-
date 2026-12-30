import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface CustomSelectProps<T extends string = string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  variant?: 'dark' | 'light';
  ariaLabel?: string;
  align?: 'left' | 'right';
  className?: string;
}

export function CustomSelect<T extends string = string>({
  value,
  options,
  onChange,
  variant = 'dark',
  ariaLabel,
  align = 'left',
  className = '',
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isDark = variant === 'dark';

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 text-left transition focus:outline-none ${
          isDark
            ? `rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                open
                  ? 'border-[#C89D3C] bg-[#1A1A22] text-white ring-2 ring-[#C89D3C]/20'
                  : 'border-white/15 bg-[#16161D] text-stone-100 hover:border-[#C89D3C]/60'
              }`
            : `rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                open
                  ? 'border-[#0A0A0A] bg-white text-[#111111] ring-2 ring-[#C89D3C]/30'
                  : 'border-stone-300 bg-stone-50 text-[#111111] hover:border-stone-400 hover:bg-white'
              }`
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          } ${isDark ? 'text-[#C89D3C]' : 'text-stone-500'}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            role="listbox"
            className={`absolute top-full z-50 mt-2 min-w-[185px] overflow-hidden p-1.5 shadow-2xl ${
              align === 'right' ? 'right-0' : 'left-0 right-0'
            } ${
              isDark
                ? 'rounded-2xl border border-white/12 bg-[#14141B]/98 backdrop-blur-xl'
                : 'rounded-2xl border border-stone-200 bg-white'
            }`}
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                    isDark
                      ? active
                        ? 'bg-[#C89D3C]/18 text-[#E2B33C]'
                        : 'text-stone-200 hover:bg-white/8 hover:text-white'
                      : active
                        ? 'bg-[#0A0A0A] text-[#E2B33C]'
                        : 'text-[#111111] hover:bg-stone-100'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && (
                    <Check
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isDark ? 'text-[#E2B33C]' : 'text-[#E2B33C]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

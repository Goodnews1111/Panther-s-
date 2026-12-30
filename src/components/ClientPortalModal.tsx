import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { ProductCategory } from '../types/product';
import { useShop } from '../context/ShopContext';

export type ClientAuthMode = 'signin' | 'signup';

interface ClientPortalModalProps {
  open: boolean;
  initialMode?: ClientAuthMode;
  onClose: () => void;
  onAuthenticated: () => void;
}

export function ClientPortalModal({
  open,
  initialMode = 'signin',
  onClose,
  onAuthenticated,
}: ClientPortalModalProps) {
  const { registerClient, loginClient, showToast } = useShop();

  const [mode, setMode] = useState<ClientAuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Sign In state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>([
    'footwear',
    'corporate',
    'casual',
    'trousers',
    'boxers',
  ]);
  const [enablePush, setEnablePush] = useState(true);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setLoginError(null);
      setShowPassword(false);
    }
  }, [open, initialMode]);

  const toggleCategory = (cat: ProductCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginClient(loginIdentifier, loginPassword);
    if (!res.ok) {
      setLoginError(res.error);
      return;
    }

    setLoginError(null);
    setLoginPassword('');
    onClose();
    onAuthenticated();
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      showToast('Please enter your name and phone number');
      return;
    }
    if (signupPassword.trim().length < 4) {
      showToast('Please create a password or PIN (at least 4 characters)');
      return;
    }

    let pushGranted = false;
    if (enablePush && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        pushGranted = true;
      } else if (Notification.permission !== 'denied') {
        try {
          const perm = await Notification.requestPermission();
          pushGranted = perm === 'granted';
        } catch {
          pushGranted = false;
        }
      }
    }

    registerClient({
      fullName,
      phone,
      email,
      password: signupPassword.trim(),
      preferredCategories:
        selectedCategories.length > 0 ? selectedCategories : [...CATEGORY_ORDER],
      browserPushEnabled: pushGranted || enablePush,
    });

    if (window.location.search.includes(`${STORE_CONFIG.clientInviteParam}=`)) {
      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, '', cleanUrl);
    }

    setSignupPassword('');
    onClose();
    onAuthenticated();
  };

  const inputClass =
    'w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder:font-normal placeholder:text-stone-400 transition focus:border-[#0A0A0A] focus:bg-white focus:ring-2 focus:ring-[#C89D3C]/30 focus:outline-none';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={mode === 'signin' ? 'Client Sign In' : 'Client Sign Up'}
            className="relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white text-[#111111] shadow-2xl sm:rounded-3xl"
          >
            {/* Obsidian Brand Header + Sign In / Sign Up Switcher */}
            <div className="relative bg-[#060606] px-6 py-5 text-white">
              <button
                onClick={onClose}
                aria-label="Close"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-200 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#060606] ring-1 ring-[#C89D3C]/45">
                  <img
                    src={STORE_CONFIG.logoPath}
                    alt={STORE_CONFIG.brandName}
                    className="h-full w-full scale-[1.2] object-cover object-top"
                  />
                </div>
                <div>
                  <h2 className="font-brand text-lg font-bold tracking-[0.1em] text-white">
                    {STORE_CONFIG.brandName} Client Access
                  </h2>
                  <p className="text-[11px] text-stone-400">
                    {mode === 'signin'
                      ? 'Welcome back — sign in to check new drop alerts'
                      : 'Register once to get notified when new items drop'}
                  </p>
                </div>
              </div>

              {/* Clean Segmented Tabs */}
              <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setLoginError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'signin'
                      ? 'bg-[#C89D3C] text-[#08080A]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setLoginError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'signup'
                      ? 'bg-[#C89D3C] text-[#08080A]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Sign Up
                </button>
              </div>
            </div>

            {mode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4 p-6">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Phone Number or Email *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={loginIdentifier}
                    onChange={(e) => {
                      setLoginIdentifier(e.target.value);
                      setLoginError(null);
                    }}
                    placeholder="+234 801 234 5678 or name@email.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Password / PIN *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        setLoginError(null);
                      }}
                      placeholder="Enter your password or PIN"
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-stone-500 hover:text-[#111111]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                >
                  Sign In
                </button>

                <p className="pt-1 text-center text-xs text-stone-500">
                  Not registered yet?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setLoginError(null);
                    }}
                    className="font-bold text-[#111111] underline underline-offset-2 hover:text-[#8D6C22]"
                  >
                    Create a client account
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="flex-1 space-y-3.5 overflow-y-auto p-6">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 801 234 5678"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Create Password / PIN *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="At least 4 characters (used to sign back in)"
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-stone-500 hover:text-[#111111]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-stone-700">
                    Notify me when new items drop in:
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORY_ORDER.map((cat) => {
                      const selected = selectedCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? 'bg-[#0A0A0A] text-[#E2B33C]'
                              : 'border border-stone-200 bg-[#F6F5F2] text-stone-600 hover:border-stone-400'
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                          {CATEGORY_META[cat].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-stone-200 bg-[#F6F5F2] p-3">
                  <input
                    type="checkbox"
                    checked={enablePush}
                    onChange={(e) => setEnablePush(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#0A0A0A]"
                  />
                  <span className="text-xs leading-relaxed text-stone-600">
                    Enable browser drop alerts when new products are added.
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                >
                  Create Client Account
                </button>

                <p className="pt-1 text-center text-xs text-stone-500">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('signin')}
                    className="font-bold text-[#111111] underline underline-offset-2 hover:text-[#8D6C22]"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check, Eye, EyeOff, ArrowLeft, KeyRound } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { CATEGORY_META, CATEGORY_ORDER } from '../data/products';
import { ProductCategory } from '../types/product';
import { useShop } from '../context/ShopContext';

export type ClientAuthMode = 'signin' | 'signup' | 'forgot';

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
  const { registerClient, loginClient, resetClientPassword } = useShop();

  const [mode, setMode] = useState<ClientAuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Sign In state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmSignupPassword, setConfirmSignupPassword] = useState('');
  const [signupError, setSignupError] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>([
    'footwear',
    'corporate',
    'casual',
    'trousers',
    'boxers',
  ]);
  const [enablePush, setEnablePush] = useState(true);

  // Reset Password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setLoginError(null);
      setSignupError(null);
      setResetError(null);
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
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setSignupError('Full name, email address, and phone number are all required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSignupError('Please enter a valid email address.');
      return;
    }
    if (signupPassword.trim().length < 4) {
      setSignupError('Password must be at least 4 characters.');
      return;
    }
    if (signupPassword !== confirmSignupPassword) {
      setSignupError('Passwords do not match.');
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
      email,
      phone,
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
    setConfirmSignupPassword('');
    setSignupError(null);
    onClose();
    onAuthenticated();
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 4) {
      setResetError('New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('New passwords do not match.');
      return;
    }

    const res = resetClientPassword(resetEmail, resetPhone, newPassword);
    if (!res.ok) {
      setResetError(res.error);
      return;
    }

    setResetEmail('');
    setResetPhone('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetError(null);
    onClose();
    onAuthenticated();
  };

  const switchMode = (next: ClientAuthMode) => {
    setMode(next);
    setLoginError(null);
    setSignupError(null);
    setResetError(null);
    setShowPassword(false);
    if (next === 'forgot' && loginIdentifier.includes('@')) {
      setResetEmail(loginIdentifier);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder:font-normal placeholder:text-stone-400 transition focus:border-[#0A0A0A] focus:bg-white focus:ring-2 focus:ring-[#C89D3C]/30 focus:outline-none';

  const headerTitle =
    mode === 'signin'
      ? 'Client Sign In'
      : mode === 'signup'
        ? 'Client Sign Up'
        : 'Reset Password';

  const headerSubtitle =
    mode === 'signin'
      ? 'Sign in to view your drop alerts and preferences'
      : mode === 'signup'
        ? 'Register once to get notified whenever new wears drop'
        : 'Verify your registered email & phone to set a new password';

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
            aria-label={headerTitle}
            className="relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white text-[#111111] shadow-2xl sm:rounded-3xl"
          >
            {/* Clean Obsidian Brand Header */}
            <div className="relative bg-[#060606] px-6 py-5 text-white">
              <button
                onClick={onClose}
                aria-label="Close"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-200 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>

              {mode !== 'signin' && (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="mb-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#E2B33C] transition hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Sign In
                </button>
              )}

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
                    {headerTitle}
                  </h2>
                  <p className="text-[11px] text-stone-400">{headerSubtitle}</p>
                </div>
              </div>
            </div>

            {/* SIGN IN VIEW */}
            {mode === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4 overflow-y-auto p-6">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Email or Phone Number *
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
                    placeholder="name@email.com or +234 801 234 5678"
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-bold text-stone-800">Password *</label>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[11px] font-semibold text-[#8D6C22] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        setLoginError(null);
                      }}
                      placeholder="Enter your password"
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
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                >
                  Sign In
                </button>

                <div className="border-t border-stone-200 pt-4 text-center">
                  <p className="text-xs text-stone-500">
                    Not a registered client yet?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-bold text-[#111111] underline underline-offset-2 transition hover:text-[#8D6C22]"
                    >
                      Sign Up
                    </button>
                  </p>
                </div>
              </form>
            )}

            {/* SIGN UP VIEW */}
            {mode === 'signup' && (
              <form onSubmit={handleSignUp} className="flex-1 space-y-3.5 overflow-y-auto p-6">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setSignupError(null);
                    }}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSignupError(null);
                    }}
                    placeholder="name@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setSignupError(null);
                    }}
                    placeholder="+234 801 234 5678"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={4}
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value);
                          setSignupError(null);
                        }}
                        placeholder="Min 4 chars"
                        className={`${inputClass} pr-9`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-stone-500 hover:text-[#111111]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-stone-800">
                      Confirm Password *
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={confirmSignupPassword}
                      onChange={(e) => {
                        setConfirmSignupPassword(e.target.value);
                        setSignupError(null);
                      }}
                      placeholder="Repeat password"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-stone-800">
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

                {signupError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {signupError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                >
                  Create Client Account
                </button>

                <p className="pt-1 text-center text-xs text-stone-500">
                  Already a registered client?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="font-bold text-[#111111] underline underline-offset-2 hover:text-[#8D6C22]"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}

            {/* FORGOT / RESET PASSWORD VIEW */}
            {mode === 'forgot' && (
              <form onSubmit={handleResetPassword} className="space-y-3.5 overflow-y-auto p-6">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Registered Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={resetEmail}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="name@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Registered Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={resetPhone}
                    onChange={(e) => {
                      setResetPhone(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="+234 801 234 5678"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setResetError(null);
                      }}
                      placeholder="Enter new password (min 4 chars)"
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
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Confirm New Password *
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={4}
                    value={confirmNewPassword}
                    onChange={(e) => {
                      setConfirmNewPassword(e.target.value);
                      setResetError(null);
                    }}
                    placeholder="Repeat new password"
                    className={inputClass}
                  />
                </div>

                {resetError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {resetError}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0A] py-3 text-sm font-bold text-white transition hover:bg-[#C89D3C] hover:text-[#0A0A0A]"
                >
                  <KeyRound className="h-4 w-4" />
                  Reset Password &amp; Sign In
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

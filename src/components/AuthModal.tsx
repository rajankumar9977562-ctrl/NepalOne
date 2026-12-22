import { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  updateProfile,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Mail, Phone, ShieldCheck, X } from 'lucide-react';
import { auth, mapAuthError } from '../firebase';
import type { AppLang } from '../types/app';

interface AuthModalProps {
  open: boolean;
  lang: AppLang;
  onClose: () => void;
  onSuccess: (user: User, message: string) => void;
}

type AuthMode = 'signin' | 'register' | 'phone' | 'reset';

export function AuthModal({ open, lang, onClose, onSuccess }: AuthModalProps) {
  const isNe = lang === 'ne';
  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('+977');
  const [otpCode, setOtpCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (!open) {
      setErrorMsg(null);
      setSuccessMsg(null);
      setLoading(false);
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // Ignore cleanup errors
        }
        recaptchaRef.current = null;
      }
      setConfirmation(null);
      setOtpCode('');
    }
  }, [open]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      onSuccess(cred.user, isNe ? 'Google बाट सफलतापूर्वक साइन इन भयो।' : 'Signed in with Google successfully.');
      onClose();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      onSuccess(cred.user, 'Signed in successfully.');
      onClose();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!displayName.trim() || !email.trim() || password.length < 6) {
      setErrorMsg('Enter your name, a valid email, and a password (at least 6 characters).');
      return;
    }
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: displayName.trim() });
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Non-fatal if rate limited
      }
      onSuccess(cred.user, 'Account created! Verification email sent.');
      onClose();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!email.trim()) {
      setErrorMsg('Enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccessMsg('Password recovery email sent! Check your inbox and spam folder.');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const cleaned = phone.replace(/[\s\-()]+/g, '');
    if (!/^\+[1-9]\d{7,14}$/.test(cleaned)) {
      setErrorMsg('Use international format, e.g., +9779800000000.');
      return;
    }
    setLoading(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, 'nepalone-recaptcha-container', {
          size: 'normal',
        });
      }
      const result = await signInWithPhoneNumber(auth, cleaned, recaptchaRef.current);
      setConfirmation(result);
      setSuccessMsg('OTP sent via SMS. Enter the 6-digit verification code below.');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // Ignore
        }
        recaptchaRef.current = null;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (otpCode.trim().length < 6) {
      setErrorMsg('Enter the 6-digit OTP code.');
      return;
    }
    setLoading(true);
    try {
      const cred = await confirmation.confirm(otpCode.trim());
      onSuccess(cred.user, 'Phone number verified and signed in.');
      onClose();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-screenshot-ignore="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to NepalOne"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0A1B34] p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className={`text-xl font-bold text-[#071A36] dark:text-white ${isNe ? 'font-ne' : ''}`}>
              {isNe ? 'नेपालवन खाता' : 'NepalOne Account'}
            </h2>
            <p className="text-xs text-[#4A5D7A] dark:text-[#9FB2CC] mt-0.5">
              {isNe
                ? 'तपाईंको प्रगति, बुकमार्क र अध्ययन योजना सुरक्षित सिङ्क गर्नुहोस्।'
                : 'Sync your private progress, bookmarks, PDFs, and study planner securely.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="p-1.5 rounded-lg hover:bg-[#EAF0F8] dark:hover:bg-[#152B4A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Google Sign-In Primary Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-white dark:bg-[#0F2341] hover:bg-[#F6F8FB] dark:hover:bg-[#152B4A] text-sm font-semibold text-[#071A36] dark:text-white cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-[#1646A0] dark:text-[#D4AF37]" />
          )}
          <span>{isNe ? 'Google / Gmail बाट जारी राख्नुहोस्' : 'Continue with Google / Gmail'}</span>
        </button>

        {/* Auth Method Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#EAF0F8] dark:bg-[#0D213F] text-[11px] font-semibold">
          {(
            [
              ['signin', 'Sign In'],
              ['register', 'Register'],
              ['phone', 'Phone OTP'],
              ['reset', 'Recover'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-1.5 rounded-md cursor-pointer transition-colors ${
                mode === id
                  ? 'bg-white dark:bg-[#1646A0] text-[#071A36] dark:text-white shadow-sm'
                  : 'text-[#4A5D7A] dark:text-[#9FB2CC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Status Messages */}
        {errorMsg && (
          <div className="flex items-start gap-2 rounded-lg bg-[#FEF2F2] dark:bg-[#3B1218] border border-[#FECACA] dark:border-[#7F1D1D] p-3 text-xs text-[#991B1B] dark:text-[#FCA5A5]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="flex items-start gap-2 rounded-lg bg-[#F0FDF4] dark:bg-[#0D2B1B] border border-[#BBF7D0] dark:border-[#166534] p-3 text-xs text-[#166534] dark:text-[#86EFAC]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Email Sign In */}
        {mode === 'signin' && (
          <form onSubmit={handleEmailSignIn} className="space-y-3">
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@gmail.com"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{loading ? 'Signing in...' : 'Sign In with Email'}</span>
            </button>
          </form>
        )}

        {/* Registration */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3">
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">Full Name</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                maxLength={100}
                placeholder="Your full name"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@gmail.com"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">Password (min 6 characters)</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Create a secure password"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        {/* Phone OTP */}
        {mode === 'phone' && (
          <div className="space-y-3">
            {!confirmation ? (
              <form onSubmit={handleSendOtp} className="space-y-3">
                <label className="block space-y-1 text-xs">
                  <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">
                    Mobile Number (with country code)
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+9779800000000"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent font-mono"
                  />
                </label>
                <div id="nepalone-recaptcha-container" className="overflow-x-auto" />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1646A0] dark:bg-[#D4AF37] text-white dark:text-[#071A36] text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{loading ? 'Sending OTP...' : 'Send SMS OTP'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <label className="block space-y-1 text-xs">
                  <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">6-digit OTP Code</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    required
                    placeholder="123456"
                    className="w-full px-3 py-2 text-center tracking-widest text-base font-mono rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
                  />
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmation(null);
                    setOtpCode('');
                  }}
                  className="w-full py-1.5 text-xs text-[#4A5D7A] dark:text-[#9FB2CC] hover:underline cursor-pointer"
                >
                  Change mobile number
                </button>
              </form>
            )}
            <p className="text-[11px] text-[#64748B] dark:text-[#9FB2CC] leading-relaxed">
              Note: Google Sign-In is enabled automatically. To activate Email/Password or Phone SMS OTP, enable those providers under Firebase Console → Authentication → Sign-in method.
            </p>
          </div>
        )}

        {/* Forgot Password / Recovery */}
        {mode === 'reset' && (
          <form onSubmit={handlePasswordReset} className="space-y-3">
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-[#4A5D7A] dark:text-[#9FB2CC]">Registered Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@gmail.com"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D1DAE8] dark:border-[#1E3A63] bg-transparent"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#071A36] dark:bg-[#D4AF37] text-white dark:text-[#071A36] text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{loading ? 'Sending link...' : 'Send Password Recovery Email'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

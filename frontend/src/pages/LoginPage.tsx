import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { AlertCircle, ArrowRight, CheckCircle2, Phone, ShieldCheck } from 'lucide-react';
import { auth, isFirebaseConfigured } from '../config/firebase';
import { BrandLogo } from '../components/BrandLogo';
import { COUNTRY_CODES } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
  }
}

export function LoginPage() {
  usePageTitle('Mobile OTP Login', 'Sign in securely to JM INTERIOR using your mobile number and OTP.');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/profile';
  const { user, isAdmin, refreshProfile } = useAuth();

  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recaptchaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (user) {
      navigate(isAdmin ? '/admin' : redirectTarget, { replace: true });
    }
  }, [user, isAdmin, navigate, redirectTarget]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  function initRecaptcha() {
    if (!auth) return null;
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
      });
    }
    return window.recaptchaVerifier;
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.length < 8 || cleaned.length > 15) {
      setError('Please enter a valid mobile number.');
      return;
    }

    if (!isFirebaseConfigured || !auth) {
      setError(
        'Firebase Phone Authentication is not configured yet. Please add your Firebase keys to frontend/.env.'
      );
      return;
    }

    setLoading(true);
    try {
      const verifier = initRecaptcha();
      if (!verifier) throw new Error('Unable to initialize reCAPTCHA.');
      const fullNumber = `${countryCode}${cleaned}`;
      const result = await signInWithPhoneNumber(auth, fullNumber, verifier);
      setConfirmationResult(result);
      setCooldown(60);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send OTP.';
      if (msg.includes('too-many-requests')) {
        setError('Too many OTP requests. Please wait a few minutes before retrying.');
      } else if (msg.includes('invalid-phone-number')) {
        setError('The mobile number format is invalid.');
      } else {
        setError(msg);
      }
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = undefined;
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!confirmationResult) return;
    if (otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      await confirmationResult.confirm(otp.trim());
      await refreshProfile();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid or expired OTP.';
      if (msg.includes('invalid-verification-code')) {
        setError('Incorrect OTP. Please double-check and try again.');
      } else if (msg.includes('code-expired')) {
        setError('OTP has expired. Please request a new OTP.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12 animate-fade-in">
      <div className="w-full rounded-2xl border border-[#E6DDD0] bg-white p-7 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <BrandLogo imgClassName="h-12 w-12" />
          <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2C2520]">
            Mobile OTP Login
          </h1>
          <p className="mt-1.5 text-xs text-[#6E655E]">
            Sign in with your mobile number to manage appointments, favourites, and reviews.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Firebase configuration is pending. Add your Firebase Web credentials in{' '}
              <code>frontend/.env</code> to enable live SMS OTP verification.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs text-rose-800 flex gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!confirmationResult ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1.5">
                Mobile Number
              </label>
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-3 py-2.5 text-sm text-[#2C2520] focus:border-[#8B6F47] focus:outline-none"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655E]" />
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] py-2.5 pl-9 pr-4 text-sm text-[#2C2520] focus:border-[#8B6F47] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B6F47] py-3 text-sm font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60 transition-colors"
            >
              {loading ? 'Sending OTP...' : 'Send OTP'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-xl bg-[#F2EDE4] p-3 text-xs text-[#5C472B] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                OTP sent to <strong>{countryCode}{phoneNumber}</strong>
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1.5">
                Enter 6-Digit OTP
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="••••••"
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] py-3 text-center text-lg font-bold tracking-[0.4em] text-[#2C2520] focus:border-[#8B6F47] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B6F47] py-3 text-sm font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>

            <div className="flex items-center justify-between text-xs text-[#6E655E]">
              <button
                type="button"
                onClick={() => {
                  setConfirmationResult(null);
                  setOtp('');
                }}
                className="hover:text-[#8B6F47]"
              >
                Change Number
              </button>
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={handleSendOtp}
                className="font-semibold text-[#8B6F47] disabled:text-[#6E655E]/50"
              >
                {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        <div id="recaptcha-container" ref={recaptchaRef} />

        <div className="mt-6 border-t border-[#F2EDE4] pt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#6E655E]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8B6F47]" />
          Protected by Firebase Phone Authentication & reCAPTCHA
        </div>
      </div>
    </div>
  );
}

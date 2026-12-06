import { Eye, EyeOff, KeyRound, Search, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { BrandLogo } from '../components/BrandLogo';
import { LoginIllustration } from '../components/Illustrations';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { user, loading, login, claimFirstRunAdmin, adminBootstrap } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showClaim, setShowClaim] = useState(false);
  const [claimEmail, setClaimEmail] = useState('admin@sahulat.pk');
  const [claimPassword, setClaimPassword] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [trackInput, setTrackInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7FB]">
        <div className="w-9 h-9 rounded-full border-3 border-[#605BFF]/20 border-t-[#605BFF] animate-spin" />
      </div>
    );
  }

  if (user) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const loggedIn = await login(values.email, values.password);
      showToast('Welcome back', `Signed in as ${loggedIn.name} (${loggedIn.role}).`, 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast('Sign in failed', extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminClaim = async (e) => {
    e.preventDefault();
    if (claimPassword.length < 6) {
      showToast('Password too short', 'Choose an admin password with at least 6 characters.', 'error');
      return;
    }
    setClaiming(true);
    try {
      const admin = await claimFirstRunAdmin({
        name: 'Tariq Mehmood',
        email: claimEmail,
        password: claimPassword,
      });
      showToast('Admin account claimed', `Signed in as ${admin.name}.`, 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast('Admin setup failed', extractErrorMessage(err), 'error');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F7FB]">
      <div className="w-full lg:w-[460px] xl:w-[500px] bg-white px-6 sm:px-12 py-10 flex flex-col justify-between border-r border-[#ECECF4]">
        <div className="max-w-sm w-full mx-auto my-auto">
          <div className="flex flex-col items-center text-center mb-8">
            <BrandLogo size="lg" showText={false} />
            <h1 className="text-2xl font-bold text-[#030229] mt-4">Log in to Sahulat</h1>
            <p className="text-sm text-[#6B7280] mt-1">
              One app for trusted household &amp; health services
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                })}
                className="w-full rounded-xl bg-[#F4F5F7] px-4 py-3 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
              />
              {errors.email && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  {...register('password', { required: 'Password is required' })}
                  className="w-full rounded-xl bg-[#F4F5F7] px-4 py-3 pr-11 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8F92A1] hover:text-[#030229]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white font-semibold py-3 text-sm transition-colors disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Log in'}
            </button>
          </form>

          <p className="text-center text-xs text-[#6B7280] mt-5">
            Don&apos;t have an account yet?{' '}
            <Link to="/signup" className="font-semibold text-[#605BFF] hover:underline">
              New Account
            </Link>
            {' · '}
            <Link
              to="/signup?role=provider"
              className="font-semibold text-[#605BFF] hover:underline"
            >
              Join as Provider
            </Link>
          </p>

          {adminBootstrap.needsFirstRunClaim && (
            <div className="mt-4 rounded-xl border border-[#E5E7EB] bg-[#FAFAFC] p-3.5">
              <button
                type="button"
                onClick={() => setShowClaim((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-semibold text-[#030229]"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#605BFF]" />
                  <span>First-Run Admin Setup (Claim Console)</span>
                </span>
                <span className="text-[#605BFF]">{showClaim ? 'Hide' : 'Setup'}</span>
              </button>
              {showClaim && (
                <form onSubmit={handleAdminClaim} className="mt-3 space-y-2.5">
                  <input
                    type="email"
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    placeholder="admin@sahulat.pk"
                    required
                    className="w-full rounded-lg bg-white border border-[#E5E7EB] px-3 py-2 text-xs text-[#030229]"
                  />
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-[#8F92A1] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={claimPassword}
                      onChange={(e) => setClaimPassword(e.target.value)}
                      placeholder="Set initial admin password (min 6 chars)"
                      required
                      className="w-full rounded-lg bg-white border border-[#E5E7EB] pl-8 pr-3 py-2 text-xs text-[#030229]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={claiming}
                    className="w-full rounded-lg bg-[#030229] hover:bg-[#1E1B4B] text-white text-xs font-semibold py-2 transition-colors"
                  >
                    {claiming ? 'Claiming Admin...' : 'Claim & Sign In as Admin'}
                  </button>
                </form>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (trackInput.trim()) navigate(`/track/${trackInput.trim().toUpperCase()}`);
            }}
            className="mt-5 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#8F92A1] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Track ID (e.g. SH-2026-0001)"
                className="w-full rounded-lg bg-[#F4F5F7] pl-8 pr-3 py-2 text-xs text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#605BFF]"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#605BFF] text-xs font-semibold text-[#030229] transition-colors whitespace-nowrap"
            >
              Track
            </button>
          </form>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 flex-col items-center justify-center p-12 bg-[#F7F7FB]">
        <LoginIllustration />
        <div className="max-w-md text-center mt-8">
          <h2 className="text-xl font-bold text-[#030229]">
            Verified Home &amp; Health Specialists Across Pakistan
          </h2>
          <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
            Book electricians, AC technicians, home physiotherapy, and tutors with live job status
            tracking and idempotent Sahulat Wallet receipts.
          </p>
        </div>
      </div>
    </div>
  );
}

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { BrandLogo } from '../components/BrandLogo';
import { SignupIllustration } from '../components/Illustrations';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PAKISTAN_AREAS, PAKISTAN_CITIES } from '../utils/format';

export function SignupPage() {
  const { user, loading, register: registerUser, adminBootstrap } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialParam = searchParams.get('role');
  const defaultRole =
    initialParam === 'provider' || initialParam === 'admin' ? initialParam : 'customer';

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: defaultRole,
      city: 'Karachi',
      area: 'DHA Phase 6',
      name: '',
      email: '',
      password: '',
      phone: '',
      businessName: '',
      inviteCode: '',
    },
  });

  const selectedRole = watch('role');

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
      const created = await registerUser({ ...values });
      showToast('Account created', `Welcome to Sahulat, ${created.name}!`, 'success');
      navigate(created.role === 'provider' ? '/verification' : '/dashboard');
    } catch (err) {
      showToast('Sign up failed', extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F7FB]">
      <div className="w-full lg:w-[480px] xl:w-[520px] bg-white px-6 sm:px-12 py-8 flex flex-col justify-center border-r border-[#ECECF4]">
        <div className="max-w-sm w-full mx-auto">
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo size="lg" showText={false} />
            <h1 className="text-2xl font-bold text-[#030229] mt-3">Create Sahulat Account</h1>
            <p className="text-xs text-[#6B7280] mt-1">
              Choose your role to book services, offer skills, or manage operations
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F5F7] rounded-xl mb-5">
            {['customer', 'provider', 'admin'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setValue('role', r)}
                className={`py-2 text-xs font-semibold rounded-lg capitalize transition-all ${
                  selectedRole === r
                    ? 'bg-white text-[#605BFF] shadow-sm'
                    : 'text-[#6B7280] hover:text-[#030229]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">Full Name</label>
              <input
                type="text"
                placeholder="Zainab Raza"
                {...register('name', { required: 'Full name is required' })}
                className="w-full rounded-xl bg-[#F4F5F7] px-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
              />
              {errors.name && <p className="text-xs text-[#DC2626] mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="zainab@example.pk"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email address' },
                })}
                className="w-full rounded-xl bg-[#F4F5F7] px-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
              />
              {errors.email && (
                <p className="text-xs text-[#DC2626] mt-1">{errors.email.message}</p>
              )}
            </div>

            {selectedRole === 'provider' && (
              <div>
                <label className="block text-xs font-semibold text-[#030229] mb-1">
                  Business / Trade Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Raza Precision Plumbing"
                  {...register('businessName', {
                    required: selectedRole === 'provider' ? 'Business name is required' : false,
                  })}
                  className="w-full rounded-xl bg-[#F4F5F7] px-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
                />
                {errors.businessName && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.businessName.message}</p>
                )}
              </div>
            )}

            {selectedRole === 'admin' && (
              <div>
                <label className="block text-xs font-semibold text-[#030229] mb-1">
                  Admin Invite Code
                </label>
                <input
                  type="password"
                  placeholder={
                    adminBootstrap.inviteConfigured
                      ? 'Enter server ADMIN_INVITE_CODE'
                      : 'Invite code unset — use First-Run Claim on Login'
                  }
                  {...register('inviteCode', {
                    required: selectedRole === 'admin' ? 'Invite code is required' : false,
                  })}
                  className="w-full rounded-xl bg-[#F4F5F7] px-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
                />
                {errors.inviteCode && (
                  <p className="text-xs text-[#DC2626] mt-1">{errors.inviteCode.message}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#030229] mb-1">City</label>
                <select
                  {...register('city')}
                  className="w-full rounded-xl bg-[#F4F5F7] px-3 py-2.5 text-sm text-[#030229] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#030229] mb-1">Area</label>
                <select
                  {...register('area')}
                  className="w-full rounded-xl bg-[#F4F5F7] px-3 py-2.5 text-sm text-[#030229] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
                >
                  {PAKISTAN_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">Phone</label>
              <input
                type="text"
                placeholder="+92 300 0000000"
                {...register('phone')}
                className="w-full rounded-xl bg-[#F4F5F7] px-4 py-2.5 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 6 characters"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters' },
                  })}
                  className="w-full rounded-xl bg-[#F4F5F7] px-4 py-2.5 pr-11 text-sm text-[#030229] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#605BFF]"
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
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-xs text-[#6B7280] mt-5">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#605BFF] hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 flex-col items-center justify-center p-12 bg-[#F7F7FB]">
        <SignupIllustration />
        <div className="max-w-md text-center mt-8">
          <h2 className="text-xl font-bold text-[#030229]">
            Built for Households &amp; Verified Tradespeople
          </h2>
          <p className="text-sm text-[#6B7280] mt-2 leading-relaxed">
            Customers receive PKR 5,000 starter Sahulat Wallet credit; providers upload verification
            credentials and manage slot calendars conflict-free.
          </p>
        </div>
      </div>
    </div>
  );
}

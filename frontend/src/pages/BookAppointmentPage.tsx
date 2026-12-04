import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, Calendar, CheckCircle2, MapPin } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import {
  APPOINTMENT_TIME_SLOTS,
  DEFAULT_CATEGORIES,
  SUPPORTED_CITIES_BY_STATE,
  SUPPORTED_STATES,
} from '../utils/constants';

const bookingSchema = z.object({
  clientName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phoneNumber: z.string().min(8, 'Valid mobile number is required'),
  date: z.string().min(1, 'Please select a date'),
  time: z.string().min(1, 'Please select a preferred time'),
  state: z.enum(['Tamil Nadu', 'Karnataka', 'Kerala'], {
    error: 'Services are available only in Tamil Nadu, Bengaluru (Karnataka), and Kerala',
  }),
  city: z.string().min(2, 'Please select a city'),
  service: z.string().min(2, 'Please select a service'),
  description: z.string().min(10, 'Please briefly describe your project requirements'),
  additionalMessage: z.string().optional(),
});

type BookingForm = z.infer<typeof bookingSchema>;

export function BookAppointmentPage() {
  usePageTitle('Book Appointment', 'Schedule an interior design consultation with JM INTERIOR in Tamil Nadu, Bengaluru, or Kerala.');
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || 'Interior Design';
  const { user, profile } = useAuth();

  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      state: 'Tamil Nadu',
      city: 'Chennai',
      service: initialService,
      time: APPOINTMENT_TIME_SLOTS[0],
    },
  });

  const selectedState = watch('state');

  useEffect(() => {
    if (profile) {
      if (profile.name) setValue('clientName', profile.name);
      if (profile.email) setValue('email', profile.email);
      if (profile.phoneNumber) setValue('phoneNumber', profile.phoneNumber);
    }
  }, [profile, setValue]);

  useEffect(() => {
    const cities = SUPPORTED_CITIES_BY_STATE[selectedState] || [];
    if (cities.length > 0) {
      setValue('city', cities[0]);
    }
  }, [selectedState, setValue]);

  async function onSubmit(data: BookingForm) {
    setSubmitStatus(null);
    if (!user) {
      setSubmitStatus({
        type: 'error',
        message: 'Please login with your mobile OTP first to confirm your appointment.',
      });
      return;
    }

    try {
      const res = await apiRequest<{ appointmentId: string }>('/client/appointments', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setSubmitStatus({
        type: 'success',
        message: `Appointment booked successfully (ID: ${res.appointmentId}). You can track or reschedule it in your Profile Dashboard.`,
      });
      reset();
    } catch (err) {
      setSubmitStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to book appointment.',
      });
    }
  }

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="animate-fade-in">
      <section className="border-b border-[#E6DDD0] bg-[#F2EDE4]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6F47]">
            Consultation
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#2C2520] sm:text-5xl">
            Book an Appointment
          </h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-[#6E655E]">
            <MapPin className="h-4 w-4 text-[#8B6F47]" />
            Available exclusively in Tamil Nadu, Bengaluru (Karnataka), and Kerala.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        {!user && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#8B6F47]/40 bg-[#F2EDE4] p-5">
            <div className="text-sm text-[#2C2520]">
              <strong>Mobile OTP Login Required:</strong> Please sign in so we can link your
              appointment to your client dashboard.
            </div>
            <Link
              to="/login?redirect=/book-appointment"
              className="rounded-xl bg-[#8B6F47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5C472B]"
            >
              Login with OTP
            </Link>
          </div>
        )}

        {submitStatus && (
          <div
            className={`mb-6 flex items-start gap-2.5 rounded-2xl border p-4 text-sm ${
              submitStatus.type === 'success'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            {submitStatus.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            )}
            <span>{submitStatus.message}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-2xl border border-[#E6DDD0] bg-white p-7 shadow-sm sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">Full Name *</label>
              <input
                {...register('clientName')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                placeholder="Your full name"
              />
              {errors.clientName && <p className="mt-1 text-xs text-rose-600">{errors.clientName.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">Email *</label>
              <input
                type="email"
                {...register('email')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                {...register('phoneNumber')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
                placeholder="+91 9876543210"
              />
              {errors.phoneNumber && (
                <p className="mt-1 text-xs text-rose-600">{errors.phoneNumber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                Service Required *
              </label>
              <select
                {...register('service')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
              >
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c.categoryId} value={c.categoryName}>
                    {c.categoryName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                Service State *
              </label>
              <select
                {...register('state')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
              >
                {SUPPORTED_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'Karnataka' ? 'Karnataka (Bengaluru only)' : st}
                  </option>
                ))}
              </select>
              {errors.state && <p className="mt-1 text-xs text-rose-600">{errors.state.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">City *</label>
              <select
                {...register('city')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
              >
                {(SUPPORTED_CITIES_BY_STATE[selectedState] || []).map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                Preferred Date *
              </label>
              <input
                type="date"
                min={todayStr}
                {...register('date')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
              />
              {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2C2520] mb-1">
                Preferred Time *
              </label>
              <select
                {...register('time')}
                className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
              >
                {APPOINTMENT_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2C2520] mb-1">
              Project Description *
            </label>
            <textarea
              rows={3}
              {...register('description')}
              placeholder="e.g., 3BHK modular kitchen & wardrobe design at Anna Nagar..."
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2C2520] mb-1">
              Additional Message (Optional)
            </label>
            <input
              {...register('additionalMessage')}
              placeholder="Any preferred style, budget range, or landmark"
              className="w-full rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B6F47] py-3.5 text-sm font-semibold text-white hover:bg-[#5C472B] disabled:opacity-60 transition-colors"
          >
            <Calendar className="h-4 w-4" />
            {isSubmitting ? 'Booking...' : 'Confirm Appointment Request'}
          </button>
        </form>
      </section>
    </div>
  );
}

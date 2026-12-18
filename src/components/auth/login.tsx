import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, MailCheck, Quote } from 'lucide-react';
import logo from '../../assets/logo-mark-opt.png';
import ThemeToggle from '../ThemeToggle';
import dashboardImg from '../../assets/dashboard-ui-opt.jpg';

/*
  LOGIN PAGE (UI only, no backend)

  Same layout as the signup page: form on the left, showcase on the right.
  The form has 2 steps:
    step "login" -> email + password
    step "otp"   -> 6-digit code sent to the user's email
*/

const OTP_LENGTH = 6;

/* ---------- Reusable class names ---------- */
const labelClass = 'mb-1.5 block text-sm font-medium text-slate-300';
const inputClass =
  'w-full rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15';
const primaryButtonClass =
  'btn-shine group flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-3 text-sm font-semibold shadow-lg shadow-violet-600/25 transition hover:-translate-y-0.5 hover:shadow-violet-600/40 active:translate-y-0';

export default function Login() {
  const [step, setStep] = useState<'login' | 'otp'>('login');

  // Step 1
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: one digit per box
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Step 1 submit: UI only, go to OTP step
  function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStep('otp');
  }

  // Step 2 submit: UI only
  function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log({ email, otp: otp.join('') });
  }

  // Type a digit -> save it and jump to the next box
  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    if (digit && index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus();
  }

  // Backspace on an empty box -> go to the previous box
  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
  }

  // Paste "123456" -> fill all boxes
  function handleOtpPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    const newOtp = Array(OTP_LENGTH).fill('');
    digits.split('').forEach((d, i) => (newOtp[i] = d));
    setOtp(newOtp);
    otpRefs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
  }

  return (
    <main className="min-h-screen bg-ink-950 text-white lg:grid lg:grid-cols-2">
      <style>{PAGE_CSS}</style>

      {/* ================= LEFT: form ================= */}
      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16">
        {/* Logo + light/dark theme button */}
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          {/* ---------- STEP 1: email + password ---------- */}
          {step === 'login' && (
            <div key="login">
              <div className="fade-up" style={{ animationDelay: '0.05s' }}>
                <h1 className="text-2xl font-bold sm:text-3xl">Welcome back</h1>
                <p className="mt-2 text-sm text-slate-400">Log in to see your job matches.</p>
              </div>

              <form onSubmit={handleLogin} className="mt-8 space-y-4">
                {/* Email */}
                <div className="fade-up" style={{ animationDelay: '0.2s' }}>
                  <label htmlFor="email" className={labelClass}>Email</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                {/* Password */}
                <div className="fade-up" style={{ animationDelay: '0.25s' }}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="password" className="text-sm font-medium text-slate-300">Password</label>
                    <a href="#" className="text-xs font-medium text-violet-400 hover:text-white">Forgot password?</a>
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-11`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition hover:text-white"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button type="submit" className={`fade-up ${primaryButtonClass}`} style={{ animationDelay: '0.3s' }}>
                  Continue
                  <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                </button>
              </form>

              <p className="fade-up mt-6 text-center text-sm text-slate-400" style={{ animationDelay: '0.35s' }}>
                Don&apos;t have an account?{' '}
                <a href="/signup" className="font-semibold text-violet-400 transition hover:text-white">Sign up</a>
              </p>
            </div>
          )}

          {/* ---------- STEP 2: OTP ---------- */}
          {step === 'otp' && (
            <div key="otp">
              <button
                type="button"
                onClick={() => setStep('login')}
                className="fade-up mb-8 flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-white"
              >
                <ArrowLeft size={16} /> Back
              </button>

              <div className="fade-up" style={{ animationDelay: '0.05s' }}>
                <span className="pop mb-5 flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-fuchsia-600 shadow-lg shadow-violet-600/30">
                  <MailCheck size={22} />
                </span>
                <h1 className="text-2xl font-bold sm:text-3xl">Check your email</h1>
                <p className="mt-2 text-sm text-slate-400">
                  We sent a 6-digit code to <span className="font-medium break-all text-white">{email}</span>
                </p>
              </div>

              <form onSubmit={handleVerify} className="mt-8 space-y-6">
                {/* 6 OTP boxes */}
                <div className="fade-up grid grid-cols-6 gap-2 sm:gap-3" style={{ animationDelay: '0.1s' }}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={handleOtpPaste}
                      autoFocus={index === 0}
                      aria-label={`Digit ${index + 1}`}
                      className={`aspect-square w-full min-w-0 rounded-lg border bg-white/[0.04] text-center text-lg font-semibold outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 sm:text-xl ${
                        digit ? 'pop border-violet-500/60' : 'border-white/10'
                      }`}
                    />
                  ))}
                </div>

                <button type="submit" className={`fade-up ${primaryButtonClass}`} style={{ animationDelay: '0.15s' }}>
                  Verify &amp; log in
                  <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                </button>
              </form>

              <p className="fade-up mt-6 text-center text-sm text-slate-400" style={{ animationDelay: '0.2s' }}>
                Didn&apos;t get the code?{' '}
                <button type="button" className="font-semibold text-violet-400 transition hover:text-white">Resend</button>
              </p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-600 lg:text-left">© 2026 JobPilot</p>
      </section>

      {/* ================= RIGHT: showcase (desktop only) ================= */}
      <Showcase />
    </main>
  );
}

/* ---------- Logo (links back to home) ---------- */
function Logo() {
  return (
    <a href="/" className="flex w-fit items-center gap-2">
      <img src={logo} alt="" width={24} height={30} />
      <span className="text-lg font-bold">
        Job<span className="bg-linear-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">Pilot</span>
      </span>
    </a>
  );
}

/* ---------- Right side: quote + dashboard screenshot (desktop only) ---------- */
function Showcase() {
  return (
    <aside className="slide-in stay-dark relative m-3 hidden overflow-hidden rounded-3xl bg-[#0b0a24] lg:sticky lg:top-3 lg:flex lg:h-[calc(100vh-1.5rem)] lg:flex-col lg:self-start">
      {/* background: violet glow + grid lines on the right */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_55%,rgb(124_58_237/0.75),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_100%,rgb(192_38_211/0.35),transparent_45%)]" />
      <div className="bg-grid absolute inset-0" />

      {/* Quote */}
      <div className="fade-up relative px-12 pt-14 xl:px-16 xl:pt-20" style={{ animationDelay: '0.3s' }}>
        <p className="max-w-xl text-2xl leading-snug font-semibold xl:text-[28px]">
          “JobPilot sends my applications and follow-ups for me, so I spend my time preparing for interviews, not filling forms”
        </p>
        <div className="mt-6 flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-xl bg-violet-300 text-violet-950">
            <Quote size={22} fill="currentColor" />
          </span>
          <div>
            <p className="font-semibold">Arjun Mehta</p>
            <p className="text-sm text-white/70">Full Stack Developer, Pune</p>
          </div>
        </div>
      </div>

      {/* Dashboard screenshot: sticks out of the right and bottom edges */}
      <div className="relative mt-12 flex-1">
        <div className="rise absolute top-0 left-12 w-[150%] rounded-2xl border-8 border-white/20 bg-white/10 xl:left-16">
          <img
            src={dashboardImg}
            alt="JobPilot dashboard"
            width={1600}
            height={1418}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full rounded-lg"
          />
        </div>
      </div>
    </aside>
  );
}

/* ---------- Animations (plain CSS, very light) ---------- */
const PAGE_CSS = `
.fade-up  { animation: fade-up 0.6s cubic-bezier(.2,.8,.2,1) both; }
.slide-in { animation: slide-in 0.8s cubic-bezier(.2,.8,.2,1) both; }
.rise     { animation: rise 1s 0.4s cubic-bezier(.2,.8,.2,1) both; }
.pop      { animation: pop 0.3s ease-out; }

/* grid lines on the right panel, fading out to the left */
.bg-grid {
  background-image:
    linear-gradient(rgb(255 255 255 / 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / 0.08) 1px, transparent 1px);
  background-size: 44px 44px;
  mask-image: radial-gradient(ellipse at 90% 45%, black, transparent 65%);
}

/* keep browser autofill dark (Chrome paints it light blue by default) */
input:-webkit-autofill {
  -webkit-text-fill-color: #fff;
  -webkit-box-shadow: 0 0 0 1000px #11131f inset;
  caret-color: #fff;
}
.light input:-webkit-autofill {
  -webkit-text-fill-color: #0f1222;
  -webkit-box-shadow: 0 0 0 1000px #eef0f5 inset;
  caret-color: #0f1222;
}

/* light shine across the main button on hover */
.btn-shine { position: relative; overflow: hidden; }
.btn-shine::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(120deg, transparent 30%, rgb(255 255 255 / 0.3), transparent 70%);
  transform: translateX(-100%);
}
.btn-shine:hover::after { transform: translateX(100%); transition: transform 0.7s; }

@keyframes fade-up  { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes slide-in { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: none; } }
@keyframes rise     { from { opacity: 0; transform: translateY(60px); } to { opacity: 1; transform: none; } }
@keyframes pop      { 50% { transform: scale(1.1); } }

@media (prefers-reduced-motion: reduce) {
  .fade-up, .slide-in, .rise, .pop { animation: none; }
}
`;

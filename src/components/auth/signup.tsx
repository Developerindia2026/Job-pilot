import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Quote } from 'lucide-react';
import logo from '../../assets/logo-mark-opt.png';
import ThemeToggle from '../ThemeToggle';
import dashboardImg from '../../assets/dashboard-ui-opt.jpg';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface FormData {
  username: string;
  email: string;
  password: string;
  phone: string;
}

/*
  SIGNUP PAGE (UI only, no backend)

  Layout (like the reference design):
  ┌──────────────────────┬──────────────────────┐
  │  Form (left)         │  Showcase (right)    │
  │  logo, heading,      │  quote + dashboard   │
  │  fields              │  image (desktop)     │
  └──────────────────────┴──────────────────────┘
  On phones / tablets only the form is shown.
*/

/* ---------- Reusable class names ---------- */
const labelClass = 'mb-1.5 block text-sm font-medium text-slate-300';
const inputClass =
  'w-full rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15';

export default function Signup() {
  const route = process.env.FROTENDSERVER!;
  if (!route) {
    alert(`frotnend api route is missing in env`);
  }

  const navigate = useNavigate();

  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    password: '',
    phone: '',
  });
  const [countryCode, setCountryCode] = useState('+91'); // +91 selected by default
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/auth/signup', formData);
      navigate('/dashboard');
    } catch (error: any) {
      console.log(error);
      alert(error.message);
    }
  };

  const handleInput = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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
          <div className="fade-up" style={{ animationDelay: '0.05s' }}>
            <h1 className="text-2xl font-bold sm:text-3xl">Create an account</h1>
            <p className="mt-2 text-sm text-slate-400">Let AI find and apply to jobs for you.</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {/* Full name */}
            <div className="fade-up" style={{ animationDelay: '0.2s' }}>
              <label htmlFor="name" className={labelClass}>
                Full name
              </label>
              <input
                id="name"
                type="text"
                placeholder="Rahul Sharma"
                name="username"
                autoComplete="name"
                value={formData.username}
                onChange={handleInput}
                className={inputClass}
                required
              />
            </div>

            {/* Email */}
            <div className="fade-up" style={{ animationDelay: '0.25s' }}>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={formData.email}
                name="email"
                onChange={handleInput}
                className={inputClass}
                required
              />
            </div>

            {/* Phone: country code (+91 default) + number */}
            <div className="fade-up" style={{ animationDelay: '0.3s' }}>
              <label htmlFor="phone" className={labelClass}>
                Phone number
              </label>
              <div className="flex gap-2">
                {/* fixed-width box for the country code */}
                <div className="w-24 shrink-0">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    aria-label="Country code"
                    className={`${inputClass} cursor-pointer [&>option]:bg-ink-900`}
                  >
                    <option value="+91">+91</option>
                    <option value="+1">+1</option>
                    <option value="+44">+44</option>
                    <option value="+971">+971</option>
                  </select>
                </div>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  autoComplete="tel-national"
                  maxLength={10}
                  name="phone"
                  value={formData.phone}
                  onChange={handleInput}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Password with show / hide */}
            <div className="fade-up" style={{ animationDelay: '0.35s' }}>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  value={formData.password}
                  onChange={handleInput}
                  name="password"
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

            {/* Terms */}
            <label
              className="fade-up flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-slate-400"
              style={{ animationDelay: '0.4s' }}
            >
              <input
                type="checkbox"
                required
                className="mt-0.5 size-4 shrink-0 accent-violet-600"
              />
              <span>
                I agree to the{' '}
                <a href="#" className="text-violet-400 underline-offset-2 hover:underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-violet-400 underline-offset-2 hover:underline">
                  Privacy Policy
                </a>
                .
              </span>
            </label>

            <button
              type="submit"
              className="fade-up btn-shine group flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-3 text-sm font-semibold shadow-lg shadow-violet-600/25 transition hover:-translate-y-0.5 hover:shadow-violet-600/40 active:translate-y-0"
              style={{ animationDelay: '0.45s' }}
            >
              Create account
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </button>
          </form>

          <p
            className="fade-up mt-6 text-center text-sm text-slate-400"
            style={{ animationDelay: '0.5s' }}
          >
            Already have an account?{' '}
            <a href="/login" className="font-semibold text-violet-400 transition hover:text-white">
              Log in
            </a>
          </p>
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
        Job
        <span className="bg-linear-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
          Pilot
        </span>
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
      <div
        className="fade-up relative px-12 pt-14 xl:px-16 xl:pt-20"
        style={{ animationDelay: '0.3s' }}
      >
        <p className="max-w-xl text-2xl leading-snug font-semibold xl:text-[28px]">
          “Since I started using JobPilot my job search is so much easier. From finding matching
          roles to applying and tracking interviews, everything is in one place”
        </p>
        <div className="mt-6 flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-xl bg-violet-300 text-violet-950">
            <Quote size={22} fill="currentColor" />
          </span>
          <div>
            <p className="font-semibold">Priya Sharma</p>
            <p className="text-sm text-white/70">Frontend Developer, Bengaluru</p>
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

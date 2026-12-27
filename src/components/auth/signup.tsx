import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  MailCheck,
  Quote,
} from "lucide-react";
import logo from "../../assets/logo-mark-opt.png";
import ThemeToggle from "../ThemeToggle";
import dashboardImg from "../../assets/dashboard-ui-opt.jpg";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import OtpInput from "./OtpInput";

interface FormData {
  username: string;
  email: string;
  password: string;
  phone: string;
}

type FormErrors = Partial<Record<keyof FormData, string>>;

const PHONE_LENGTH_BY_COUNTRY_CODE: Record<string, number> = {
  "+91": 10,
  "+1": 10,
  "+44": 10,
  "+971": 9,
};

// Validate all signup fields before sending an OTP.
function validateDetails(data: FormData, countryCode: string): FormErrors {
  const errors: FormErrors = {};
  const username = data.username.trim();
  const email = data.email.trim();

  if (!username) {
    errors.username = "Please enter your full name.";
  } else if (username.length < 2 || username.length > 50) {
    errors.username = "Name must be between 2 and 50 characters.";
  } else if (!/^[\p{L}][\p{L}\p{M} .'-]*$/u.test(username)) {
    errors.username =
      "Name can contain letters, spaces, apostrophes, dots and hyphens only.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    errors.email = "Please enter a valid email address.";
  }

  const expectedPhoneLength = PHONE_LENGTH_BY_COUNTRY_CODE[countryCode] ?? 10;
  if (!new RegExp(`^\\d{${expectedPhoneLength}}$`).test(data.phone)) {
    errors.phone = `Phone number must contain exactly ${expectedPhoneLength} digits for ${countryCode}.`;
  }

  if (data.password.length < 7) {
    errors.password = "Password must be more than 6 characters.";
  } else if (data.password.length > 64) {
    errors.password = "Password cannot exceed 64 characters.";
  } else if (!/[A-Za-z]/.test(data.password) || !/\d/.test(data.password)) {
    errors.password =
      "Password must contain at least one letter and one number.";
  }

  return errors;
}

const OTP_LENGTH = 6;
const RESEND_WAIT_SECONDS = 30;

// Reusable styles for form labels, inputs, and the main button.
const labelClass = "mb-1.5 block text-sm font-medium text-slate-300";
const inputClass =
  "w-full rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15";
const primaryButtonClass =
  "btn-shine group flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-3 text-sm font-semibold shadow-lg shadow-violet-600/25 transition hover:-translate-y-0.5 hover:shadow-violet-600/40 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60";

// Creates six empty values for the six OTP boxes.
function emptyOtp(): string[] {
  return Array(OTP_LENGTH).fill("");
}

export default function Signup() {
  const API_URL = import.meta.env.VITE_FRONTKEY;
  const navigate = useNavigate();

  // Chooses which screen to show: signup details or OTP verification.
  const [step, setStep] = useState<"details" | "otp">("details");

  // Keeps all details entered by the user.
  const [formData, setFormData] = useState<FormData>({
    username: "",
    email: "",
    password: "",
    phone: "",
  });

  const [countryCode, setCountryCode] = useState("+91");
  const [showPassword, setShowPassword] = useState(false);
  const [detailsErrors, setDetailsErrors] = useState<FormErrors>({});

  // Keeps OTP digits, errors, loading states, and resend countdown.
  const [otp, setOtp] = useState<string[]>(emptyOtp());
  const [otpError, setOtpError] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(0);

  // Decreases the resend countdown by one every second.
  useEffect(() => {
    if (resendSecondsLeft === 0) return;

    const timer = setTimeout(() => {
      setResendSecondsLeft((seconds) => seconds - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendSecondsLeft]);

  // Calls the backend to generate an OTP and send it to the user's email.
  async function sendOtp(email: string): Promise<boolean> {
    if (!API_URL) {
      setOtpError("FRONTNED API URL is missing. Check VITE_FRONTKEY in .env.");
      return false;
    }

    setIsSendingOtp(true);
    setOtpError("");

    try {
      const response = await axios.post(`${API_URL}/api/auth/send-otp`, {
        email,
      });

      if (!response.data.success) {
        setOtpError(response.data.message || "Unable to send OTP.");
        return false;
      }

      setOtp(emptyOtp());
      setResendSecondsLeft(RESEND_WAIT_SECONDS);
      return true;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;

      setOtpError(message || "Could not send OTP. Please try again.");
      return false;
    } finally {
      setIsSendingOtp(false);
    }
  }

  // Checks the entered OTP and returns the signup verification token.
  async function verifyOtp(email: string, code: string): Promise<string> {
    const response = await axios.post(`${API_URL}/api/auth/verify-otp`, {
      email,
      enterOTP: code,
    });

    if (!response.data.success || !response.data.signupToken) {
      throw new Error(response.data.message || "OTP verification failed.");
    }

    return response.data.signupToken;
  }

  // Updates the matching form field when the user types.
  function handleInput(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    // Keep the phone field numeric-only, even when users paste text.
    const phoneLimit = PHONE_LENGTH_BY_COUNTRY_CODE[countryCode] ?? 10;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, phoneLimit) : value;

    setFormData((previousData) => ({
      ...previousData,
      [name]: nextValue,
    }));

    if (name in detailsErrors) {
      setDetailsErrors((previousErrors) => ({
        ...previousErrors,
        [name]: undefined,
      }));
    }
  }

  // Sends OTP and opens the OTP screen only if the API call succeeds.
  async function handleDetailsSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors = validateDetails(formData, countryCode);
    setDetailsErrors(errors);

    if (Object.keys(errors).length > 0) return;

    const sent = await sendOtp(formData.email.trim());

    if (sent) setStep("otp");
  }

  // Verifies OTP, creates the account, and redirects to the dashboard.
  async function handleOtpSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const enteredCode = otp.join("");

    if (enteredCode.length !== OTP_LENGTH) {
      setOtpError("Please enter all 6 digits.");
      return;
    }

    if (!API_URL) {
      setOtpError("Backend API URL is missing. Check VITE_FRONTKEY in .env.");
      return;
    }

    setIsVerifying(true);
    setOtpError("");

    try {
      // First verify the OTP and get a short-lived signup token.
      const signupToken = await verifyOtp(formData.email, enteredCode);

      // Then send signup details and the token to create the account.
      await axios.post(
        `${API_URL}/api/auth/signup`,
        {
          ...formData,
          username: formData.username.trim(),
          email: formData.email.trim(),
          phone: `${countryCode}${formData.phone}`,
          signupToken,
        },
        { withCredentials: true },
      );

      // The backend sets the login cookie after successful signup.
      navigate("/dashboard");
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : error instanceof Error
          ? error.message
          : undefined;

      setOtpError(message || "Something went wrong. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }

  // Updates the OTP boxes and clears any old error message.
  function handleOtpChange(newOtp: string[]) {
    setOtp(newOtp);
    setOtpError("");
  }

  // Goes back to the details screen without clearing the entered details.
  function goBackToDetails() {
    setStep("details");
    setOtpError("");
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
          {/* ==================== STEP 1: details ==================== */}
          {step === "details" && (
            <div key="details">
              <div className="fade-up" style={{ animationDelay: "0.05s" }}>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Create an account
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  Let AI find and apply to jobs for you.
                </p>
              </div>

              <form onSubmit={handleDetailsSubmit} className="mt-8 space-y-4">
                {/* Full name */}
                <div className="fade-up" style={{ animationDelay: "0.2s" }}>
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
                    maxLength={50}
                    minLength={2}
                    aria-invalid={Boolean(detailsErrors.username)}
                    aria-describedby={
                      detailsErrors.username ? "username-error" : undefined
                    }
                    className={`${inputClass} ${detailsErrors.username ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : ""}`}
                    required
                  />
                  {detailsErrors.username && (
                    <p
                      id="username-error"
                      role="alert"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {detailsErrors.username}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="fade-up" style={{ animationDelay: "0.25s" }}>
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
                    maxLength={254}
                    aria-invalid={Boolean(detailsErrors.email)}
                    aria-describedby={
                      detailsErrors.email ? "email-error" : undefined
                    }
                    className={`${inputClass} ${detailsErrors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : ""}`}
                    required
                  />
                  {detailsErrors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {detailsErrors.email}
                    </p>
                  )}
                </div>

                {/* Phone: country code (+91 default) + number */}
                <div className="fade-up" style={{ animationDelay: "0.3s" }}>
                  <label htmlFor="phone" className={labelClass}>
                    Phone number
                  </label>
                  <div className="flex gap-2">
                    {/* fixed-width box for the country code */}
                    <div className="w-24 shrink-0">
                      <select
                        value={countryCode}
                        onChange={(e) => {
                          setCountryCode(e.target.value);
                          setDetailsErrors((previousErrors) => ({
                            ...previousErrors,
                            phone: undefined,
                          }));
                        }}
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
                      maxLength={
                        PHONE_LENGTH_BY_COUNTRY_CODE[countryCode] ?? 10
                      }
                      name="phone"
                      value={formData.phone}
                      onChange={handleInput}
                      pattern={`[0-9]{${PHONE_LENGTH_BY_COUNTRY_CODE[countryCode] ?? 10}}`}
                      aria-invalid={Boolean(detailsErrors.phone)}
                      aria-describedby={
                        detailsErrors.phone ? "phone-error" : undefined
                      }
                      className={`${inputClass} ${detailsErrors.phone ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : ""}`}
                      required
                    />
                  </div>
                  {detailsErrors.phone && (
                    <p
                      id="phone-error"
                      role="alert"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {detailsErrors.phone}
                    </p>
                  )}
                </div>

                {/* Password with show / hide */}
                <div className="fade-up" style={{ animationDelay: "0.35s" }}>
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 7 characters, including a number"
                      autoComplete="new-password"
                      minLength={7}
                      maxLength={64}
                      value={formData.password}
                      onChange={handleInput}
                      name="password"
                      aria-invalid={Boolean(detailsErrors.password)}
                      aria-describedby={
                        detailsErrors.password ? "password-error" : undefined
                      }
                      className={`${inputClass} pr-11 ${detailsErrors.password ? "border-red-500 focus:border-red-500 focus:ring-red-500/15" : ""}`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition hover:text-white"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {detailsErrors.password && (
                    <p
                      id="password-error"
                      role="alert"
                      className="mt-1.5 text-xs text-red-400"
                    >
                      {detailsErrors.password}
                    </p>
                  )}
                </div>

                {/* Terms */}
                <label
                  className="fade-up flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-slate-400"
                  style={{ animationDelay: "0.4s" }}
                >
                  <input
                    type="checkbox"
                    required
                    className="mt-0.5 size-4 shrink-0 accent-violet-600"
                  />
                  <span>
                    I agree to the{" "}
                    <a
                      href="#"
                      className="text-violet-400 underline-offset-2 hover:underline"
                    >
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a
                      href="#"
                      className="text-violet-400 underline-offset-2 hover:underline"
                    >
                      Privacy Policy
                    </a>
                    .
                  </span>
                </label>

                {otpError && (
                  <p role="alert" className="text-sm text-red-400">
                    {otpError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSendingOtp}
                  className={`fade-up ${primaryButtonClass}`}
                  style={{ animationDelay: "0.45s" }}
                >
                  {isSendingOtp ? "Sending code..." : "Continue"}
                  <ArrowRight
                    size={16}
                    className="transition group-hover:translate-x-1"
                  />
                </button>
              </form>

              <p
                className="fade-up mt-6 text-center text-sm text-slate-400"
                style={{ animationDelay: "0.5s" }}
              >
                Already have an account?{" "}
                <a
                  href="/login"
                  className="font-semibold text-violet-400 transition hover:text-white"
                >
                  Log in
                </a>
              </p>
            </div>
          )}

          {/* ==================== STEP 2: OTP ==================== */}
          {step === "otp" && (
            <div key="otp">
              <button
                type="button"
                onClick={goBackToDetails}
                className="fade-up mb-8 flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-white"
              >
                <ArrowLeft size={16} /> Back
              </button>

              <div className="fade-up" style={{ animationDelay: "0.05s" }}>
                <span className="pop mb-5 flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-fuchsia-600 shadow-lg shadow-violet-600/30">
                  <MailCheck size={22} />
                </span>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Verify your email
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  We sent a {OTP_LENGTH}-digit code to{" "}
                  <span className="font-medium break-all text-white">
                    {formData.email}
                  </span>
                </p>
              </div>

              <form onSubmit={handleOtpSubmit} className="mt-8 space-y-6">
                <div className="fade-up" style={{ animationDelay: "0.1s" }}>
                  <OtpInput
                    value={otp}
                    onChange={handleOtpChange}
                    hasError={otpError !== ""}
                  />

                  {/* Error message (only shown when there is one) */}
                  {otpError && (
                    <p role="alert" className="mt-3 text-sm text-red-400">
                      {otpError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isVerifying}
                  className={`fade-up ${primaryButtonClass}`}
                  style={{ animationDelay: "0.15s" }}
                >
                  {isVerifying ? "Verifying..." : "Verify & create account"}
                  <ArrowRight
                    size={16}
                    className="transition group-hover:translate-x-1"
                  />
                </button>
              </form>

              {/* Resend: disabled while the countdown is running */}
              <p
                className="fade-up mt-6 text-center text-sm text-slate-400"
                style={{ animationDelay: "0.2s" }}
              >
                Didn&apos;t get the code?{" "}
                {resendSecondsLeft > 0 ? (
                  <span>Resend in {resendSecondsLeft}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => sendOtp(formData.email)}
                    disabled={isSendingOtp}
                    className="font-semibold text-violet-400 transition hover:text-white"
                  >
                    Resend
                  </button>
                )}
              </p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-600 lg:text-left">
          © 2026 JobPilot
        </p>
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
        style={{ animationDelay: "0.3s" }}
      >
        <p className="max-w-xl text-2xl leading-snug font-semibold xl:text-[28px]">
          “Since I started using JobPilot my job search is so much easier. From
          finding matching roles to applying and tracking interviews, everything
          is in one place”
        </p>
        <div className="mt-6 flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-xl bg-violet-300 text-violet-950">
            <Quote size={22} fill="currentColor" />
          </span>
          <div>
            <p className="font-semibold">Priya Sharma</p>
            <p className="text-sm text-white/70">
              Frontend Developer, Bengaluru
            </p>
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

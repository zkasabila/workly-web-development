import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";
import {
  Eye,
  EyeOff,
  X,
  Mail,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

const API_URL = "https://workly-id.site.je";

// Konfigurasi EmailJS Workly
const EMAILJS_SERVICE_ID = "service_flbua9m";
const EMAILJS_TEMPLATE_ID = "template_kdrc64h";
const EMAILJS_PUBLIC_KEY = "RWTfB-HQQRQJujquY";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // State Modal Forgot Password (EmailJS OTP)
  const [forgotModal, setForgotModal] = useState({
    isOpen: false,
    step: 1, // 1: Input Email | 2: Verifikasi 6-Digit OTP | 3: Password Baru | 4: Sukses
    email: "",
    generatedOtp: "",
    otpExpiresAt: null,
    otpDigits: ["", "", "", "", "", ""],
    newPassword: "",
    confirmPassword: "",
    showNewPass: false,
    showConfirmPass: false,
    loading: false,
    error: "",
    info: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.status) {
        localStorage.setItem("workly_user", JSON.stringify(result.user));
        navigate("/home");
      } else {
        setErrorMsg(result.message || "Username atau password salah.");
      }
    } catch {
      setErrorMsg("Gagal terhubung ke server PHP. Pastikan terminal PHP berjalan.");
    } finally {
      setLoading(false);
    }
  };

  const openForgotModal = () => {
    setForgotModal({
      isOpen: true,
      step: 1,
      email: "",
      generatedOtp: "",
      otpExpiresAt: null,
      otpDigits: ["", "", "", "", "", ""],
      newPassword: "",
      confirmPassword: "",
      showNewPass: false,
      showConfirmPass: false,
      loading: false,
      error: "",
      info: "",
    });
  };

  const closeForgotModal = () => {
    if (forgotModal.loading) return;
    setForgotModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Tahap 1 & Resend: Cek email di DB lalu kirim 6 digit OTP lewat EmailJS
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();

    const trimmedEmail = forgotModal.email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setForgotModal((prev) => ({
        ...prev,
        error: "Masukkan alamat email yang valid.",
      }));
      return;
    }

    setForgotModal((prev) => ({ ...prev, loading: true, error: "", info: "" }));

    try {
      // 1. Cek apakah email terdaftar di database
      const res = await fetch(`${API_URL}/auth/forgot_password.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check_email",
          email: trimmedEmail,
        }),
      });
      const result = await res.json();

      if (!result.status) {
        setForgotModal((prev) => ({
          ...prev,
          loading: false,
          error: result.message || "Email tidak terdaftar.",
        }));
        return;
      }

      // 2. Generate 6 digit OTP acak & kirim via EmailJS
      const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiryDate = new Date(Date.now() + 15 * 60 * 1000); // Berlaku 15 menit
      const formattedTime = expiryDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          email: trimmedEmail,
          passcode: randomOtp,
          time: formattedTime,
        },
        {
          publicKey: EMAILJS_PUBLIC_KEY,
        }
      );

      setForgotModal((prev) => ({
        ...prev,
        step: 2,
        generatedOtp: randomOtp,
        otpExpiresAt: expiryDate.getTime(),
        otpDigits: ["", "", "", "", "", ""],
        loading: false,
        error: "",
        info: `We've sent a 6 digit code to ${trimmedEmail}`,
      }));
    } catch (err) {
      console.error("Forgot Password OTP Error:", err);
      setForgotModal((prev) => ({
        ...prev,
        loading: false,
        error: "Gagal mengirim kode OTP. Periksa koneksi atau konfigurasi EmailJS.",
      }));
    }
  };

  // Input 6 kotak OTP
  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    setForgotModal((prev) => {
      const updated = [...prev.otpDigits];
      updated[index] = digit;
      return { ...prev, otpDigits: updated, error: "" };
    });

    if (digit && index < 5) {
      document.getElementById(`forgot-otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (
      event.key === "Backspace" &&
      !forgotModal.otpDigits[index] &&
      index > 0
    ) {
      document.getElementById(`forgot-otp-${index - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    event.preventDefault();

    const nextDigits = ["", "", "", "", "", ""];
    pasted.split("").forEach((char, i) => {
      nextDigits[i] = char;
    });

    setForgotModal((prev) => ({
      ...prev,
      otpDigits: nextDigits,
      error: "",
    }));
  };

  // Tahap 2: Verifikasi kode OTP 6 digit
  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const enteredOtp = forgotModal.otpDigits.join("");

    if (enteredOtp.length < 6) {
      setForgotModal((prev) => ({
        ...prev,
        error: "Masukkan 6 digit kode verifikasi secara lengkap.",
      }));
      return;
    }

    if (forgotModal.otpExpiresAt && Date.now() > forgotModal.otpExpiresAt) {
      setForgotModal((prev) => ({
        ...prev,
        error: "Kode verifikasi sudah kedaluwarsa. Klik Resend untuk kode baru.",
      }));
      return;
    }

    if (enteredOtp !== forgotModal.generatedOtp) {
      setForgotModal((prev) => ({
        ...prev,
        error: "Kode OTP tidak sesuai. Periksa kembali email Anda.",
      }));
      return;
    }

    setForgotModal((prev) => ({
      ...prev,
      step: 3,
      error: "",
      info: "",
    }));
  };

  // Tahap 3: Simpan Password Baru ke Database
  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (forgotModal.newPassword.length < 6) {
      setForgotModal((prev) => ({
        ...prev,
        error: "Password baru minimal 6 karakter.",
      }));
      return;
    }

    if (forgotModal.newPassword !== forgotModal.confirmPassword) {
      setForgotModal((prev) => ({
        ...prev,
        error: "Konfirmasi password tidak cocok.",
      }));
      return;
    }

    setForgotModal((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      const res = await fetch(`${API_URL}/auth/forgot_password.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset",
          email: forgotModal.email.trim(),
          newPassword: forgotModal.newPassword,
          confirmPassword: forgotModal.confirmPassword,
        }),
      });
      const result = await res.json();

      if (result.status) {
        setForgotModal((prev) => ({
          ...prev,
          step: 4,
          loading: false,
          error: "",
        }));
      } else {
        setForgotModal((prev) => ({
          ...prev,
          loading: false,
          error: result.message || "Gagal memperbarui password.",
        }));
      }
    } catch {
      setForgotModal((prev) => ({
        ...prev,
        loading: false,
        error: "Gagal terhubung ke server PHP.",
      }));
    }
  };

  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-workly-bg text-white md:grid md:grid-cols-[42%_58%]">
      {/* LEFT: BRANDING PANEL */}
      <section className="relative flex items-center justify-center overflow-hidden px-5 py-9 sm:px-8 sm:py-12 md:min-h-screen">
        <img
          src="/images/workly-glow.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 w-[360px] max-w-none -translate-y-1/2 select-none opacity-45 sm:w-[460px] md:left-45 md:right-auto md:top-30 md:w-150 md:translate-y-0 md:opacity-50"
        />

        <div className="relative z-10 mx-auto flex max-w-110 flex-col items-center text-center">
          <img
            src="/images/logos/logo-white.png"
            alt="Workly"
            className="mb-4 w-[135px] object-contain sm:mb-6 sm:w-[165px] md:mb-7 md:w-47.5"
          />

          <h2 className="text-lg font-bold sm:text-xl md:text-[22px]">
            Find Work. Find Talent.
          </h2>

          <p className="mt-2 max-w-[300px] text-xs leading-relaxed text-white/90 sm:mt-3 sm:max-w-none sm:text-sm md:text-base">
            Discover people, projects, and roles that can
            <br className="hidden sm:block" /> take your next step further.
          </p>
        </div>
      </section>

      {/* RIGHT: LOGIN FORM PANEL */}
      <section className="relative flex flex-1 items-center justify-center rounded-t-[32px] bg-[#F5F6FF] px-5 py-10 text-workly-primary sm:rounded-t-[44px] sm:px-10 sm:py-14 md:min-h-screen md:rounded-tr-none md:rounded-bl-[50px] md:px-10 md:py-12 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-7 text-center sm:mb-9 md:mb-10">
            <h1 className="text-2xl font-bold leading-tight sm:text-[32px] md:text-[34px] lg:text-[38px]">
              Welcome Back to Workly
            </h1>

            <p className="mt-2 text-sm sm:mt-3 sm:text-base md:text-lg lg:text-xl">
              Sign in to continue exploring opportunities.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 rounded-2xl border border-red-300 bg-red-100 px-4 py-3 text-center text-xs font-medium text-red-700 sm:mb-6 sm:text-sm">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 md:space-y-6">
            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-semibold sm:mb-2.5 sm:text-base"
              >
                Username
              </label>

              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                autoComplete="username"
                required
                className="h-12 w-full rounded-[16px] border-[1.5px] border-workly-primary bg-transparent px-5 text-sm text-workly-bg outline-none transition focus:bg-white focus:ring-2 focus:ring-workly-primary/15 sm:h-14 sm:rounded-[18px] sm:px-6 md:h-15 md:rounded-[20px] md:px-7 md:text-[15px]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold sm:mb-2.5 sm:text-base"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="h-12 w-full rounded-[16px] border-[1.5px] border-workly-primary bg-transparent px-5 pr-12 text-sm text-workly-bg outline-none transition focus:bg-white focus:ring-2 focus:ring-workly-primary/15 sm:h-14 sm:rounded-[18px] sm:px-6 sm:pr-14 md:h-15 md:rounded-[20px] md:px-7 md:pr-16 md:text-[15px]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-workly-primary transition hover:text-workly-highlight sm:right-5 md:right-6"
                >
                  {showPassword ? (
                    <EyeOff size={20} className="sm:h-[22px] sm:w-[22px]" />
                  ) : (
                    <Eye size={20} className="sm:h-[22px] sm:w-[22px]" />
                  )}
                </button>
              </div>

              <div className="mt-2 flex justify-end sm:mt-2.5">
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="cursor-pointer text-xs font-medium text-workly-primary underline-offset-4 transition hover:text-workly-highlight hover:underline sm:text-sm"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 h-12 w-full cursor-pointer rounded-[16px] bg-workly-primary text-sm font-semibold text-white transition duration-300 hover:bg-workly-highlight disabled:opacity-60 sm:mt-3 sm:h-14 sm:rounded-[18px] sm:text-base md:mt-4 md:h-15 md:rounded-[20px]"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm sm:mt-9 sm:text-base md:mt-10 md:text-lg">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-medium underline underline-offset-2 transition hover:text-workly-highlight"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </section>

      {/* MODAL FORGOT PASSWORD (EMAILJS OTP) */}
      {forgotModal.isOpen && (
        <div
          onClick={closeForgotModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-3 py-4 backdrop-blur-xs sm:px-4 sm:py-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#DADBE5] bg-white p-5 text-workly-bg shadow-2xl sm:rounded-3xl sm:p-7 md:p-8"
          >
            <button
              type="button"
              onClick={closeForgotModal}
              disabled={forgotModal.loading}
              aria-label="Close modal"
              className="absolute right-4 top-4 cursor-pointer rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-40 sm:right-5 sm:top-5"
            >
              <X size={20} />
            </button>

            {/* STEP 1: INPUT EMAIL */}
            {forgotModal.step === 1 && (
              <form onSubmit={handleSendOtp}>
                <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-[#2450FF] text-white sm:mb-4 sm:h-14 sm:w-14">
                  <Mail size={22} className="sm:h-[26px] sm:w-[26px]" />
                </div>

                <h2 className="text-center text-xl font-bold text-workly-primary sm:text-2xl">
                  Forgot Password
                </h2>
                <p className="mt-1.5 text-center text-xs text-gray-600 sm:text-sm">
                  We’ll send a 6-digit verification code to your registered email to confirm your account.
                </p>

                {forgotModal.error && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{forgotModal.error}</span>
                  </div>
                )}

                <div className="mt-5">
                  <label className="mb-1.5 block text-xs font-semibold text-workly-primary sm:text-sm">
                    Registered Email
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotModal.email}
                    onChange={(e) =>
                      setForgotModal((prev) => ({
                        ...prev,
                        email: e.target.value,
                        error: "",
                      }))
                    }
                    placeholder="e.g. nama@email.com"
                    className="h-11 w-full rounded-xl border-[1.5px] border-workly-primary px-3.5 text-xs text-workly-bg outline-none transition focus:bg-[#F5F6FF] sm:h-12 sm:rounded-2xl sm:px-4 sm:text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={forgotModal.loading}
                  className="mt-5 h-11 w-full cursor-pointer rounded-xl bg-workly-primary text-xs font-semibold text-white transition hover:bg-workly-highlight disabled:opacity-60 sm:mt-6 sm:h-12 sm:rounded-2xl sm:text-sm"
                >
                  {forgotModal.loading ? "Sending..." : "Send Verification Code"}
                </button>
              </form>
            )}

            {/* STEP 2: 6 KOTAK OTP */}
            {forgotModal.step === 2 && (
              <form onSubmit={handleVerifyOtp}>
                <button
                  type="button"
                  onClick={() =>
                    setForgotModal((prev) => ({
                      ...prev,
                      step: 1,
                      error: "",
                      info: "",
                    }))
                  }
                  className="mb-3 flex cursor-pointer items-center gap-1 text-xs font-medium text-gray-500 transition hover:text-workly-primary"
                >
                  <ArrowLeft size={14} />
                  Change Email
                </button>

                <div className="rounded-2xl border border-[#999EFF] bg-[#D9DBFF] p-4 sm:p-5">
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2450FF] text-white sm:h-10 sm:w-10">
                      <Mail size={16} className="sm:h-[18px] sm:w-[18px]" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-[#101018] sm:text-sm">
                        Verification code sent!
                      </h3>
                      <p className="mt-1 break-all text-[11px] text-[#222] sm:text-xs">
                        {forgotModal.info}
                      </p>
                    </div>
                  </div>

                  {/* 6 Kotak Input Digit OTP */}
                  <div
                    onPaste={handleOtpPaste}
                    className="mt-4 flex justify-center gap-1.5 sm:mt-5 sm:gap-2"
                  >
                    {forgotModal.otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        id={`forgot-otp-${index}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className="h-11 min-w-0 flex-1 rounded-lg border border-[#999EFF] bg-white text-center text-base font-bold text-[#101018] outline-none transition focus:border-[#2450FF] focus:ring-2 focus:ring-[#2450FF]/20 sm:h-14 sm:rounded-xl sm:text-lg"
                      />
                    ))}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between text-[11px] sm:mt-4">
                    <span className="text-[#333]">
                      Didn&apos;t receive the code?{" "}
                      <button
                        type="button"
                        disabled={forgotModal.loading}
                        onClick={handleSendOtp}
                        className="cursor-pointer font-semibold text-[#182C9C] underline disabled:opacity-50"
                      >
                        {forgotModal.loading ? "Sending..." : "Resend"}
                      </button>
                    </span>
                  </div>
                </div>

                {forgotModal.error && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{forgotModal.error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-5 h-11 w-full cursor-pointer rounded-xl bg-workly-primary text-xs font-semibold text-white transition hover:bg-workly-highlight sm:h-12 sm:rounded-2xl sm:text-sm"
                >
                  Verify Email
                </button>
              </form>
            )}

            {/* STEP 3: NEW PASSWORD */}
            {forgotModal.step === 3 && (
              <form onSubmit={handleResetPassword}>
                <h2 className="pr-6 text-xl font-bold text-workly-primary sm:text-2xl">
                  Create New Password
                </h2>
                <p className="mt-1 text-xs text-gray-600 sm:text-sm">
                  Email{" "}
                  <span className="break-all font-semibold text-workly-bg">
                    {forgotModal.email}
                  </span>{" "}
                  terverifikasi. Silakan masukkan password baru Anda.
                </p>

                {forgotModal.error && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{forgotModal.error}</span>
                  </div>
                )}

                <div className="mt-4 space-y-3.5 sm:mt-5 sm:space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-workly-primary sm:text-sm">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={forgotModal.showNewPass ? "text" : "password"}
                        required
                        value={forgotModal.newPassword}
                        onChange={(e) =>
                          setForgotModal((prev) => ({
                            ...prev,
                            newPassword: e.target.value,
                          }))
                        }
                        placeholder="Minimal 6 karakter"
                        className="h-11 w-full rounded-xl border-[1.5px] border-workly-primary px-3.5 pr-11 text-xs text-workly-bg outline-none transition focus:bg-[#F5F6FF] sm:h-12 sm:rounded-2xl sm:px-4 sm:pr-12 sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForgotModal((prev) => ({
                            ...prev,
                            showNewPass: !prev.showNewPass,
                          }))
                        }
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-workly-primary sm:right-4"
                      >
                        {forgotModal.showNewPass ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-workly-primary sm:text-sm">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={forgotModal.showConfirmPass ? "text" : "password"}
                        required
                        value={forgotModal.confirmPassword}
                        onChange={(e) =>
                          setForgotModal((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value,
                          }))
                        }
                        placeholder="Ulangi password baru"
                        className="h-11 w-full rounded-xl border-[1.5px] border-workly-primary px-3.5 pr-11 text-xs text-workly-bg outline-none transition focus:bg-[#F5F6FF] sm:h-12 sm:rounded-2xl sm:px-4 sm:pr-12 sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForgotModal((prev) => ({
                            ...prev,
                            showConfirmPass: !prev.showConfirmPass,
                          }))
                        }
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-workly-primary sm:right-4"
                      >
                        {forgotModal.showConfirmPass ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={forgotModal.loading}
                  className="mt-5 h-11 w-full cursor-pointer rounded-xl bg-workly-primary text-xs font-semibold text-white transition hover:bg-workly-highlight disabled:opacity-60 sm:mt-6 sm:h-12 sm:rounded-2xl sm:text-sm"
                >
                  {forgotModal.loading ? "Menyimpan..." : "Reset Password"}
                </button>
              </form>
            )}

            {/* STEP 4: SUCCESS */}
            {forgotModal.step === 4 && (
              <div className="py-2 text-center">
                <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-full bg-[#2FA66D]/15 text-[#2FA66D] sm:mb-4 sm:h-16 sm:w-16">
                  <CheckCircle2 size={30} className="sm:h-9 sm:w-9" />
                </div>

                <h3 className="text-lg font-bold text-workly-bg sm:text-xl">
                  Password Berhasil Diubah!
                </h3>
                <p className="mt-2 text-xs text-gray-600 sm:text-sm">
                  Password akun Anda telah diperbarui. Silakan masuk menggunakan password baru Anda.
                </p>

                <button
                  type="button"
                  onClick={closeForgotModal}
                  className="mt-5 h-11 w-full cursor-pointer rounded-xl bg-workly-primary text-xs font-semibold text-white transition hover:bg-workly-highlight sm:mt-6 sm:h-12 sm:rounded-2xl sm:text-sm"
                >
                  Kembali ke Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default Login;
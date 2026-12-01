import { useRef, useState } from "react";
import { Link } from "react-router-dom";

function VerifyEmail() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);

  const handleChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedValue = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    const newOtp = [...otp];

    pastedValue.split("").forEach((digit, index) => {
      newOtp[index] = digit;
    });

    setOtp(newOtp);

    const nextIndex = Math.min(pastedValue.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Verifikasi OTP akan dihubungkan ke backend nantinya.
  };

  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-[#010133] text-white md:grid md:grid-cols-[42%_58%]">
      {/* LEFT ON DESKTOP / TOP ON MOBILE: BRANDING PANEL */}
      <section className="relative flex items-center justify-center overflow-hidden px-5 py-9 sm:px-8 sm:py-12 md:min-h-screen">
        {/* BACKGROUND GLOW */}
        <img
          src="/images/workly-glow.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/2 w-[360px] max-w-none -translate-y-1/2 select-none opacity-45 sm:w-[460px] md:left-[-180px] md:top-[-120px] md:w-[600px] md:translate-y-0 md:opacity-50"
        />

        {/* BRAND CONTENT */}
        <div className="relative z-10 mx-auto flex max-w-[440px] flex-col items-center text-center">
          <img
            src="/images/logos/logo-white.png"
            alt="Workly"
            className="mb-4 w-[135px] object-contain sm:mb-6 sm:w-[165px] md:mb-7 md:w-[190px]"
          />

          <h2 className="text-lg font-bold sm:text-xl md:text-[22px]">
            Find Work. Find Talent.
          </h2>

          <p className="mt-2 max-w-[300px] text-xs leading-relaxed text-white/90 sm:mt-3 sm:max-w-none sm:text-sm md:text-[16px] md:leading-[2.1] lg:leading-[2.5]">
            Discover people, projects, and roles that can
            <br className="hidden sm:block" /> take your next step further.
          </p>
        </div>
      </section>

      {/* RIGHT ON DESKTOP / BOTTOM ON MOBILE: OTP FORM PANEL */}
      <section className="relative flex flex-1 items-center justify-center rounded-t-[32px] bg-[#F5F6FF] px-4 py-10 text-[#0010FF] sm:rounded-t-[44px] sm:px-8 sm:py-14 md:min-h-screen md:rounded-bl-[50px] md:rounded-tr-none md:px-10 lg:px-12 lg:py-16">
        <div className="w-full max-w-[448px]">
          {/* EMAIL ICON */}
          <div className="mb-5 flex justify-center sm:mb-7">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E3E5FF] text-[#0010FF] sm:h-[76px] sm:w-[76px]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8 sm:h-[38px] sm:w-[38px]"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
            </div>
          </div>

          {/* HEADING */}
          <div className="mb-7 text-center sm:mb-10">
            <h1 className="text-2xl font-bold leading-tight sm:text-[32px] lg:text-[38px]">
              Verify Your Email
            </h1>

            <p className="mt-2.5 text-xs leading-relaxed text-[#454568] sm:mt-4 sm:text-[15px] lg:text-[17px]">
              We've sent a verification code to your email address.
              Please enter the 6-digit code below to verify your account.
            </p>
          </div>

          {/* OTP FORM */}
          <form onSubmit={handleSubmit}>
            <label className="mb-4 block text-center text-sm font-semibold sm:mb-5 sm:text-[16px]">
              Enter Verification Code
            </label>

            {/* OTP INPUTS */}
            <div className="flex justify-center gap-1.5 sm:gap-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputRefs.current[index] = element;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={digit}
                  onChange={(event) =>
                    handleChange(index, event.target.value)
                  }
                  onKeyDown={(event) =>
                    handleKeyDown(index, event)
                  }
                  onPaste={index === 0 ? handlePaste : undefined}
                  aria-label={`OTP digit ${index + 1}`}
                  className="h-12 w-10 rounded-xl border-[1.5px] border-[#0010FF] bg-transparent text-center text-lg font-bold text-[#010133] outline-none transition focus:bg-white focus:ring-2 focus:ring-[#0010FF]/20 sm:h-[56px] sm:w-[50px] sm:rounded-[14px] sm:text-xl lg:h-[60px] lg:w-[55px] lg:rounded-[15px] lg:text-[22px]"
                />
              ))}
            </div>

            {/* VERIFY BUTTON */}
            <button
              type="submit"
              className="mt-7 h-12 w-full rounded-[16px] bg-[#0010FF] text-sm font-semibold text-white transition duration-300 hover:bg-[#4E59FF] sm:mt-8 sm:h-[54px] sm:rounded-[18px] sm:text-[15px] lg:mt-9 lg:h-[58px] lg:rounded-[20px] lg:text-[16px]"
            >
              Verify Account
            </button>
          </form>

          {/* RESEND CODE */}
          <div className="mt-7 text-center sm:mt-8 lg:mt-9">
            <p className="text-xs text-[#454568] sm:text-[15px]">
              Didn't receive the code?
            </p>

            <button
              type="button"
              disabled
              className="mt-1.5 cursor-not-allowed text-xs font-semibold text-[#0010FF] underline underline-offset-4 opacity-70 sm:mt-2 sm:text-[15px]"
            >
              Resend Code
            </button>
          </div>

          {/* BACK TO REGISTER */}
          <p className="mt-6 text-center text-xs text-[#454568] sm:mt-7 sm:text-[14px] lg:mt-8">
            Want to use a different email?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#0010FF] underline underline-offset-2 transition hover:text-[#4E59FF]"
            >
              Back to Register
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default VerifyEmail;
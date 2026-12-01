import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import emailjs from "@emailjs/browser";

import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const industries = [
  "Technology",
  "Design & Creative",
  "Marketing",
  "Finance",
  "Education",
  "Healthcare",
  "Manufacturing",
  "Other",
];

// Konfigurasi EmailJS
const EMAILJS_SERVICE_ID = "service_flbua9m";
const EMAILJS_TEMPLATE_ID = "template_kdrc64h";
const EMAILJS_PUBLIC_KEY = "RWTfB-HQQRQJujquY";

function CompanyStep() {
  const navigate = useNavigate();

  const [companyName, setCompanyName] = useState("");
  const [description, setDescription] = useState("");
  const [industry, setIndustry] = useState("Technology");
  const [website, setWebsite] = useState("");
  const [nib, setNib] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");

  const [logo, setLogo] = useState("");
  const [logoName, setLogoName] = useState("");

  // Status NIB: "idle" | "verified" | "failed"
  const [nibStatus, setNibStatus] = useState("idle");
  const [nibErrorMsg, setNibErrorMsg] = useState("");

  // State OTP Email asli
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpExpiresAt, setOtpExpiresAt] = useState(null);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [emailVerified, setEmailVerified] = useState(false);

  const [message, setMessage] = useState("");

  const nibVerified = nibStatus === "verified";

  // Restore saved form data
  useEffect(() => {
    const savedData = sessionStorage.getItem("worklyCompanyData");

    if (savedData) {
      try {
        const data = JSON.parse(savedData);

        setCompanyName(data.companyName || "");
        setDescription(data.description || "");
        setIndustry(data.industry || "Technology");
        setWebsite(data.website || "");
        setNib(data.nib || "");
        setBusinessEmail(data.businessEmail || "");
        setNibStatus(data.nibVerified ? "verified" : "idle");
        setEmailVerified(data.emailVerified || false);
        setLogo(data.logo || "");
        setLogoName(data.logoName || "");
      } catch {
        sessionStorage.removeItem("worklyCompanyData");
      }
    }
  }, []);

  // Save form data for the next steps
  useEffect(() => {
    const companyData = {
      companyName,
      description,
      industry,
      website,
      nib,
      businessEmail,
      nibVerified,
      emailVerified,
      logo,
      logoName,
    };

    sessionStorage.setItem(
      "worklyCompanyData",
      JSON.stringify(companyData)
    );
  }, [
    companyName,
    description,
    industry,
    website,
    nib,
    businessEmail,
    nibVerified,
    emailVerified,
    logo,
    logoName,
  ]);

  const handleLogoUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setMessage("Please upload a PNG or JPG image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Company logo must not exceed 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setLogo(reader.result);
      setLogoName(file.name);
      setMessage("");
    };

    reader.readAsDataURL(file);
  };

  const handleVerifyNib = () => {
    const trimmedNib = nib.trim();

    if (!trimmedNib) {
      setNibStatus("failed");
      setNibErrorMsg("Please enter your company's NIB before verifying.");
      return;
    }

    // Ketentuan: diawali '123' diikuti 8 digit angka lain (total 11 digit)
    if (!/^123\d{8}$/.test(trimmedNib)) {
      setNibStatus("failed");
      setNibErrorMsg(
        "Verification failed. NIB must start with 123 followed by 8 digits (11 digits total, e.g., 12345678901)."
      );
      return;
    }

    setNibStatus("verified");
    setNibErrorMsg("");
    setMessage("");
  };

  const handleSendCode = async () => {
    const trimmedEmail = businessEmail.trim();

    if (!trimmedEmail) {
      setMessage("Please enter your business email first.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setMessage("Please enter a valid business email.");
      return;
    }

    // Generate 6 digit OTP acak
    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryDate = new Date(Date.now() + 15 * 60 * 1000); // Berlaku 15 menit
    const formattedTime = expiryDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setIsSendingCode(true);
    setMessage("");

    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          email: trimmedEmail, // Sesuai variabel {{email}} di To Email
          passcode: randomOtp, // Sesuai variabel {{passcode}} di template
          time: formattedTime, // Sesuai variabel {{time}} di template
        },
        {
          publicKey: EMAILJS_PUBLIC_KEY,
        }
      );

      setGeneratedOtp(randomOtp);
      setOtpExpiresAt(expiryDate.getTime());
      setCodeSent(true);
      setEmailVerified(false);
      setOtp(["", "", "", "", "", ""]);
      setMessage(`Verification code has been sent to ${trimmedEmail}.`);
    } catch (error) {
      console.error("EmailJS Error:", error);
      setMessage(
        "Failed to send verification code. Please check your EmailJS configuration or try again."
      );
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    setOtp((previous) => {
      const updated = [...previous];
      updated[index] = digit;
      return updated;
    });

    if (digit) {
      const nextInput = document.getElementById(`company-otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`company-otp-${index - 1}`)?.focus();
    }
  };

  const handleVerifyEmail = () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length < 6) {
      setMessage("Please enter the complete 6-digit verification code.");
      return;
    }

    if (otpExpiresAt && Date.now() > otpExpiresAt) {
      setMessage("Verification code has expired. Please click Resend.");
      return;
    }

    if (enteredOtp !== generatedOtp) {
      setMessage("Invalid verification code. Please check your email and try again.");
      return;
    }

    setEmailVerified(true);
    setMessage("Business email verified successfully.");
  };

  const handleContinue = (event) => {
    event.preventDefault();

    if (!companyName.trim()) {
      setMessage("Please enter your company name.");
      return;
    }

    // NIB opsional, tapi jika diisi wajib terverifikasi
    if (nib.trim() && !nibVerified) {
      setNibStatus("failed");
      setNibErrorMsg(
        "Please verify your NIB first, or leave the field empty to continue."
      );
      setMessage("Please verify your NIB first, or leave the field empty.");
      return;
    }

    if (!businessEmail.trim() || !emailVerified) {
      setMessage("Please verify your business email before continuing.");
      return;
    }

    setMessage("");
    navigate("/post-job/create/details");
  };

  return (
    <main className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#010133]">
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute left-0 top-0 h-[500px] w-full bg-no-repeat"
        style={{
          backgroundImage: "url('/images/workly-glow.png')",
          backgroundPosition: "left -180px top -180px",
          backgroundSize: "700px auto",
        }}
      />

      {/* Navbar */}
      <div className="relative z-20">
        <Navbar isLoggedIn={true} />
      </div>

      {/* Main Form */}
      <section className="relative z-10 mt-[78px] flex flex-1 flex-col rounded-t-[26px] bg-[#F5F6FF] px-4 pb-8 pt-7 text-[#101018] sm:mt-[85px] sm:rounded-t-[32px] sm:px-8 sm:pb-10 sm:pt-8 md:px-12 lg:mt-[90px] lg:rounded-t-[36px] lg:px-[5.5%] lg:pt-9">
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
          {/* Heading */}
          <div>
            <h1 className="text-xl font-bold sm:text-2xl md:text-[28px]">
              Post a Job
            </h1>

            <p className="mt-1.5 text-xs text-[#75819A] sm:mt-2 sm:text-sm md:text-base">
              Find the right talent for your team. Fill in the details below
              to create a new job posting.
            </p>
          </div>

          {/* Step Progress (Diperkecil di mobile agar 1 baris penuh memanjang ke samping) */}
          <div className="mt-4 flex w-full flex-nowrap items-center justify-between gap-1.5 sm:mt-5 sm:w-auto sm:justify-start sm:gap-3">
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0010FF] text-xs font-semibold text-white sm:h-9 sm:w-9 sm:text-base md:h-10 md:w-10 md:text-xl">
                1
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-[#101018] sm:text-base md:text-lg">
                Company
              </span>
            </div>

            <span className="h-px min-w-[10px] flex-1 bg-[#9CA3AF] sm:w-8 sm:flex-none md:w-12" />

            <div className="flex shrink-0 items-center gap-1.5 text-[#858585] sm:gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#A1A1AA] text-xs sm:h-9 sm:w-9 sm:text-base md:h-10 md:w-10 md:text-xl">
                2
              </span>
              <span className="whitespace-nowrap text-[11px] sm:text-base md:text-lg">
                Job Details
              </span>
            </div>

            <span className="h-px min-w-[10px] flex-1 bg-[#9CA3AF] sm:w-8 sm:flex-none md:w-12" />

            <div className="flex shrink-0 items-center gap-1.5 text-[#858585] sm:gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#A1A1AA] text-xs sm:h-9 sm:w-9 sm:text-base md:h-10 md:w-10 md:text-xl">
                3
              </span>
              <span className="whitespace-nowrap text-[11px] sm:text-base md:text-lg">
                Review
              </span>
            </div>
          </div>

          {/* Form Columns */}
          <form
            onSubmit={handleContinue}
            className="mt-6 grid grid-cols-1 gap-7 sm:mt-7 sm:gap-8 lg:grid-cols-2 lg:gap-8"
          >
            {/* LEFT COLUMN */}
            <div>
              <h2 className="text-base font-bold md:text-lg">
                1. Company Information
              </h2>

              <p className="mt-1.5 text-xs leading-5 text-[#75819A] sm:mt-2">
                Tell us about your company. This information will be verified
                and used for your job posts.
              </p>

              {/* Company Name */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Company Name
                </label>

                <input
                  type="text"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder="e.g. PT. Creative Studio Indonesia"
                  className="h-[46px] w-full rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 text-xs outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:h-[52px] sm:rounded-[17px] sm:px-5 sm:text-sm"
                />
              </div>

              {/* Company Description */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Company Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="e.g. We are a digital agency focused on creating..."
                  rows={4}
                  className="w-full resize-none rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 py-3 text-xs outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:rounded-[17px] sm:px-5 sm:py-4 sm:text-sm"
                />
              </div>

              {/* Industry (Custom arrow dengan padding/margin kanan presisi sejajar padding kiri) */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Industry
                </label>

                <div className="relative">
                  <select
                    value={industry}
                    onChange={(event) => setIndustry(event.target.value)}
                    className="h-[46px] w-full cursor-pointer appearance-none rounded-[14px] border border-[#A1A1A1] bg-[#F5F6FF] pl-4 pr-11 text-xs text-[#555] outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:h-[52px] sm:rounded-[17px] sm:pl-5 sm:pr-12 sm:text-sm"
                  >
                    {industries.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#555] sm:right-5 sm:h-[18px] sm:w-[18px]"
                  />
                </div>
              </div>

              {/* Company Website */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Company Website
                </label>

                <input
                  type="url"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  placeholder="e.g. www.creativestudioidn.com"
                  className="h-[46px] w-full rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 text-xs outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:h-[52px] sm:rounded-[17px] sm:px-5 sm:text-sm"
                />
              </div>

              {/* Company Logo */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Company Logo
                </label>

                <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 py-5 transition hover:border-[#2865F5] hover:bg-[#EDEFFF] sm:min-h-[175px] sm:rounded-[17px] sm:py-6">
                  {logo ? (
                    <>
                      <img
                        src={logo}
                        alt="Company logo preview"
                        className="mb-2.5 h-16 w-16 rounded-xl object-contain sm:mb-3 sm:h-20 sm:w-20"
                      />
                      <span className="max-w-full truncate text-xs font-medium sm:text-sm">
                        {logoName}
                      </span>
                      <span className="mt-1 text-[11px] text-[#75819A] sm:text-xs">
                        Click to change logo
                      </span>
                    </>
                  ) : (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#929292"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-12 w-12 sm:h-[66px] sm:w-[66px]"
                      >
                        <path d="M20 16.5a4.5 4.5 0 0 0-1.5-8.74A6 6 0 0 0 7 6.5a4.5 4.5 0 0 0-1 8.89" />
                        <path d="M12 12v9" />
                        <path d="m7 16 5-5 5 5" />
                      </svg>

                      <span className="mt-2 text-xs text-[#333] sm:text-sm">
                        Upload company logo
                      </span>
                      <span className="mt-1 text-[10px] text-[#777]">
                        PNG, JPG (max 2MB)
                      </span>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div>
              {/* Verify NIB */}
              <div>
                <h2 className="text-base font-bold md:text-lg">
                  2. Verify NIB
                </h2>

                <p className="mt-1.5 text-xs leading-5 text-[#75819A] sm:mt-2">
                  Enter your company’s NIB (Nomor Induk Berusaha) to verify
                  your business information.
                </p>

                <label className="mb-1.5 mt-4 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  NIB (Nomor Induk Berusaha){" "}
                  <span className="text-[11px] font-normal text-[#75819A] sm:text-xs">
                    (Optional)
                  </span>
                </label>

                <div
                  className={`flex h-[46px] overflow-hidden rounded-[14px] border transition sm:h-[52px] sm:rounded-[17px] ${
                    nibStatus === "verified"
                      ? "border-[#16A34A] bg-[#F0FDF4]"
                      : nibStatus === "failed"
                      ? "border-[#DC2626] bg-[#FEF2F2]"
                      : "border-[#A1A1A1]"
                  }`}
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={11}
                    value={nib}
                    onChange={(event) => {
                      const numericValue = event.target.value.replace(/\D/g, "");
                      setNib(numericValue);
                      setNibStatus("idle");
                      setNibErrorMsg("");
                    }}
                    placeholder="e.g. 12345678901"
                    className="min-w-0 flex-1 bg-transparent px-4 text-xs outline-none sm:px-5 sm:text-sm"
                  />

                  <button
                    type="button"
                    onClick={handleVerifyNib}
                    className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-l-xl px-3.5 text-[11px] font-medium text-white transition sm:gap-1.5 sm:px-7 sm:text-xs ${
                      nibStatus === "verified"
                        ? "bg-[#16A34A] hover:bg-[#15803D]"
                        : nibStatus === "failed"
                        ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                        : "bg-[#2865F5] hover:bg-[#174FE0]"
                    }`}
                  >
                    {nibStatus === "verified" && (
                      <>
                        <span>✓</span>
                        <span>Verified</span>
                      </>
                    )}
                    {nibStatus === "failed" && (
                      <>
                        <span>✕</span>
                        <span>Failed</span>
                      </>
                    )}
                    {nibStatus === "idle" && <span>Verify NIB</span>}
                  </button>
                </div>

                {/* Dev Note */}
                <p className="mt-2 text-[11px] leading-4 text-[#75819A]">
                  *Note (Dev Mode): NIB is optional, but if filled it must be verified. Use{" "}
                  <span className="font-semibold text-[#2865F5]">123</span> followed by 8 digits (11 digits total, e.g.,{" "}
                  <span className="font-mono text-[#101018]">12345678901</span>).
                </p>

                {/* NIB Notice / Status Alert */}
                {nibStatus === "verified" && (
                  <div className="mt-4 flex items-start gap-3 rounded-[16px] border border-[#86EFAC] bg-[#DCFCE7] p-4 text-[#14532D] sm:mt-5 sm:gap-4 sm:rounded-[18px] sm:p-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-base font-bold text-white sm:h-11 sm:w-11 sm:text-lg">
                      ✓
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-semibold sm:text-sm">
                        NIB Verified
                      </h3>
                      <p className="mt-1 text-[11px] leading-5 sm:text-xs">
                        Your NIB (<span className="font-mono font-semibold">{nib}</span>) has been verified successfully.
                      </p>
                    </div>
                  </div>
                )}

                {nibStatus === "failed" && (
                  <div className="mt-4 flex items-start gap-3 rounded-[16px] border border-[#FCA5A5] bg-[#FEE2E2] p-4 text-[#7F1D1D] sm:mt-5 sm:gap-4 sm:rounded-[18px] sm:p-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-base font-bold text-white sm:h-11 sm:w-11 sm:text-lg">
                      ✕
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-semibold sm:text-sm">
                        NIB Verification Failed
                      </h3>
                      <p className="mt-1 text-[11px] leading-5 sm:text-xs">
                        {nibErrorMsg}
                      </p>
                    </div>
                  </div>
                )}

                {nibStatus === "idle" && (
                  <div className="mt-4 flex items-start gap-3 rounded-[16px] border border-[#999EFF] bg-[#D9DBFF] p-4 sm:mt-5 sm:gap-4 sm:rounded-[18px] sm:p-5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2450FF] text-lg font-bold text-white sm:h-11 sm:w-11 sm:text-xl">
                      !
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs font-semibold sm:text-sm">
                          Don’t have a NIB yet
                        </h3>

                        <a
                          href="https://oss.go.id/"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] underline"
                        >
                          Learn more ›
                        </a>
                      </div>

                      <p className="mt-1 max-w-[300px] text-[11px] leading-5 sm:text-xs">
                        You can still create a job post, but your company will not be verified.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Verify Business Email */}
              <div className="mt-6">
                <h2 className="text-base font-bold md:text-lg">
                  2. Verify Business Email
                </h2>

                <p className="mt-1.5 text-xs leading-5 text-[#75819A] sm:mt-2">
                  We’ll send a verification code to your company email to
                  confirm ownership.
                </p>

                <label className="mb-1.5 mt-4 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Business Email
                </label>

                <div className="flex flex-col gap-3 sm:h-[52px] sm:flex-row sm:gap-0 sm:overflow-hidden sm:rounded-[17px] sm:border sm:border-[#A1A1A1]">
                  <input
                    type="email"
                    value={businessEmail}
                    onChange={(event) => {
                      setBusinessEmail(event.target.value);
                      setEmailVerified(false);
                      setCodeSent(false);
                      setGeneratedOtp("");
                    }}
                    placeholder="e.g. hr@creativestudio.co.id"
                    className="h-[46px] w-full min-w-0 rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 text-xs outline-none transition focus:border-[#2865F5] sm:h-full sm:flex-1 sm:rounded-none sm:border-0 sm:px-5 sm:text-sm"
                  />

                  <button
                    type="button"
                    disabled={isSendingCode}
                    onClick={handleSendCode}
                    className="h-[46px] w-full shrink-0 cursor-pointer rounded-[14px] bg-[#2865F5] px-4 text-xs font-medium text-white transition hover:bg-[#174FE0] disabled:cursor-not-allowed disabled:opacity-60 sm:h-full sm:w-auto sm:rounded-none sm:rounded-l-xl sm:px-5"
                  >
                    {isSendingCode
                      ? "Sending..."
                      : codeSent
                      ? "Resend Code"
                      : "Send Verification Code"}
                  </button>
                </div>

                {/* OTP Verification */}
                {codeSent && (
                  <div className="mt-5 rounded-[16px] border border-[#999EFF] bg-[#D9DBFF] p-4 sm:mt-6 sm:rounded-[18px] sm:p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2450FF] text-white sm:h-10 sm:w-10">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="m3 7 9 6 9-6" />
                        </svg>
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-xs font-semibold sm:text-sm">
                          {emailVerified
                            ? "Email verified successfully!"
                            : "Verification code sent!"}
                        </h3>

                        <p className="mt-1 break-all text-[11px] sm:text-xs">
                          {emailVerified
                            ? `Your email ${businessEmail} has been verified.`
                            : `We've sent a 6 digit code to ${businessEmail}`}
                        </p>
                      </div>
                    </div>

                    {!emailVerified && (
                      <>
                        <div className="mt-4 flex justify-center gap-1.5 sm:mt-5 sm:gap-2">
                          {otp.map((digit, index) => (
                            <input
                              key={index}
                              id={`company-otp-${index}`}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={(event) =>
                                handleOtpChange(index, event.target.value)
                              }
                              onKeyDown={(event) =>
                                handleOtpKeyDown(index, event)
                              }
                              className="h-[46px] min-w-0 flex-1 rounded-lg border border-[#999EFF] bg-white text-center text-base font-semibold outline-none focus:border-[#2450FF] sm:h-[64px] sm:max-w-[58px] sm:text-lg"
                            />
                          ))}
                        </div>

                        <div className="mt-4 flex flex-col items-stretch justify-end gap-3 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center">
                          <span className="text-center text-[11px] sm:text-right sm:text-[10px]">
                            Don’t receive the code?{" "}
                            <button
                              type="button"
                              disabled={isSendingCode}
                              onClick={handleSendCode}
                              className="font-medium text-[#182C9C] underline disabled:opacity-50"
                            >
                              {isSendingCode ? "Sending..." : "Resend"}
                            </button>
                          </span>

                          <button
                            type="button"
                            onClick={handleVerifyEmail}
                            className="w-full cursor-pointer rounded-xl bg-[#2865F5] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#174FE0] sm:w-auto sm:py-3"
                          >
                            Verify Email
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </form>

          {/* Message */}
          {message && (
            <p className="mt-5 rounded-lg bg-[#E3E7FF] px-4 py-3 text-xs text-[#263A9A]">
              {message}
            </p>
          )}

          {/* Bottom Buttons (Terpisah tegas dari form & jarak antar tombol konsisten) */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E2E5F8] pt-6 sm:mt-9 sm:flex-row sm:justify-end sm:gap-4 sm:border-t-0 sm:pt-0">
            <Link
              to="/post-job"
              className="flex h-[46px] w-full items-center justify-center rounded-[14px] bg-[#A3A3A3] px-7 text-xs font-medium text-white transition hover:bg-[#888] sm:h-[52px] sm:w-auto sm:min-w-[125px] sm:rounded-xl"
            >
              Cancel
            </Link>

            <button
              type="button"
              onClick={handleContinue}
              className="flex h-[46px] w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#2865F5] px-6 text-xs font-semibold text-white transition hover:bg-[#174FE0] sm:h-[52px] sm:w-auto sm:min-w-[185px] sm:rounded-xl"
            >
              Continue to Job Details &gt;
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mx-auto mt-10 w-full max-w-[1440px] sm:mt-8">
          <PageFooter />
        </div>
      </section>
    </main>
  );
}

export default CompanyStep;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly-id.site.je";

function ReviewStep() {
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    try {
      const savedJob = sessionStorage.getItem("worklyJobDetails");
      const savedCompany = sessionStorage.getItem("worklyCompanyData");

      if (savedJob) setJob(JSON.parse(savedJob));
      if (savedCompany) setCompany(JSON.parse(savedCompany));
    } catch {
      setJob(null);
      setCompany(null);
    }
  }, []);

  const formatDeadline = (date) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const handlePublish = async () => {
    if (!job || publishing) return;

    const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");
    if (!currentUser?.ID_USER) {
      alert("Sesi login berakhir. Silakan login kembali.");
      navigate("/login");
      return;
    }

    setPublishing(true);

    try {
      const res = await fetch(`${API_URL}/jobs/create.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: currentUser.ID_USER,
          company: company || {},
          job,
        }),
      });

      const result = await res.json();

      if (result.status) {
        // Bersihkan draft form setelah berhasil masuk ke database
        sessionStorage.removeItem("worklyCompanyData");
        sessionStorage.removeItem("worklyJobDetails");
        sessionStorage.setItem(
          "worklyPublishedJob",
          JSON.stringify({ id_job: result.id_job, ...job, company })
        );

        navigate("/post-job/success");
      } else {
        alert(result.message || "Gagal mempublikasikan lowongan.");
      }
    } catch {
      alert("Gagal terhubung ke server PHP.");
    } finally {
      setPublishing(false);
    }
  };

  if (!job) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F6FF] px-4 text-center sm:px-6">
        <div>
          <h1 className="text-lg font-bold text-[#101018] sm:text-xl">
            Job details not found
          </h1>
          <p className="mt-2 text-xs text-[#75819A] sm:text-sm">
            Please complete the job details form first.
          </p>
          <button
            onClick={() => navigate("/post-job/create/details")}
            className="mt-5 cursor-pointer rounded-xl bg-[#2865F5] px-6 py-3 text-xs font-semibold text-white sm:text-sm"
          >
            Back to Job Details
          </button>
        </div>
      </main>
    );
  }

  const companyName =
    company?.companyName || company?.name || "Company Name";

  const companyLogo = company?.companyLogo || company?.logo || null;

  const jobType = job.jobType || "Not specified";
  const location = job.location || "Not specified";
  const salary = job.salary
    ? `${job.currency || "RP"} ${job.salary} ${job.salaryPeriod || "/Month"}`
    : "Negotiable";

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

      <div className="relative z-30">
        <Navbar isLoggedIn={true} />
      </div>

      <section className="relative z-10 mt-[78px] flex flex-1 flex-col rounded-t-[28px] bg-[#F5F6FF] px-4 pb-8 pt-7 text-[#101018] sm:mt-[88px] sm:rounded-t-[36px] sm:px-8 sm:pb-10 sm:pt-9 md:px-12 lg:mt-[90px] lg:px-[6%]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
          {/* Heading */}
          <div>
            <h1 className="text-2xl font-bold sm:text-[26px] md:text-[28px]">
              Post a Job
            </h1>
            <p className="mt-1.5 text-xs text-[#75819A] sm:mt-2 sm:text-sm md:text-base">
              Find the right talent for your team. Fill in the details below
              to create a new job posting.
            </p>
          </div>

          {/* Step Progress */}
          <div className="mt-5 flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 text-[#858585] sm:gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#A1A1AA] text-sm sm:h-10 sm:w-10 sm:text-xl">
                1
              </span>
              <span className="text-xs sm:text-base md:text-lg">Company</span>
            </div>

            <span className="h-px w-4 bg-[#9CA3AF] sm:w-8 md:w-12" />

            <div className="flex items-center gap-1.5 text-[#858585] sm:gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#A1A1AA] text-sm sm:h-10 sm:w-10 sm:text-xl">
                2
              </span>
              <span className="text-xs sm:text-base md:text-lg">Job Details</span>
            </div>

            <span className="h-px w-4 bg-[#9CA3AF] sm:w-8 md:w-12" />

            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0010FF] text-sm text-white sm:h-10 sm:w-10 sm:text-xl">
                3
              </span>
              <span className="text-xs font-semibold sm:text-base md:text-lg">
                Review
              </span>
            </div>
          </div>

          {/* Job Heading */}
          <div className="mt-8 flex items-start gap-3.5 px-1 sm:mt-10 sm:items-center sm:gap-5 sm:px-3 lg:mt-12">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white text-3xl shadow-xs sm:h-16 sm:w-16 sm:text-4xl">
              {companyLogo ? (
                <img
                  src={companyLogo}
                  alt="Company logo"
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                "🎨"
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="break-words text-lg font-bold leading-snug sm:text-xl md:text-2xl">
                {job.jobTitle}
              </h2>
              <p className="mt-1 text-xs font-medium text-[#222] sm:mt-2 sm:text-sm md:text-base">
                {companyName}
              </p>
              <p className="mt-1 text-[11px] text-[#444] sm:mt-2 sm:text-xs md:text-sm">
                {location} · {jobType} · {salary}
              </p>
            </div>
          </div>

          {/* Preview Cards */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-7 sm:gap-7 lg:grid-cols-[minmax(0,2fr)_minmax(300px,0.95fr)]">
            {/* About the Job */}
            <div className="rounded-2xl bg-white p-5 shadow-[0_12px_24px_rgba(0,0,0,0.12)] sm:p-7 md:p-8 lg:min-h-[455px]">
              <h3 className="text-base font-bold sm:text-lg">About the Job</h3>

              <p className="mt-2.5 whitespace-pre-line text-xs leading-6 text-[#666] sm:mt-3 sm:text-sm">
                {job.description || "No job description provided."}
              </p>

              <h3 className="mt-8 text-base font-bold sm:mt-12 sm:text-lg lg:mt-14">
                Responsibilities
              </h3>

              {job.responsibilities ? (
                <ul className="mt-3.5 space-y-2.5 sm:mt-4 sm:space-y-3">
                  {job.responsibilities
                    .split(/\n/)
                    .filter((item) => item.trim())
                    .map((item, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 text-xs leading-6 text-[#666] sm:gap-3 sm:text-sm"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E0E6F0] text-xs text-[#2865F5] sm:mt-1">
                          ✓
                        </span>
                        <span className="min-w-0 flex-1">
                          {item.replace(/^[-•]\s*/, "")}
                        </span>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="mt-3.5 text-xs text-[#888] sm:mt-4 sm:text-sm">
                  No responsibilities provided.
                </p>
              )}
            </div>

            {/* Job Summary */}
            <aside className="rounded-2xl bg-white p-5 shadow-[0_12px_24px_rgba(0,0,0,0.12)] sm:p-7">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-1">
                <button
                  type="button"
                  className="h-[46px] w-full rounded-xl bg-[#0010FF] text-xs font-semibold text-white shadow-[0_5px_10px_rgba(0,16,255,0.25)] sm:h-[50px] sm:text-sm"
                >
                  Apply Now
                </button>

                <button
                  type="button"
                  className="flex h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#25346F] text-xs text-[#444] sm:h-[50px] sm:text-sm"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z" />
                  </svg>
                  Save Job
                </button>
              </div>

              {/* Skills */}
              <div className="mt-7 sm:mt-9 lg:mt-11">
                <p className="text-[11px] font-bold tracking-wide text-[#8795C2]">
                  SKILLS
                </p>

                <div className="mt-2.5 flex flex-wrap gap-2 sm:mt-3">
                  {(job.skills || []).length > 0 ? (
                    job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-[#0010FF] px-3 py-1.5 text-[10px] text-white sm:py-2"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#888]">
                      No specific skills listed
                    </span>
                  )}
                </div>
              </div>

              {/* Experience & Deadline */}
              <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
                <div>
                  <p className="text-[11px] font-bold tracking-wide text-[#8795C2]">
                    EXPERIENCE LEVEL
                  </p>
                  <span className="mt-2.5 inline-flex rounded-full bg-[#0010FF] px-4 py-1.5 text-[10px] text-white sm:mt-3 sm:py-2">
                    {job.experience || "Not specified"}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-bold tracking-wide text-[#8795C2]">
                    APPLICATION DEADLINE
                  </p>
                  <span className="mt-2.5 inline-flex rounded-full bg-[#0010FF] px-4 py-1.5 text-[10px] text-white sm:mt-3 sm:py-2">
                    {formatDeadline(job.deadline)}
                  </span>
                </div>
              </div>
            </aside>
          </div>

          {/* Navigation Buttons */}
          <div className="mt-10 flex flex-col-reverse gap-3 sm:mt-14 sm:flex-row sm:justify-end sm:gap-4 lg:mt-16">
            <button
              type="button"
              onClick={() => navigate("/post-job/create/details")}
              disabled={publishing}
              className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#A3A3A3] px-7 text-xs font-medium text-white transition hover:bg-[#888] disabled:opacity-60 sm:h-[54px] sm:w-auto sm:min-w-[140px] sm:text-sm lg:h-[56px]"
            >
              Back
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="flex h-[48px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#2865F5] px-7 text-xs font-semibold text-white transition hover:bg-[#174FE0] disabled:opacity-60 sm:h-[54px] sm:w-auto sm:min-w-[195px] sm:text-sm lg:h-[56px]"
            >
              {publishing ? "Publishing..." : "Publish Job"}
            </button>
          </div>
        </div>

        <div className="mx-auto mt-8 w-full max-w-[1440px] text-white">
          <PageFooter />
        </div>
      </section>
    </main>
  );
}

export default ReviewStep;
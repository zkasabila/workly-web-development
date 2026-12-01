import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly-id.site.je";

function MyJobPosts() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");
  const navigate = useNavigate();
  const carouselRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");
  const filters = ["All", "Active", "Closed", "Draft"];

  useEffect(() => {
    if (!currentUser?.ID_USER) {
      navigate("/login");
      return;
    }

    const fetchMyJobs = async () => {
      try {
        const res = await fetch(
          `${API_URL}/jobs/my_jobs.php?id_user=${currentUser.ID_USER}`
        );
        const result = await res.json();

        if (result.status) {
          setJobs(result.jobs);
        }
      } catch (err) {
        console.error("Gagal memuat daftar lowongan:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyJobs();
  }, [currentUser?.ID_USER, navigate]);

  const filteredJobs =
    activeFilter === "All"
      ? jobs
      : jobs.filter((job) => job.status === activeFilter);

  // Khusus lowongan yang sudah memiliki pelamar (applicants > 0)
  const jobsWithApplicants = filteredJobs.filter(
    (job) => (Number(job.applicants) || 0) > 0
  );

  const totalApplicants = jobsWithApplicants.reduce(
    (sum, j) => sum + (Number(j.applicants) || 0),
    0
  );

  const maxApplicants = Math.max(
    ...jobsWithApplicants.map((j) => Number(j.applicants) || 0),
    1
  );

  const scrollCarousel = (direction) => {
    if (!carouselRef.current) return;
    const distance = direction === "left" ? -320 : 320;
    carouselRef.current.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <main className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#010133] text-white">
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-no-repeat"
        style={{
          backgroundImage:
            "url('/images/workly-glow.png'), url('/images/workly-glow.png')",
          backgroundPosition:
            "left -180px top -180px, right -180px bottom -180px",
          backgroundSize: "700px auto, 700px auto",
          backgroundRepeat: "no-repeat, no-repeat",
        }}
      />

      {/* Page Content */}
      <div className="relative z-10 flex flex-1 flex-col">
        <Navbar isLoggedIn={true} />

        <section className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-12 pt-[98px] sm:px-8 sm:pt-[115px] md:px-12 lg:px-[7%] lg:pt-[135px]">
          {/* Page Heading */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-[36px]">
                My Job Posts
              </h1>

              <p className="mt-1.5 text-xs text-white/90 sm:mt-3 sm:text-sm md:text-base">
                Manage your opportunities and connect with the right talent.
              </p>
            </div>

            <button
              onClick={() => navigate("/post-job/create/company")}
              className="flex h-[42px] w-full shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0010FF] px-6 text-xs font-semibold text-white transition hover:bg-[#2638FF] sm:w-auto sm:px-7"
            >
              + Post a Job
            </button>
          </div>

          {/* Filters */}
          <div className="mt-5 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`min-w-[76px] cursor-pointer rounded-full border px-4 py-1.5 text-xs transition duration-200 sm:min-w-[94px] sm:px-5 sm:py-2 ${
                  activeFilter === filter
                    ? "border-[#2465F5] bg-[#2465F5] font-semibold text-white shadow-[0_0_15px_rgba(36,101,245,0.25)]"
                    : "border-white/10 bg-[#0D123A]/80 text-white/80 hover:border-white/30 hover:bg-white/10"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* CAROUSEL CHART KOTAK (KHUSUS JOB DENGAN APPLICANTS > 0) */}
          {!loading && jobsWithApplicants.length > 0 && (
            <div className="mt-6 rounded-2xl border border-white/20 bg-white/[0.06] p-4 shadow-[inset_0_0_25px_rgba(255,255,255,0.02)] backdrop-blur-md sm:mt-8 sm:p-6">
              {/* Header & Carousel Controls */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#4247FF]/25 text-[#9BA1FF] sm:size-9">
                    <Users size={16} className="sm:h-[18px] sm:w-[18px]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white sm:text-base">
                      Applicants Chart ({jobsWithApplicants.length} Jobs)
                    </h2>
                    <p className="text-[11px] text-white/60 sm:text-xs">
                      Total {totalApplicants}{" "}
                      {totalApplicants === 1 ? "applicant" : "applicants"} masuk
                    </p>
                  </div>
                </div>

                {jobsWithApplicants.length > 1 && (
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => scrollCarousel("left")}
                      aria-label="Scroll left"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#0A0E36] text-white/80 transition hover:border-[#4247FF] hover:bg-[#1B2066] hover:text-white"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollCarousel("right")}
                      aria-label="Scroll right"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#0A0E36] text-white/80 transition hover:border-[#4247FF] hover:bg-[#1B2066] hover:text-white"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Horizontal Scrollable Box Cards */}
              <div
                ref={carouselRef}
                className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
              >
                {jobsWithApplicants.map((job) => {
                  const count = Number(job.applicants) || 0;
                  const fillPercent = Math.max(
                    Math.round((count / maxApplicants) * 100),
                    18
                  );

                  return (
                    <div
                      key={job.id}
                      onClick={() => navigate(`/post-job/${job.id}`)}
                      className="group flex w-[205px] shrink-0 snap-start cursor-pointer flex-col justify-between rounded-2xl border border-white/15 bg-[#0A0E36]/90 p-3.5 transition duration-200 hover:border-[#5E66FF] hover:bg-[#121854] sm:w-[235px] sm:p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-medium text-white ${
                              job.status === "Active"
                                ? "bg-[#32A66B]"
                                : job.status === "Closed"
                                  ? "bg-[#B83C43]"
                                  : "bg-[#777B8A]"
                            }`}
                          >
                            {job.status}
                          </span>

                          <span className="text-[11px] font-semibold text-[#9BA1FF]">
                            {fillPercent}%
                          </span>
                        </div>

                        <h3 className="mt-2.5 line-clamp-1 text-xs font-bold text-white group-hover:text-[#9BA1FF] sm:text-sm">
                          {job.title}
                        </h3>
                        <p className="mt-0.5 truncate text-[11px] text-white/55">
                          {job.company}
                        </p>
                      </div>

                      {/* Kotak Chart Batang Vertikal */}
                      <div className="mt-3.5 flex items-end justify-between gap-3 sm:mt-4">
                        <div>
                          <p className="text-xl font-extrabold leading-none text-white sm:text-2xl">
                            {count}
                          </p>
                          <p className="mt-1 text-[11px] text-white/60">
                            {count === 1 ? "Applicant" : "Applicants"}
                          </p>
                        </div>

                        <div className="flex h-12 w-10 items-end overflow-hidden rounded-lg border border-white/10 bg-[#050720] p-1 sm:h-14 sm:w-11">
                          <div
                            style={{ height: `${fillPercent}%` }}
                            className="w-full rounded-md bg-gradient-to-t from-[#0010FF] to-[#6A72FF] transition-all duration-500"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Job List */}
          <div className="mt-6 flex flex-col gap-4 sm:mt-8 sm:gap-6 lg:gap-7">
            {loading ? (
              <div className="rounded-2xl border border-white/20 bg-white/[0.05] px-4 py-12 text-center text-xs text-white/70 sm:py-14 sm:text-sm">
                Memuat daftar lowongan...
              </div>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <article
                  key={job.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/30 bg-white/[0.075] p-4 shadow-[inset_0_0_25px_rgba(255,255,255,0.025)] backdrop-blur-md transition duration-300 hover:border-white/50 sm:min-h-[132px] sm:flex-row sm:items-center sm:gap-5 sm:px-7 sm:py-6 lg:px-8"
                >
                  {/* Job Information */}
                  <div className="flex min-w-0 items-start gap-3.5 sm:items-center sm:gap-5 lg:gap-6">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/5 text-3xl sm:h-[68px] sm:w-[76px] sm:bg-transparent sm:text-[42px] lg:h-[70px] lg:w-[90px] lg:text-[48px]">
                      {job.logo ? (
                        <img
                          src={`${API_URL}/uploads/logos/${job.logo}`}
                          alt={job.company}
                          className="h-full w-full rounded-xl bg-white object-contain p-1.5 sm:h-15 sm:w-15 lg:h-16 lg:w-16"
                        />
                      ) : (
                        "💼"
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                        <h2 className="break-words text-base font-bold leading-snug sm:text-xl md:text-[24px]">
                          {job.title}
                        </h2>

                        <span className="rounded-lg bg-[#4247FF] px-3 py-1 text-[10px] font-medium text-white sm:px-4 sm:py-2">
                          {job.applicants} Applicants
                        </span>

                        <span
                          className={`rounded-lg px-3.5 py-1 text-[10px] font-medium text-white sm:px-5 sm:py-2 ${
                            job.status === "Active"
                              ? "bg-[#32A66B]"
                              : job.status === "Closed"
                                ? "bg-[#B83C43]"
                                : "bg-[#777B8A]"
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-white sm:mt-2 sm:text-sm">
                        {job.company}
                      </p>

                      <p className="mt-1.5 text-[11px] text-white/90 sm:mt-2 sm:text-xs">
                        {job.type} · {job.salary}
                      </p>
                    </div>
                  </div>

                  {/* View Details */}
                  <div className="flex justify-end border-t border-white/10 pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
                    <Link
                      to={`/post-job/${job.id}`}
                      className="text-xs font-medium text-white underline underline-offset-4 transition hover:text-[#7C83FF] sm:text-sm"
                    >
                      View Details ›
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-white/20 bg-white/[0.05] px-4 py-12 text-center sm:py-14">
                <p className="text-sm font-semibold text-white sm:text-base">
                  No {activeFilter.toLowerCase()} job posts yet.
                </p>
                <p className="mt-1.5 text-xs text-white/60 sm:mt-2 sm:text-sm">
                  Your job postings will appear here.
                </p>
              </div>
            )}
          </div>
        </section>

        <PageFooter />
      </div>
    </main>
  );
}

export default MyJobPosts;
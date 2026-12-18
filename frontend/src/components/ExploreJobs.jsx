import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Briefcase,
  Banknote,
  X,
} from "lucide-react";

import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

import uiuxImage from "../assets/images/jobs/ui-ux-designer.jpg";
import frontendImage from "../assets/images/jobs/frontend-developer.jpg";
import socialImage from "../assets/images/jobs/social-media-analyst.jpg";

const API_URL = "https://workly.web.id/api";
const FALLBACK_IMAGES = [uiuxImage, frontendImage, socialImage];
const ITEMS_PER_PAGE = 6;

const AVATAR_GRADIENTS = [
  "from-blue-600 to-indigo-700",
  "from-emerald-500 to-teal-700",
  "from-violet-600 to-purple-800",
  "from-amber-500 to-orange-700",
  "from-cyan-500 to-blue-700",
  "from-rose-500 to-pink-700",
];

const jobTypes = [
  "All",
  "Full-time",
  "Remote",
  "Hybrid",
  "On-Site",
  "Freelance",
  "Part-time",
  "Contract",
  "Internship",
];

function getCompanyInitials(name) {
  const words = String(name || "CO")
    .replace(/^PT\.?\s+/i, "")
    .trim()
    .split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[-_\s]+/g, "");
}

function matchesExperienceLevel(jobExp, filterExp) {
  if (!filterExp) return true;
  const exp = String(jobExp || "").toLowerCase();

  if (filterExp === "Entry-Level") {
    return (
      exp.includes("entry") ||
      exp.includes("fresh") ||
      exp.includes("less than 1") ||
      exp.includes("junior")
    );
  }
  if (filterExp === "Mid-Level") {
    return exp.includes("mid") || exp.includes("1-3");
  }
  if (filterExp === "Senior") {
    return (
      exp.includes("senior") ||
      exp.includes("3-5") ||
      exp.includes("more than 5")
    );
  }
  return exp === filterExp.toLowerCase();
}

function ExploreJobs() {
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [salaryLimit, setSalaryLimit] = useState(20000000);
  const [experience, setExperience] = useState("");
  const [sortBy, setSortBy] = useState("Most Relevant");

  // Toggle panel filter pada Mobile & Tablet
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [appliedFilters, setAppliedFilters] = useState({
    categories: [],
    salary: 20000000,
    experience: "",
  });

  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchExploreJobs = async () => {
      setLoading(true);
      try {
        const query = currentUser?.ID_USER
          ? `?id_user=${currentUser.ID_USER}`
          : "";
        const res = await fetch(`${API_URL}/jobs/explore.php${query}`);
        const result = await res.json();

        if (result.status && Array.isArray(result.jobs)) {
          setJobs(result.jobs);
        } else {
          setJobs([]);
        }
      } catch (err) {
        console.error("Gagal memuat lowongan:", err);
        setJobs([]);
      } finally {
        setLoading(false);
        setTimeout(() => {
          AOS.refresh();
        }, 100);
      }
    };

    fetchExploreJobs();
  }, [currentUser?.ID_USER]);

  // Daftar kategori dinamis
  const categories = useMemo(() => {
    const counts = {};
    jobs.forEach((job) => {
      const cat = job.category || "Other";
      counts[cat] = (counts[cat] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [jobs]);

  const activeFilterCount = useMemo(() => {
    let count = appliedFilters.categories.length;
    if (appliedFilters.salary < 20000000) count += 1;
    if (appliedFilters.experience) count += 1;
    return count;
  }, [appliedFilters]);

  // FILTER & SORT
  const filteredJobs = useMemo(() => {
    let result = jobs.filter((job) => {
      const keyword = searchTerm.toLowerCase();

      const matchesSearch =
        !keyword ||
        job.title.toLowerCase().includes(keyword) ||
        job.company.toLowerCase().includes(keyword) ||
        job.category.toLowerCase().includes(keyword) ||
        job.location.toLowerCase().includes(keyword) ||
        (job.skills || []).some((skill) =>
          skill.toLowerCase().includes(keyword)
        );

      const normalizedSelected = normalizeText(selectedType);
      const matchesType =
        selectedType === "All" ||
        normalizeText(job.type) === normalizedSelected ||
        normalizeText(job.employment) === normalizedSelected;

      const matchesCategory =
        appliedFilters.categories.length === 0 ||
        appliedFilters.categories.includes(job.category);

      const matchesSalary =
        appliedFilters.salary >= 20000000 ||
        job.salary === 0 ||
        job.salary <= appliedFilters.salary;

      const matchesExperience = matchesExperienceLevel(
        job.experience,
        appliedFilters.experience
      );

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesSalary &&
        matchesExperience
      );
    });

    if (sortBy === "Salary: Highest") {
      result = [...result].sort((a, b) => b.salary - a.salary);
    } else if (sortBy === "Salary: Lowest") {
      result = [...result].sort((a, b) => a.salary - b.salary);
    }

    return result;
  }, [jobs, searchTerm, selectedType, appliedFilters, sortBy]);

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filteredJobs.length / ITEMS_PER_PAGE)
  );
  const paginatedJobs = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredJobs.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredJobs, currentPage]);

  // Refresh AOS saat hasil filter atau halaman pagination berubah
  useEffect(() => {
    const timer = setTimeout(() => {
      AOS.refresh();
    }, 80);
    return () => clearTimeout(timer);
  }, [paginatedJobs]);

  // Rekomendasi lowongan
  const recommendedJobs = useMemo(() => {
    return [...jobs]
      .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
      .slice(0, 6);
  }, [jobs]);

  const handleSearch = (event) => {
    event.preventDefault();
    setSearchTerm(searchInput.trim());
    setCurrentPage(1);
  };

  const toggleCategory = (category) => {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category]
    );
  };

  const applyFilters = () => {
    setAppliedFilters({
      categories: selectedCategories,
      salary: salaryLimit,
      experience,
    });
    setCurrentPage(1);
    setShowMobileFilters(false);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearchTerm("");
    setSelectedType("All");
    setSelectedCategories([]);
    setSalaryLimit(20000000);
    setExperience("");

    setAppliedFilters({
      categories: [],
      salary: 20000000,
      experience: "",
    });
    setCurrentPage(1);
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#010133]">
      {/* HEADER AND SEARCH SECTION */}
      <section className="relative isolate overflow-hidden bg-[#010133] text-white">
        {/* Background Glow */}
        <div
          className="pointer-events-none absolute inset-0 -z-0 bg-no-repeat opacity-90"
          style={{
            backgroundImage:
              "url('/images/workly-glow.png'), url('/images/workly-glow.png')",
            backgroundPosition:
              "left -180px top -180px, right -180px bottom -100px",
            backgroundSize: "750px auto, 650px auto",
          }}
        />

        <div className="relative z-10">
          <Navbar isLoggedIn={Boolean(currentUser)} />

          {/* CONTENT */}
          <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-[96px] sm:px-8 sm:pt-[110px] md:px-12 lg:px-[7%] lg:pb-14 lg:pt-[120px]">
            <div data-aos="fade-up">
              <h1 className="text-2xl font-bold sm:text-3xl lg:text-[36px]">
                Find Your Next Job
              </h1>

              <p className="mt-1.5 text-xs text-white/60 sm:mt-2 sm:text-sm lg:text-base">
                Browse thousands of opportunities and connect directly with
                hiring teams.
              </p>
            </div>

            {/* SEARCH */}
            <form
              onSubmit={handleSearch}
              data-aos="fade-up"
              data-aos-delay="100"
              className="mt-5 flex h-[48px] items-center rounded-xl border border-white/10 bg-[#0B103C]/90 pl-3.5 pr-1.5 focus-within:border-[#2864F0] sm:mt-6 sm:h-[54px] sm:px-4"
            >
              <Search size={18} className="shrink-0 text-white/50 sm:h-[19px] sm:w-[19px]" />

              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search job titles, keywords, skills, or companies..."
                className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-xs text-white outline-none placeholder:text-white/40 sm:px-3 sm:text-sm"
              />

              <button
                type="submit"
                className="h-9 shrink-0 cursor-pointer rounded-lg bg-[#2864F0] px-4 text-xs font-semibold transition hover:bg-blue-500 sm:h-10 sm:px-6 sm:text-sm"
              >
                Search
              </button>
            </form>

            {/* JOB TYPE FILTERS */}
            <div
              data-aos="fade-up"
              data-aos-delay="180"
              className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            >
              {jobTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setSelectedType(type);
                    setCurrentPage(1);
                  }}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-4 py-1.5 text-xs transition sm:px-5 sm:py-2 ${
                    selectedType === type
                      ? "border-[#2864F0] bg-[#2864F0] font-semibold text-white shadow-[0_0_15px_rgba(40,100,240,0.35)]"
                      : "border-white/10 bg-[#10143D]/80 text-white/75 hover:border-[#2864F0]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* JOB LIST AND FILTER PANEL */}
            <div className="mt-6 grid grid-cols-1 items-start gap-6 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_320px]">
              {/* LEFT: JOB GRID */}
              <div>
                <div
                  data-aos="fade-up"
                  data-aos-delay="220"
                  className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3"
                >
                  <p className="text-xs text-white/80">
                    Showing{" "}
                    <span className="font-bold text-white">
                      {filteredJobs.length}
                    </span>{" "}
                    Jobs Available
                  </p>

                  {/* FILTER TOGGLE (Mobile & Tablet) + SORT */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/60">
                    <button
                      type="button"
                      onClick={() => setShowMobileFilters((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#171A50] px-3 py-2 text-xs font-medium text-white transition hover:border-[#2864F0] lg:hidden"
                    >
                      <SlidersHorizontal size={13} className="text-blue-400" />
                      <span>Filters</span>
                      {activeFilterCount > 0 && (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2864F0] px-1 text-[10px] font-bold text-white">
                          {activeFilterCount}
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <span className="hidden sm:inline">Sort by:</span>

                      <div className="relative">
                        <select
                          value={sortBy}
                          onChange={(event) => {
                            setSortBy(event.target.value);
                            setCurrentPage(1);
                          }}
                          className="cursor-pointer appearance-none rounded-lg border border-white/10 bg-[#10143D] py-2 pl-3 pr-7 text-xs text-white outline-none sm:pr-8"
                        >
                          <option>Most Relevant</option>
                          <option>Salary: Highest</option>
                          <option>Salary: Lowest</option>
                        </select>

                        <ChevronDown
                          size={13}
                          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* COLLAPSIBLE FILTER PANEL UNTUK MOBILE & TABLET */}
                {showMobileFilters && (
                  <div className="mb-5 rounded-2xl border border-white/15 bg-[#171A50]/95 p-4 shadow-xl backdrop-blur-md sm:p-5 lg:hidden">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                      <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                        <SlidersHorizontal
                          size={15}
                          className="text-blue-400"
                        />
                        Filters
                      </h2>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="cursor-pointer text-xs font-medium text-blue-400 hover:text-blue-300"
                        >
                          Reset all
                        </button>
                        <button
                          type="button"
                          aria-label="Close filters"
                          onClick={() => setShowMobileFilters(false)}
                          className="cursor-pointer rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-b border-white/10 py-4 sm:grid-cols-2">
                      {/* CATEGORY */}
                      <div>
                        <h3 className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
                          Category
                        </h3>

                        {categories.length > 0 ? (
                          <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
                            {categories.map((category) => (
                              <label
                                key={category.name}
                                className="flex cursor-pointer items-center justify-between gap-2 text-xs text-white/75 hover:text-white"
                              >
                                <span className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={selectedCategories.includes(
                                      category.name
                                    )}
                                    onChange={() =>
                                      toggleCategory(category.name)
                                    }
                                    className="h-3.5 w-3.5 accent-[#2864F0]"
                                  />
                                  {category.name}
                                </span>

                                <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/45">
                                  {category.count}
                                </span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-white/40">
                            Belum ada kategori tersedia.
                          </p>
                        )}
                      </div>

                      {/* EXPERIENCE */}
                      <div>
                        <h3 className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
                          Experience Level
                        </h3>

                        <div className="space-y-2.5">
                          {[
                            {
                              value: "Entry-Level",
                              label: "Entry-level / Fresh Graduate",
                            },
                            {
                              value: "Mid-Level",
                              label: "Mid-Level (1–3 yrs)",
                            },
                            {
                              value: "Senior",
                              label: "Senior / Specialist (3+ yrs)",
                            },
                          ].map((item) => (
                            <label
                              key={item.value}
                              className="flex cursor-pointer items-center gap-2 text-xs text-white/75 hover:text-white"
                            >
                              <input
                                type="radio"
                                name="experience-mobile"
                                value={item.value}
                                checked={experience === item.value}
                                onChange={(event) =>
                                  setExperience(event.target.value)
                                }
                                className="h-3.5 w-3.5 accent-[#2864F0]"
                              />
                              {item.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* SALARY */}
                    <div className="py-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                          Monthly Salary
                        </h3>

                        <span className="text-[10px] font-medium text-blue-400">
                          Rp2M – Rp{(salaryLimit / 1000000).toFixed(0)}M
                          {salaryLimit >= 20000000 ? "+" : ""}
                        </span>
                      </div>

                      <input
                        type="range"
                        min="2000000"
                        max="20000000"
                        step="1000000"
                        value={salaryLimit}
                        onChange={(event) =>
                          setSalaryLimit(Number(event.target.value))
                        }
                        className="mt-3 w-full cursor-pointer accent-[#2864F0]"
                      />

                      <div className="mt-1.5 flex justify-between text-[10px] text-white/35">
                        <span>Rp2.000.000</span>
                        <span>Rp20.000.000+</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={applyFilters}
                      className="w-full cursor-pointer rounded-lg bg-[#2864F0] py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
                    >
                      Apply Filters
                    </button>
                  </div>
                )}

                {/* 2-COLUMN JOB CARDS */}
                {loading ? (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-14 text-center text-xs text-white/70 sm:py-16 sm:text-sm">
                    Memuat daftar lowongan...
                  </div>
                ) : paginatedJobs.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {paginatedJobs.map((job, idx) => {
                      const gradient =
                        AVATAR_GRADIENTS[
                          (job.id + idx) % AVATAR_GRADIENTS.length
                        ];

                      return (
                        <article
                          key={job.id}
                          data-aos="fade-up"
                          data-aos-delay={(idx % 2) * 100}
                          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-gradient-to-br from-[#14184B]/90 to-[#0B0E35]/95 p-4 shadow-lg transition duration-300 hover:-translate-y-0.5 hover:border-[#3B66F5]/70 hover:shadow-[0_10px_30px_rgba(24,58,180,0.25)] sm:p-5"
                        >
                          {/* Top: Logo + Title + Employment Pill */}
                          <div>
                            <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                              <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
                                {job.logo ? (
                                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-white p-1.5 sm:h-12 sm:w-12">
                                    <img
                                      src={`${API_URL}/uploads/logos/${job.logo}`}
                                      alt={job.company}
                                      className="h-full w-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br sm:h-12 sm:w-12 ${gradient} text-xs font-bold tracking-wider text-white shadow-inner sm:text-sm`}
                                  >
                                    {getCompanyInitials(job.company)}
                                  </div>
                                )}

                                <div className="min-w-0">
                                  <h2 className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-blue-300 sm:text-base">
                                    {job.title}
                                  </h2>
                                  <p className="mt-0.5 line-clamp-1 text-xs font-medium text-white/75">
                                    {job.company}
                                  </p>
                                </div>
                              </div>

                              <span className="shrink-0 rounded-full border border-blue-400/25 bg-blue-500/15 px-2.5 py-1 text-[10px] font-semibold text-blue-300">
                                {job.employment}
                              </span>
                            </div>

                            {/* Meta Info: Location & Experience */}
                            <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-white/60 sm:mt-4 sm:gap-x-4 sm:text-xs">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin size={13} className="text-blue-400" />
                                {job.location}
                              </span>

                              <span className="inline-flex items-center gap-1.5">
                                <Briefcase
                                  size={13}
                                  className="text-indigo-400"
                                />
                                {job.experience}
                              </span>
                            </div>

                            {/* Skill Tags (Max 3) */}
                            {Array.isArray(job.skills) &&
                              job.skills.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-3.5">
                                  {job.skills.slice(0, 3).map((skill) => (
                                    <span
                                      key={skill}
                                      className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] text-white/80 sm:px-2.5 sm:py-1 sm:text-[11px]"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                  {job.skills.length > 3 && (
                                    <span className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[10px] text-white/45 sm:py-1 sm:text-[11px]">
                                      +{job.skills.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                          </div>

                          {/* Bottom: Salary + Posted + View Details */}
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 sm:mt-5 sm:pt-3.5">
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                                <Banknote size={14} className="shrink-0" />
                                <span className="truncate">
                                  {job.salaryLabel}
                                </span>
                              </p>
                              <span className="mt-0.5 block text-[10px] text-white/40">
                                {job.posted}
                              </span>
                            </div>

                            <Link
                              to={`/jobs/${job.id}`}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#2864F0]/20 px-3 py-1.5 text-xs font-semibold text-blue-300 transition hover:bg-[#2864F0] hover:text-white sm:px-3.5 sm:py-2"
                            >
                              View Details
                              <ChevronRight size={14} />
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  /* EMPTY STATE */
                  <div
                    data-aos="fade-up"
                    className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-12 text-center sm:py-14"
                  >
                    <Search size={28} className="mx-auto text-white/40 sm:h-[30px] sm:w-[30px]" />
                    <h3 className="mt-3 text-sm font-semibold text-white sm:text-base">
                      No jobs found
                    </h3>
                    <p className="mt-1 text-xs text-white/50 sm:text-sm">
                      Try another keyword or adjust your filters.
                    </p>
                  </div>
                )}

                {/* PAGINATION CONTROLS */}
                {!loading && totalPages > 1 && (
                  <div
                    data-aos="fade-up"
                    className="mt-7 flex flex-wrap items-center justify-center gap-1.5 sm:mt-8 sm:gap-2"
                  >
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#10143D] text-white transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`h-8 min-w-[32px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold transition sm:h-9 sm:min-w-[36px] sm:px-3 ${
                            currentPage === page
                              ? "border-[#2864F0] bg-[#2864F0] text-white"
                              : "border-white/15 bg-[#10143D] text-white/75 hover:border-blue-400"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}

                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#10143D] text-white transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* RIGHT: STATIC FILTER PANEL (Desktop) */}
              <aside
                data-aos="fade-left"
                data-aos-delay="220"
                className="hidden h-fit rounded-2xl border border-white/10 bg-[#171A50]/90 p-5 shadow-lg backdrop-blur-md lg:block"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                    <SlidersHorizontal size={16} className="text-blue-400" />
                    Filters
                  </h2>

                  <button
                    onClick={resetFilters}
                    className="cursor-pointer text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    Reset all
                  </button>
                </div>

                {/* CATEGORY */}
                <div className="border-b border-white/10 py-4">
                  <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-white/50">
                    Category
                  </h3>

                  {categories.length > 0 ? (
                    <div className="max-h-40 space-y-2.5 overflow-y-auto pr-1">
                      {categories.map((category) => (
                        <label
                          key={category.name}
                          className="flex cursor-pointer items-center justify-between gap-2 text-xs text-white/70 hover:text-white"
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(
                                category.name
                              )}
                              onChange={() => toggleCategory(category.name)}
                              className="h-3.5 w-3.5 accent-[#2864F0]"
                            />

                            {category.name}
                          </span>

                          <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/45">
                            {category.count}
                          </span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-white/40">
                      Belum ada kategori tersedia.
                    </p>
                  )}
                </div>

                {/* EXPERIENCE */}
                <div className="border-b border-white/10 py-4">
                  <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-white/50">
                    Experience Level
                  </h3>

                  <div className="space-y-2.5">
                    {[
                      {
                        value: "Entry-Level",
                        label: "Entry-level / Fresh Graduate",
                      },
                      {
                        value: "Mid-Level",
                        label: "Mid-Level (1–3 yrs)",
                      },
                      {
                        value: "Senior",
                        label: "Senior / Specialist (3+ yrs)",
                      },
                    ].map((item) => (
                      <label
                        key={item.value}
                        className="flex cursor-pointer items-center gap-2 text-xs text-white/70 hover:text-white"
                      >
                        <input
                          type="radio"
                          name="experience-desktop"
                          value={item.value}
                          checked={experience === item.value}
                          onChange={(event) =>
                            setExperience(event.target.value)
                          }
                          className="h-3.5 w-3.5 accent-[#2864F0]"
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </div>

                {/* SALARY */}
                <div className="py-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                      Monthly Salary
                    </h3>

                    <span className="text-[10px] font-medium text-blue-400">
                      Rp2M – Rp{(salaryLimit / 1000000).toFixed(0)}M
                      {salaryLimit >= 20000000 ? "+" : ""}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="2000000"
                    max="20000000"
                    step="1000000"
                    value={salaryLimit}
                    onChange={(event) =>
                      setSalaryLimit(Number(event.target.value))
                    }
                    className="mt-3 w-full cursor-pointer accent-[#2864F0]"
                  />

                  <div className="mt-1.5 flex justify-between text-[10px] text-white/35">
                    <span>Rp2.000.000</span>
                    <span>Rp20.000.000+</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={applyFilters}
                  className="w-full cursor-pointer rounded-lg bg-[#2864F0] py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  Apply Filters
                </button>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {/* RECOMMENDED FOR YOU SECTION */}
      {!loading && recommendedJobs.length > 0 && (
        <section className="rounded-t-[28px] bg-[#F5F6FF] px-4 py-10 text-[#10111A] sm:rounded-t-[38px] sm:px-8 sm:py-12 md:px-12 lg:rounded-t-[48px] lg:px-[7%]">
          <div className="mx-auto max-w-[1440px]">
            <div data-aos="fade-up" className="mb-6 sm:mb-8">
              <h2 className="text-xl font-bold text-[#010133] sm:text-2xl lg:text-[28px]">
                Recommended For You
              </h2>
              <p className="mt-1 text-xs text-[#66738F] sm:text-sm">
                Curated roles based on your profile and skills.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {recommendedJobs.map((job, idx) => {
                const coverImg = job.image
                  ? `${API_URL}/uploads/jobs/${job.image}`
                  : FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];

                return (
                  <article
                    key={`rec-${job.id}`}
                    data-aos="fade-up"
                    data-aos-delay={(idx % 3) * 100}
                    className="group overflow-hidden rounded-2xl border border-[#DCE0F2] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="relative h-40 overflow-hidden bg-[#E5E8FF]">
                      <img
                        src={coverImg}
                        alt={job.title}
                        onError={(e) => {
                          e.currentTarget.src =
                            FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <span className="absolute right-3 top-3 rounded-full bg-[#010133]/85 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                        {job.employment}
                      </span>
                    </div>

                    <div className="p-4 sm:p-5">
                      <h3 className="line-clamp-1 text-base font-bold text-[#10111A] group-hover:text-[#0010FF]">
                        {job.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#52617D]">
                        {job.company} · {job.location}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-[#ECEFF8] pt-3">
                        <span className="text-xs font-bold text-[#0010FF]">
                          {job.salaryLabel}
                        </span>

                        <Link
                          to={`/jobs/${job.id}`}
                          className="rounded-lg bg-[#0010FF] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2448E8]"
                        >
                          Apply
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <div className="bg-[#010133]">
        <PageFooter />
      </div>
    </main>
  );
}

export default ExploreJobs;
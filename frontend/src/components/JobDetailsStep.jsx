import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";

import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const jobTypes = [
  "Full Time",
  "Part Time",
  "Contract",
  "Freelance",
  "Internship",
];

const experienceLevels = [
  "Fresh Graduate",
  "Less than 1 Year",
  "1-3 Years",
  "3-5 Years",
  "More than 5 Years",
];

const currencies = ["RP", "USD", "SGD", "EUR"];
const salaryPeriods = ["/Month", "/Year", "/Week", "/Day", "/Hour"];

const suggestedLocations = [
  "Remote",
  "Jakarta, Indonesia",
  "Surabaya, Indonesia",
  "Bandung, Indonesia",
  "Yogyakarta, Indonesia",
  "Denpasar, Bali, Indonesia",
  "Medan, Indonesia",
  "Semarang, Indonesia",
  "Makassar, Indonesia",
  "Tangerang, Indonesia",
  "South Tangerang, Indonesia",
  "Bekasi, Indonesia",
  "Depok, Indonesia",
  "Bogor, Indonesia",
  "Malang, Indonesia",
  "Batam, Indonesia",
  "Palembang, Indonesia",
  "Balikpapan, Indonesia",
  "Singapore",
  "Kuala Lumpur, Malaysia",
];

function JobDetailsStep() {
  const navigate = useNavigate();
  const locationWrapperRef = useRef(null);

  const [jobTitle, setJobTitle] = useState("");
  const [jobType, setJobType] = useState("Full Time");
  const [location, setLocation] = useState("");
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const [currency, setCurrency] = useState("RP");
  const [salary, setSalary] = useState("");
  const [salaryPeriod, setSalaryPeriod] = useState("/Month");

  const [skills, setSkills] = useState([
    "Figma",
    "UI/UX",
    "Prototyping",
    "User Research",
  ]);
  const [skillInput, setSkillInput] = useState("");

  const [experience, setExperience] = useState("1-3 Years");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [responsibilities, setResponsibilities] = useState("");

  const [message, setMessage] = useState("");

  // Filter rekomendasi lokasi berdasarkan input user
  const filteredLocations = suggestedLocations.filter((item) =>
    item.toLowerCase().includes(location.trim().toLowerCase())
  );

  // Tutup dropdown saat klik di luar area input location
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        locationWrapperRef.current &&
        !locationWrapperRef.current.contains(event.target)
      ) {
        setShowLocationSuggestions(false);
        setActiveSuggestionIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Restore previously saved job details
  useEffect(() => {
    const savedData = sessionStorage.getItem("worklyJobDetails");

    if (!savedData) return;

    try {
      const data = JSON.parse(savedData);

      setJobTitle(data.jobTitle || "");
      setJobType(data.jobType || "Full Time");
      setLocation(data.location || "");
      setCurrency(data.currency || "RP");
      setSalary(data.salary || "");
      setSalaryPeriod(data.salaryPeriod || "/Month");
      setSkills(
        Array.isArray(data.skills)
          ? data.skills
          : ["Figma", "UI/UX", "Prototyping", "User Research"]
      );
      setExperience(data.experience || "1-3 Years");
      setDeadline(data.deadline || "");
      setDescription(data.description || "");
      setResponsibilities(data.responsibilities || "");
    } catch {
      sessionStorage.removeItem("worklyJobDetails");
    }
  }, []);

  // Save job details whenever the form changes
  useEffect(() => {
    const jobData = {
      jobTitle,
      jobType,
      location,
      currency,
      salary,
      salaryPeriod,
      skills,
      experience,
      deadline,
      description,
      responsibilities,
    };

    sessionStorage.setItem("worklyJobDetails", JSON.stringify(jobData));
  }, [
    jobTitle,
    jobType,
    location,
    currency,
    salary,
    salaryPeriod,
    skills,
    experience,
    deadline,
    description,
    responsibilities,
  ]);

  const handleSelectLocation = (selectedLocation) => {
    setLocation(selectedLocation);
    setShowLocationSuggestions(false);
    setActiveSuggestionIndex(-1);
  };

  const handleLocationKeyDown = (event) => {
    if (!showLocationSuggestions || filteredLocations.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev < filteredLocations.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : filteredLocations.length - 1
      );
    } else if (event.key === "Enter" && activeSuggestionIndex >= 0) {
      event.preventDefault();
      handleSelectLocation(filteredLocations[activeSuggestionIndex]);
    } else if (event.key === "Escape") {
      setShowLocationSuggestions(false);
      setActiveSuggestionIndex(-1);
    }
  };

  const addSkill = () => {
    const newSkill = skillInput.trim();

    if (!newSkill) return;

    const alreadyExists = skills.some(
      (skill) => skill.toLowerCase() === newSkill.toLowerCase()
    );

    if (!alreadyExists) {
      setSkills((previous) => [...previous, newSkill]);
    }

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setSkills((previous) =>
      previous.filter((skill) => skill !== skillToRemove)
    );
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addSkill();
    }

    if (
      event.key === "Backspace" &&
      !skillInput &&
      skills.length > 0
    ) {
      removeSkill(skills[skills.length - 1]);
    }
  };

  const handleNext = (event) => {
    event.preventDefault();

    if (!jobTitle.trim()) {
      setMessage("Please enter the job title.");
      return;
    }

    if (!location.trim()) {
      setMessage("Please enter the job location.");
      return;
    }

    if (!salary.trim()) {
      setMessage("Please enter the salary information.");
      return;
    }

    if (!deadline) {
      setMessage("Please select the application deadline.");
      return;
    }

    if (!description.trim()) {
      setMessage("Please enter the job description.");
      return;
    }

    if (skills.length === 0) {
      setMessage("Please add at least one required skill.");
      return;
    }

    setMessage("");
    navigate("/post-job/create/review");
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

      {/* Main Content */}
      <section className="relative z-10 mt-[78px] flex flex-1 flex-col rounded-t-[26px] bg-[#F5F6FF] px-4 pb-8 pt-7 text-[#101018] sm:mt-[85px] sm:rounded-t-[32px] sm:px-8 sm:pb-10 sm:pt-8 md:px-12 lg:mt-[90px] lg:rounded-t-[36px] lg:px-[5.5%] lg:pt-9">
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
          {/* Page Heading */}
          <div>
            <h1 className="text-xl font-bold sm:text-2xl md:text-[28px]">
              Post a Job
            </h1>

            <p className="mt-1.5 text-xs text-[#75819A] sm:mt-2 sm:text-sm md:text-base">
              Find the right talent for your team. Fill in the details below
              to create a new job posting.
            </p>
          </div>

          {/* Step Progress (1 baris penuh memanjang ke samping hingga 320px) */}
          <div className="mt-4 flex w-full flex-nowrap items-center justify-between gap-1.5 sm:mt-5 sm:w-auto sm:justify-start sm:gap-3">
            <div className="flex shrink-0 items-center gap-1.5 text-[#858585] sm:gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#A1A1AA] text-xs sm:h-9 sm:w-9 sm:text-base md:h-10 md:w-10 md:text-xl">
                1
              </span>
              <span className="whitespace-nowrap text-[11px] sm:text-base md:text-lg">
                Company
              </span>
            </div>

            <span className="h-px min-w-[10px] flex-1 bg-[#9CA3AF] sm:w-8 sm:flex-none md:w-12" />

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0010FF] text-xs font-semibold text-white sm:h-9 sm:w-9 sm:text-base md:h-10 md:w-10 md:text-xl">
                2
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-[#101018] sm:text-base md:text-lg">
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

          {/* Job Form */}
          <form
            onSubmit={handleNext}
            className="mt-6 grid grid-cols-1 gap-7 sm:mt-7 sm:gap-8 lg:grid-cols-2 lg:gap-8"
          >
            {/* LEFT COLUMN */}
            <div>
              <h2 className="text-base font-bold md:text-lg">
                1. Job Information
              </h2>

              <p className="mt-1.5 text-xs leading-5 text-[#75819A] sm:mt-2">
                Now, tell us about the job you want to fill.
              </p>

              {/* Job Title */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Job Title
                </label>

                <input
                  type="text"
                  value={jobTitle}
                  onChange={(event) => setJobTitle(event.target.value)}
                  placeholder="e.g. UI/UX Designer"
                  className="h-[46px] w-full rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 text-xs outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:h-[55px] sm:rounded-[17px] sm:px-5 sm:text-sm"
                />
              </div>

              {/* Job Type */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Job Type
                </label>

                <div className="relative">
                  <select
                    value={jobType}
                    onChange={(event) => setJobType(event.target.value)}
                    className="h-[46px] w-full cursor-pointer appearance-none rounded-[14px] border border-[#A1A1A1] bg-[#F5F6FF] pl-4 pr-11 text-xs text-[#555] outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:h-[55px] sm:rounded-[17px] sm:pl-5 sm:pr-12 sm:text-sm"
                  >
                    {jobTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#555] sm:right-5 sm:h-[18px] sm:w-[18px]"
                  />
                </div>
              </div>

              {/* Location with City Autocomplete */}
              <div ref={locationWrapperRef} className="relative mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Location
                </label>

                <div className="flex h-[46px] overflow-hidden rounded-[14px] border border-[#A1A1A1] transition focus-within:border-[#2865F5] focus-within:ring-2 focus-within:ring-[#2865F5]/10 sm:h-[55px] sm:rounded-[17px]">
                  <div className="flex w-[50px] shrink-0 items-center justify-center rounded-r-[14px] bg-[#2865F5] text-white sm:w-[68px] sm:rounded-r-[17px]">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5 sm:h-[23px] sm:w-[23px]"
                    >
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </div>

                  <input
                    type="text"
                    value={location}
                    onFocus={() => setShowLocationSuggestions(true)}
                    onChange={(event) => {
                      setLocation(event.target.value);
                      setShowLocationSuggestions(true);
                      setActiveSuggestionIndex(-1);
                    }}
                    onKeyDown={handleLocationKeyDown}
                    placeholder="e.g. Jakarta, Indonesia"
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent px-3.5 text-xs outline-none sm:px-4 sm:text-sm"
                  />
                </div>

                {/* Dropdown Rekomendasi Kota */}
                {showLocationSuggestions && filteredLocations.length > 0 && (
                  <ul className="absolute left-0 right-0 z-30 mt-2 max-h-52 overflow-y-auto rounded-[14px] border border-[#C7CEFF] bg-white py-1.5 shadow-lg sm:max-h-56 sm:rounded-[17px]">
                    {filteredLocations.map((city, index) => (
                      <li key={city}>
                        <button
                          type="button"
                          onMouseDown={() => handleSelectLocation(city)}
                          className={`flex w-full items-center gap-2 px-3.5 py-2 text-left text-xs transition sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-sm ${
                            index === activeSuggestionIndex
                              ? "bg-[#E6EAFF] font-medium text-[#2865F5]"
                              : "text-[#101018] hover:bg-[#F3F5FF]"
                          }`}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#2865F5"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="shrink-0"
                          >
                            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                            <circle cx="12" cy="10" r="2.5" />
                          </svg>
                          <span className="truncate">{city}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Salary */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Salary
                </label>

                <div className="flex h-[46px] overflow-hidden rounded-[14px] border border-[#A1A1A1] transition focus-within:border-[#2865F5] focus-within:ring-2 focus-within:ring-[#2865F5]/10 sm:h-[55px] sm:rounded-[17px]">
                  <div className="relative w-[68px] shrink-0 sm:w-[90px]">
                    <select
                      value={currency}
                      onChange={(event) => setCurrency(event.target.value)}
                      aria-label="Salary currency"
                      className="h-full w-full cursor-pointer appearance-none rounded-r-[14px] bg-[#2865F5] pl-3 pr-7 text-xs font-medium text-white outline-none sm:rounded-r-[17px] sm:pl-4 sm:pr-8 sm:text-sm"
                    >
                      {currencies.map((item) => (
                        <option
                          key={item}
                          value={item}
                          className="bg-white text-[#101018]"
                        >
                          {item}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-white sm:right-3"
                    />
                  </div>

                  <input
                    type="text"
                    value={salary}
                    onChange={(event) => setSalary(event.target.value)}
                    placeholder="e.g. 8.000.000 - 10.000.000"
                    className="min-w-0 flex-1 bg-transparent px-3 text-xs outline-none sm:px-4 sm:text-sm"
                  />

                  <div className="relative w-[86px] shrink-0 sm:w-[115px]">
                    <select
                      value={salaryPeriod}
                      onChange={(event) =>
                        setSalaryPeriod(event.target.value)
                      }
                      aria-label="Salary period"
                      className="h-full w-full cursor-pointer appearance-none rounded-l-[14px] bg-[#2865F5] pl-3 pr-7 text-xs font-medium text-white outline-none sm:rounded-l-[17px] sm:pl-4 sm:pr-8 sm:text-sm"
                    >
                      {salaryPeriods.map((period) => (
                        <option
                          key={period}
                          value={period}
                          className="bg-white text-[#101018]"
                        >
                          {period}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-white sm:right-3"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div>
              {/* Required Skills */}
              <div>
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Required Skills
                </label>

                <div className="min-h-[92px] rounded-[14px] border border-[#A1A1A1] px-4 py-3 transition focus-within:border-[#2865F5] focus-within:ring-2 focus-within:ring-[#2865F5]/10 sm:min-h-[102px] sm:rounded-[17px] sm:px-5">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(event) => setSkillInput(event.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    onBlur={addSkill}
                    placeholder="Add skills..."
                    className="w-full bg-transparent text-xs outline-none placeholder:text-[#858585] sm:text-sm"
                  />

                  <div className="mt-2.5 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0010FF] px-3 py-1 text-[10px] text-white sm:gap-2 sm:py-1.5"
                      >
                        {skill}

                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Remove ${skill}`}
                          className="cursor-pointer text-white/80 transition hover:text-white"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Experience and Application Deadline */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                    Experience Level
                  </label>

                  <div className="relative">
                    <select
                      value={experience}
                      onChange={(event) => setExperience(event.target.value)}
                      className="h-[46px] w-full cursor-pointer appearance-none rounded-[14px] border border-[#A1A1A1] bg-[#F5F6FF] pl-4 pr-11 text-xs text-[#555] outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:h-[55px] sm:rounded-[17px] sm:pr-12 sm:text-sm"
                    >
                      {experienceLevels.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#555] sm:h-[18px] sm:w-[18px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                    Application
                  </label>

                  <div className="relative">
                    <input
                      type="date"
                      value={deadline}
                      onChange={(event) => setDeadline(event.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      aria-label="Application deadline"
                      className="h-[46px] w-full rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 text-xs text-[#555] outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:h-[55px] sm:rounded-[17px] sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Job Description */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Job Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="e.g. We are looking for a creative and detail oriented..."
                  rows={3}
                  className="min-h-[100px] w-full resize-none rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 py-3 text-xs outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:min-h-[112px] sm:rounded-[17px] sm:px-5 sm:py-4 sm:text-sm"
                />
              </div>

              {/* Responsibilities */}
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium sm:mb-2 sm:text-sm md:text-base">
                  Responsibilities
                </label>

                <textarea
                  value={responsibilities}
                  onChange={(event) =>
                    setResponsibilities(event.target.value)
                  }
                  placeholder="e.g. Design mobile app and web interfaces with high fidelity..."
                  rows={3}
                  className="min-h-[100px] w-full resize-none rounded-[14px] border border-[#A1A1A1] bg-transparent px-4 py-3 text-xs outline-none transition focus:border-[#2865F5] focus:ring-2 focus:ring-[#2865F5]/10 sm:min-h-[112px] sm:rounded-[17px] sm:px-5 sm:py-4 sm:text-sm"
                />
              </div>
            </div>
          </form>

          {/* Validation Message */}
          {message && (
            <p className="mt-5 rounded-lg bg-[#E3E7FF] px-4 py-3 text-xs text-[#263A9A]">
              {message}
            </p>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E2E5F8] pt-6 sm:mt-9 sm:flex-row sm:justify-end sm:gap-4 sm:border-t-0 sm:pt-0">
            <button
              type="button"
              onClick={() => navigate("/post-job/create/company")}
              className="flex h-[46px] w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#A3A3A3] px-7 text-xs font-medium text-white transition hover:bg-[#888] sm:h-[55px] sm:w-auto sm:min-w-[125px] sm:rounded-xl"
            >
              Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="flex h-[46px] w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#2865F5] px-6 text-xs font-semibold text-white transition hover:bg-[#174FE0] sm:h-[55px] sm:w-auto sm:min-w-[190px] sm:rounded-xl"
            >
              Next to review &gt;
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

export default JobDetailsStep;
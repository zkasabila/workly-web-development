import { useState } from "react";

import uiUxImage from "../assets/images/jobs/ui-ux-designer.jpg";
import frontendImage from "../assets/images/jobs/frontend-developer.jpg";
import socialMediaImage from "../assets/images/jobs/social-media-analyst.jpg";

function Opportunities() {
  // Tidak ada kartu yang aktif saat halaman pertama kali dibuka
  const [activeJob, setActiveJob] = useState(null);

  const jobs = [
    {
      id: 1,
      title: "UI/UX Designer Creative Studio",
      type: "Remote · Freelance",
      salary: "Rp2–4M",
      tags: "#Creative #Figma #UserResearch",
      image: uiUxImage,
    },
    {
      id: 2,
      title: "Frontend Developer Tech Company",
      type: "Remote · Full-time",
      salary: "Rp5–8M",
      tags: "#Coding #React #WebDevelopment",
      image: frontendImage,
    },
    {
      id: 3,
      title: "Social Media Analyst Fashion Local Brand",
      type: "Hybrid · Part-time",
      salary: "Rp2–3M",
      tags: "#SocialMedia #Marketing #Content",
      image: socialMediaImage,
    },
  ];

  return (
    <section
      id="explore"
      className="bg-[#F5F5FF] px-4 py-12 text-[#010133] sm:px-8 sm:py-16 md:px-12 lg:px-[7%] lg:py-20"
    >
      <div className="mx-auto max-w-[1400px]">
        {/* SECTION HEADER */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-10 sm:gap-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#0010FF] sm:text-2xl md:text-3xl lg:text-[36px]">
              Opportunities You Might Like
            </h2>

            <p className="mt-1.5 text-xs text-[#0010FF] sm:mt-2 sm:text-base md:text-lg lg:text-[22px]">
              Discover new roles selected based on your skills and interests.
            </p>
          </div>

          <a
            href="/register"
            className="flex h-10 w-full shrink-0 items-center justify-center rounded-xl bg-[#0010FF] px-6 text-xs font-medium text-white transition duration-300 hover:bg-[#4E59FF] sm:h-11 sm:w-auto sm:px-8 sm:text-sm"
          >
            Explore All Job
          </a>
        </div>

        {/* JOB CARDS */}
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row">
          {jobs.map((job, index) => {
            const isActive = activeJob === index;

            return (
              <article
                key={job.id}
                onClick={() => setActiveJob(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActiveJob(index);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`Pilih ${job.title}`}
                className={`
                  group relative w-full min-w-0 cursor-pointer
                  overflow-hidden rounded-[20px] sm:rounded-[24px]
                  border border-[#D8D8E5] bg-[#F5F5FF]
                  shadow-[0_3px_8px_rgba(0,0,0,0.22)]
                  transition-all duration-500 ease-in-out
                  focus:outline-none focus:ring-2 focus:ring-[#4E59FF]
                  ${
                    isActive
                      ? "h-[330px] sm:h-[360px] lg:flex-[1.7]"
                      : "h-[310px] sm:h-[340px] lg:h-[360px] lg:flex-1"
                  }
                `}
              >
                {/* JOB IMAGE */}
                <img
                  src={job.image}
                  alt={job.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />

                {/* ACTIVE CARD */}
                {isActive && (
                  <>
                    {/* IMAGE OVERLAY */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />

                    {/* ACTIVE JOB INFORMATION */}
                    <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white sm:p-6 lg:p-8">
                      <p className="mb-2 text-xs font-medium text-white sm:mb-3 sm:text-sm lg:text-base">
                        {job.tags}
                      </p>

                      <h3 className="text-lg font-bold leading-tight sm:text-2xl lg:text-[30px]">
                        {job.title}
                      </h3>

                      <p className="mt-2 text-sm sm:mt-3 sm:text-lg lg:text-[22px]">
                        {job.type}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:mt-5 sm:gap-4">
                        <span className="rounded-lg bg-[#FF7700] px-4 py-1.5 text-xs font-semibold text-white sm:px-5 sm:py-2 sm:text-sm">
                          {job.salary}
                        </span>

                        <a
                          href="/register"
                          onClick={(event) => event.stopPropagation()}
                          className="flex h-10 w-[38%] min-w-[100px] items-center justify-center rounded-xl bg-[#0010FF] text-xs font-medium text-white transition hover:bg-[#4E59FF] sm:h-12 sm:min-w-[110px] sm:text-sm"
                        >
                          Apply
                        </a>
                      </div>
                    </div>
                  </>
                )}

                {/* INACTIVE CARD */}
                {!isActive && (
                  <>
                    {/* SALARY BADGE */}
                    <span className="absolute right-4 top-[44%] z-10 rounded-lg bg-[#FF7700] px-3 py-1.5 text-xs font-semibold text-white sm:top-[46%] sm:py-2 lg:top-[48%]">
                      {job.salary}
                    </span>

                    {/* JOB INFORMATION */}
                    <div className="absolute inset-x-0 bottom-0 z-10 min-h-[135px] bg-[#F5F5FF] p-4 sm:min-h-[145px] sm:p-5 lg:min-h-[150px]">
                      <h3 className="line-clamp-2 text-base font-bold leading-snug text-black sm:text-lg">
                        {job.title}
                      </h3>

                      <p className="mt-1.5 text-sm text-black sm:mt-2 sm:text-base">
                        {job.type}
                      </p>

                      <div className="mt-3.5 flex justify-end sm:mt-4">
                        <a
                          href="/register"
                          onClick={(event) => event.stopPropagation()}
                          className="flex h-9 w-[43%] min-w-[90px] items-center justify-center rounded-xl bg-[#0010FF] text-xs font-medium text-white transition hover:bg-[#4E59FF] sm:h-10 sm:text-sm"
                        >
                          Apply
                        </a>
                      </div>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Opportunities;
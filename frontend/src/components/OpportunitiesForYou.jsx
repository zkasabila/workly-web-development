import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";
import AOS from "aos";

import uiuxImage from "../assets/images/jobs/ui-ux-designer.jpg";
import frontendImage from "../assets/images/jobs/frontend-developer.jpg";
import socialMediaImage from "../assets/images/jobs/social-media-analyst.jpg";

const API_URL = "https://workly.web.id/api";
const FALLBACK_IMAGES = [uiuxImage, frontendImage, socialMediaImage];

function resolveCardImage(imagePath, index) {
  if (imagePath && typeof imagePath === "string") {
    const clean = imagePath.trim();
    if (clean.startsWith("http") || clean.startsWith("data:")) {
      return clean;
    }
    return `${API_URL}/uploads/jobs/${clean.replace(/^\/+/, "")}`;
  }
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

function OpportunitiesForYou() {
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");
  const userId =
    currentUser?.ID_USER || currentUser?.id_user || currentUser?.id || null;

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeJob, setActiveJob] = useState(null);

  useEffect(() => {
    const fetchOpportunities = async () => {
      setLoading(true);
      try {
        const query = userId ? `?id_user=${userId}` : "";
        const res = await fetch(`${API_URL}/jobs/opportunities.php${query}`);
        const result = await res.json();

        if (result.status && Array.isArray(result.opportunities)) {
          setOpportunities(result.opportunities);
        } else {
          setOpportunities([]);
        }
      } catch (err) {
        console.error("Gagal memuat Opportunities For You:", err);
        setOpportunities([]);
      } finally {
        setLoading(false);
        setTimeout(() => {
          AOS.refresh();
        }, 100);
      }
    };

    fetchOpportunities();
  }, [userId]);

  const hasFullThreeCards = opportunities.length >= 3;

  return (
    <section className="overflow-x-hidden bg-[#F5F6FF] px-4 py-10 text-[#010133] sm:px-8 sm:py-12 lg:px-[7%]">
      <div className="mx-auto max-w-[1500px]">
        {/* SECTION HEADER */}
        <div
          data-aos="fade-up"
          className="mb-7 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end lg:mb-12 lg:items-center"
        >
          <div>
            <h2 className="text-2xl font-bold text-[#0010FF] sm:text-3xl lg:text-[36px]">
              Opportunities For You
            </h2>

            <p className="mt-1 text-sm text-[#0010FF] sm:text-lg lg:text-[25px]">
              Jobs matched with your skills and interests.
            </p>
          </div>

          <Link
            to="/jobs"
            className="flex h-[42px] w-full shrink-0 items-center justify-center rounded-xl bg-[#0010FF] text-xs font-medium text-white transition hover:bg-[#121984] sm:h-[46px] sm:w-[150px] sm:text-sm lg:w-[165px]"
          >
            View All
          </Link>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="rounded-[24px] border border-[#D7D7E5] bg-white px-4 py-14 text-center text-xs text-[#66738F] shadow-sm sm:px-6 sm:py-16 sm:text-sm">
            Loading available opportunities...
          </div>
        ) : opportunities.length === 0 ? (
          <div
            data-aos="fade-up"
            className="flex flex-col items-center justify-center rounded-[24px] border border-[#D7D7E5] bg-white px-4 py-14 text-center shadow-sm sm:px-6 sm:py-16"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E9EDFF] text-[#0010FF] sm:h-14 sm:w-14">
              <BriefcaseBusiness className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#10111A] sm:text-xl">
              No opportunities available yet
            </h3>
            <p className="mt-1.5 max-w-md text-xs text-[#66738F] sm:text-sm">
              There are currently no job openings posted by other users.
            </p>
          </div>
        ) : (
          /* EXPANDING JOB CARDS (MAX 3 SLOTS) */
          <div className="flex flex-col items-stretch gap-5 sm:grid sm:grid-cols-2 sm:gap-6 lg:flex lg:flex-row lg:gap-8">
            {opportunities.slice(0, 3).map((job, index) => {
              const isActive = activeJob === job.id;
              const isOtherActive =
                activeJob !== null && activeJob !== job.id;
              const cardImage = resolveCardImage(job.image, index);

              return (
                <article
                  key={job.id}
                  data-aos="fade-up"
                  data-aos-delay={index * 120}
                  onMouseEnter={() => setActiveJob(job.id)}
                  onMouseLeave={() =>
                    setActiveJob((prev) => (prev === job.id ? null : prev))
                  }
                  style={
                    hasFullThreeCards
                      ? {
                          flexGrow: isActive ? 1.7 : isOtherActive ? 0.98 : 1,
                          flexBasis: 0,
                        }
                      : undefined
                  }
                  className={`group relative h-[410px] min-w-0 shrink-0 overflow-hidden rounded-[22px] border border-[#D7D7E5] bg-[#F5F6FF] shadow-[0_3px_8px_rgba(0,0,0,0.22)] transition-[flex-grow,width] duration-500 ease-in-out sm:h-[460px] sm:rounded-[24px] lg:h-[520px] ${
                    hasFullThreeCards
                      ? "lg:shrink"
                      : isActive
                        ? "w-full lg:w-[calc((100%-4rem)*0.45)]"
                        : "w-full lg:w-[calc((100%-4rem)/3)]"
                  }`}
                >
                  {/* NORMAL IMAGE */}
                  <div
                    className={`relative h-[58%] overflow-hidden transition-all duration-500 sm:h-[60%] lg:h-[62%] ${
                      isActive ? "lg:h-full" : ""
                    }`}
                  >
                    <img
                      src={cardImage}
                      alt={job.title}
                      onError={(e) => {
                        e.currentTarget.src =
                          FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
                      }}
                      className={`h-full w-full object-cover transition-all duration-500 ${
                        isActive ? "lg:scale-105" : ""
                      }`}
                    />

                    {/* NORMAL SALARY */}
                    <span
                      className={`absolute bottom-3 right-3 rounded-lg bg-[#FF7700] px-3 py-1.5 text-xs font-semibold text-white transition-opacity duration-300 sm:bottom-4 sm:right-4 sm:px-4 sm:py-2 sm:text-sm ${
                        isActive ? "lg:opacity-0" : "opacity-100"
                      }`}
                    >
                      {job.salary}
                    </span>
                  </div>

                  {/* NORMAL INFORMATION */}
                  <div
                    className={`flex h-[42%] flex-col justify-between px-4 py-3.5 transition-opacity duration-200 sm:h-[40%] sm:px-5 sm:py-4 lg:h-[38%] ${
                      isActive
                        ? "lg:pointer-events-none lg:absolute lg:opacity-0"
                        : "opacity-100"
                    }`}
                  >
                    <div>
                      <h3 className="line-clamp-2 text-base font-bold leading-snug text-black sm:text-lg">
                        {job.title}
                      </h3>

                      <p className="mt-1.5 text-sm text-black sm:mt-2 sm:text-base">
                        {job.type}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="flex h-[38px] w-[124px] items-center justify-center rounded-xl bg-[#0010FF] text-xs font-medium text-white transition hover:bg-[#121984] sm:h-[42px] sm:w-[140px] sm:text-sm"
                      >
                        Apply
                      </Link>
                    </div>
                  </div>

                  {/* DARK HOVER OVERLAY (DESKTOP) */}
                  <div
                    className={`pointer-events-none absolute inset-0 z-10 hidden flex-col justify-end bg-gradient-to-t from-black/90 via-black/35 to-transparent p-6 transition-opacity duration-300 lg:flex ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <div className="mb-auto mt-auto">
                      <p className="mb-3 text-base text-white">
                        {job.hashtags}
                      </p>

                      <h3 className="text-2xl font-bold leading-tight text-white lg:text-[34px]">
                        {job.title}
                      </h3>

                      <p className="mt-3 text-xl text-white lg:text-[26px]">
                        {job.type}
                      </p>
                    </div>

                    {/* HOVER SALARY */}
                    <span className="absolute bottom-6 left-6 rounded-lg bg-[#FF7700] px-5 py-2 text-sm font-semibold text-white">
                      {job.salary}
                    </span>
                  </div>

                  {/* HOVER APPLY (DESKTOP) */}
                  <Link
                    to={`/jobs/${job.id}`}
                    aria-label={`Apply for ${job.title}`}
                    tabIndex={isActive ? 0 : -1}
                    className={`absolute bottom-6 right-6 z-20 hidden h-[42px] w-[145px] items-center justify-center rounded-xl bg-[#0010FF] text-sm text-white transition-opacity duration-300 hover:bg-[#121984] lg:flex ${
                      isActive
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  >
                    Apply
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default OpportunitiesForYou;
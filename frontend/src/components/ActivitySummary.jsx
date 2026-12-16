import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "https://workly.web.id/api";

function ActivitySummary() {
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");
  const userId =
    currentUser?.ID_USER || currentUser?.id_user || currentUser?.id || null;

  const [summary, setSummary] = useState({
    applications: 0,
    savedJobs: 0,
    jobPosted: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/activity/summary.php?id_user=${userId}`
        );
        const result = await res.json();

        if (result.status && result.summary) {
          setSummary({
            applications: Number(result.summary.applications) || 0,
            savedJobs: Number(result.summary.savedJobs) || 0,
            jobPosted: Number(result.summary.jobPosted) || 0,
          });
        }
      } catch (err) {
        console.error("Gagal memuat ringkasan aktivitas:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [userId]);

  const activities = [
    {
      number: loading ? "-" : String(summary.applications),
      title: "Applications",
      description: "Keep track of your job applications.",
      background: "#EEEEFF",
    },
    {
      number: loading ? "-" : String(summary.savedJobs),
      title: "Saved Jobs",
      description: "Jobs you might want to apply for.",
      background: "#FFF9EC",
    },
    {
      number: loading ? "-" : String(summary.jobPosted),
      title: "Job Posted",
      description: "Your posted opportunity is active.",
      background: "#EDFFF1",
    },
  ];

  return (
    <section className="relative isolate overflow-hidden px-4 pb-14 pt-6 text-white sm:px-8 sm:pb-16 sm:pt-7 lg:px-12 lg:pb-20">
      {/* SUBTLE GLOW BEHIND ACTIVITY CARDS */}
      <img
        src="/images/workly-glow.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[60px] -z-10 w-[340px] max-w-none -translate-x-1/2 opacity-30 sm:top-[70px] sm:w-[440px] lg:top-[80px] lg:w-[520px]"
      />

      <div className="relative z-10 mx-auto max-w-[1000px]">
        {/* SECTION HEADING */}
        <div className="mb-7 flex flex-wrap items-center justify-center gap-1.5 sm:mb-8 sm:gap-2 lg:mb-9">
          <h2 className="text-center text-[18px] font-bold sm:text-[20px] lg:text-[22px]">
            Your Activity with
          </h2>

          <img
            src="/images/logos/logo-white.png"
            alt="Workly"
            className="w-[76px] object-contain sm:w-[86px] lg:w-[95px]"
          />
        </div>

        {/* ACTIVITY CARDS */}
        <div className="mx-auto grid max-w-[340px] grid-cols-1 gap-5 sm:max-w-[680px] sm:grid-cols-3 sm:gap-4 md:max-w-[820px] md:gap-5 lg:max-w-[900px] lg:gap-6">
          {activities.map((activity) => (
            <article
              key={activity.title}
              className="flex min-h-[165px] flex-col items-center justify-center rounded-[16px] px-4 py-4 text-center shadow-[0_0_16px_rgba(255,255,255,0.6)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_0_25px_rgba(255,255,255,0.8)] sm:min-h-[180px] sm:px-3.5 sm:py-5 md:min-h-[190px] md:px-5 lg:min-h-[200px] lg:shadow-[0_0_18px_rgba(255,255,255,0.65)]"
              style={{ backgroundColor: activity.background }}
            >
              <span className="text-[54px] font-bold leading-none text-[#0010FF] sm:text-[58px] md:text-[64px] lg:text-[70px]">
                {activity.number}
              </span>

              <h3 className="mt-1.5 text-[15px] font-bold text-[#0010FF] sm:text-[15px] md:text-[16px] lg:text-[17px]">
                {activity.title}
              </h3>

              <p className="mt-1 max-w-[190px] text-[11px] leading-relaxed text-[#0010FF] sm:max-w-[165px] md:max-w-[180px] md:text-[12px]">
                {activity.description}
              </p>
            </article>
          ))}
        </div>

        {/* SEE DETAIL BUTTON */}
        <div className="mt-8 flex justify-center sm:mt-9 lg:mt-10">
          <Link
            to="/activity"
            className="flex h-[36px] min-w-[125px] items-center justify-center rounded-lg border border-white px-5 text-[11px] font-medium text-white transition duration-300 hover:bg-white hover:text-[#010133] sm:px-6"
          >
            See detail ›
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ActivitySummary;
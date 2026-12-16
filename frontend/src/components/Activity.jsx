import { useEffect, useMemo, useState } from "react";
import { ChevronRight, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly.web.id/api";

const filters = ["All", "Application", "Saved Jobs", "Job Posted"];

const statusStyles = {
  Accepted: "bg-[#12A968] text-white",
  Pending: "bg-[#2865F5] text-white",
  Rejected: "bg-[#E34D59] text-white",
  Saved: "bg-[#777777] text-white",
  Posted: "bg-[#4145FF] text-white",
  Active: "bg-[#12A968] text-white",
  Closed: "bg-[#B83C43] text-white",
  Draft: "bg-[#777B8A] text-white",
};

const categoryBadges = {
  Application: {
    label: "📩 Application",
    style: "border border-[#4E59FF]/60 bg-[#4E59FF]/20 text-[#B8C0FF]",
  },
  "Saved Jobs": {
    label: "🔖 Saved Job",
    style: "border border-white/25 bg-white/10 text-white/90",
  },
  "Job Posted": {
    label: "📢 Job Posted",
    style: "border border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#93E1FF]",
  },
};

const categoryIcons = {
  Application: "📩",
  "Saved Jobs": "🔖",
  "Job Posted": "📢",
};

function ActivityCard({ activity, onViewDetails, onMessage }) {
  const actionBadge = categoryBadges[activity.category];

  return (
    <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#55568B]/70 bg-gradient-to-r from-[#171943]/95 to-[#111333]/95 p-4 shadow-[inset_0_1px_8px_rgba(255,255,255,0.035)] transition duration-300 hover:border-[#626CFF] hover:bg-[#1B2056] sm:p-6 md:min-h-[114px] md:flex-row md:items-center md:px-7 lg:px-8">
      {/* Left Section: Logo & Job Info */}
      <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-5 lg:gap-6">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl text-3xl sm:h-14 sm:w-14 sm:text-4xl lg:h-[64px] lg:w-[64px] lg:text-[43px]">
          {activity.logo ? (
            <img
              src={`${API_URL}/uploads/logos/${activity.logo}`}
              alt={activity.company}
              className="h-full w-full bg-white object-contain p-1.5"
            />
          ) : (
            categoryIcons[activity.category] || "💼"
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2 sm:mb-2 sm:gap-2.5">
            <h2 className="break-words text-base font-semibold text-white sm:text-lg lg:text-xl">
              {activity.title}
            </h2>

            {/* Badge Keterangan Aksi (Application / Saved Job / Job Posted) */}
            {actionBadge && (
              <span
                className={`whitespace-nowrap rounded-full px-3 py-0.5 text-[10px] font-semibold sm:px-3.5 sm:py-1 sm:text-[11px] ${actionBadge.style}`}
              >
                {actionBadge.label}
              </span>
            )}

            {/* Badge Status (Pending, Accepted, Rejected, Active, Closed, dll.) */}
            {activity.category !== "Saved Jobs" && (
              <span
                className={`whitespace-nowrap rounded-full px-3 py-0.5 text-[10px] font-medium sm:px-4 sm:py-1 sm:text-[11px] ${
                  statusStyles[activity.status] || "bg-[#4145FF] text-white"
                }`}
              >
                {activity.status}
              </span>
            )}
          </div>

          <p className="mb-1 text-xs text-white/90 sm:mb-2 sm:text-sm">
            {activity.company}
          </p>

          <p className="text-[11px] text-white/80 sm:text-xs lg:text-[13px]">
            {activity.type} · {activity.salary}
          </p>
        </div>
      </div>

      {/* Right Section: Action Buttons */}
      <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-white/10 pt-3 sm:gap-4 md:w-auto md:border-t-0 md:pt-0">
        {activity.category === "Application" && (
          <button
            type="button"
            onClick={onMessage}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#4E59FF] bg-[#1B2066] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#28308F] sm:px-4"
          >
            <MessageSquare size={14} />
            Message
          </button>
        )}

        <button
          type="button"
          onClick={onViewDetails}
          className="flex shrink-0 cursor-pointer items-center gap-1 text-xs text-white underline underline-offset-4 transition hover:text-[#8D9AFF] sm:text-sm"
        >
          View Details
          <ChevronRight size={15} />
        </button>
      </div>
    </article>
  );
}

function Activity() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    if (!currentUser?.ID_USER) {
      navigate("/login");
      return;
    }

    const fetchActivities = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await fetch(
          `${API_URL}/activity/read.php?id_user=${currentUser.ID_USER}`
        );
        const result = await res.json();

        if (result.status && Array.isArray(result.activities)) {
          setActivities(result.activities);
        } else {
          setActivities([]);
          setErrorMsg(result.message || "Gagal memuat aktivitas.");
        }
      } catch (err) {
        console.error("Gagal memuat aktivitas:", err);
        setActivities([]);
        setErrorMsg("Endpoint backend/activity/read.php tidak dapat diakses.");
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [currentUser?.ID_USER, navigate]);

  const filterCounts = useMemo(() => {
    return {
      All: activities.length,
      Application: activities.filter((a) => a.category === "Application").length,
      "Saved Jobs": activities.filter((a) => a.category === "Saved Jobs").length,
      "Job Posted": activities.filter((a) => a.category === "Job Posted").length,
    };
  }, [activities]);

  const filteredActivities = useMemo(() => {
    if (activeFilter === "All") return activities;

    return activities.filter(
      (activity) => activity.category === activeFilter
    );
  }, [activities, activeFilter]);

  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-x-hidden bg-[#010133] text-white">
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute inset-0 z-[-1] bg-no-repeat"
        style={{
          backgroundImage:
            "url('/images/workly-glow.png'), url('/images/workly-glow.png')",
          backgroundPosition:
            "left -180px top -180px, right -180px bottom -180px",
          backgroundSize: "700px auto, 700px auto",
          backgroundRepeat: "no-repeat, no-repeat",
        }}
      />

      {/* Navbar */}
      <div className="relative h-[85px] shrink-0 sm:h-[95px] lg:h-[105px]">
        <Navbar isLoggedIn={true} />
      </div>

      {/* Main Content */}
      <section className="relative mx-auto w-full max-w-[1440px] flex-1 px-4 pb-12 pt-5 sm:px-8 sm:pb-14 sm:pt-7 md:px-10 lg:px-[6.5%] lg:pb-16 lg:pt-8">
        {/* Page Heading */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            My Activity
          </h1>

          <p className="mt-2 text-xs text-white/90 sm:mt-3 sm:text-sm lg:text-base">
            Manage your opportunities and connect with the right talent.
          </p>
        </div>

        {/* Filter Tabs (Horizontal scroll di mobile agar rapi, wrap di tablet/desktop) */}
        <div className="-mx-4 mb-7 flex items-center gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mb-9 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:px-0 sm:pb-0 lg:mb-10">
          {filters.map((filter) => {
            const isActive = activeFilter === filter;

            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs transition-all duration-300 sm:px-5 sm:py-2 lg:px-6 ${
                  isActive
                    ? "border-[#326AFF] bg-[#2865F5] font-semibold text-white shadow-[0_0_15px_rgba(40,101,245,0.3)]"
                    : "border-[#303568] bg-[#101438]/90 text-white/75 hover:border-[#626DFF] hover:text-white"
                }`}
              >
                {filter} ({filterCounts[filter] ?? 0})
              </button>
            );
          })}
        </div>

        {/* Activity List */}
        <div className="flex flex-col gap-4 sm:gap-5 lg:gap-7">
          {loading ? (
            <div className="flex min-h-[180px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-center text-xs text-white/70 sm:min-h-[200px] sm:text-sm">
              Memuat riwayat aktivitas...
            </div>
          ) : errorMsg ? (
            <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-[#E34D59]/40 bg-[#E34D59]/10 px-4 text-center sm:min-h-[200px] sm:px-6">
              <p className="text-xs font-semibold text-[#FF8A93] sm:text-sm">
                {errorMsg}
              </p>
            </div>
          ) : filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                onViewDetails={() => navigate(activity.detailLink)}
                onMessage={() =>
                  navigate(`/messages/${String(activity.id).replace("app-", "")}`)
                }
              />
            ))
          ) : (
            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-center sm:min-h-[250px]">
              <span className="mb-3 text-3xl sm:mb-4 sm:text-4xl">📂</span>

              <h2 className="text-base font-semibold text-white sm:text-lg">
                No Activity Found
              </h2>

              <p className="mt-1.5 text-xs text-white/60 sm:mt-2 sm:text-sm">
                There are no activities in this category yet.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <div className="relative z-10 mt-auto">
        <PageFooter />
      </div>
    </main>
  );
}

export default Activity;
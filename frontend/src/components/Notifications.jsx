import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BriefcaseBusiness,
  Clock3,
  Monitor,
  ShieldCheck,
  Bookmark,
  ChevronRight,
  MessageCircle,
  CheckCheck,
} from "lucide-react";

import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly-id.site.je";

const filters = [
  { label: "All", value: "All" },
  { label: "Unread", value: "Unread" },
  { label: "Applications", value: "Applications" },
  { label: "New Jobs", value: "New Jobs" },
  { label: "Saved Jobs", value: "Saved Jobs" },
  { label: "System", value: "System" },
];

function NotificationIcon({ type }) {
  const iconClass = "h-5 w-5 sm:h-6 sm:w-6";

  if (type === "approved") {
    return <Monitor className={iconClass} />;
  }

  if (type === "message") {
    return <MessageCircle className={iconClass} />;
  }

  if (type === "closed") {
    return <Clock3 className={iconClass} />;
  }

  if (type === "security") {
    return <ShieldCheck className={iconClass} />;
  }

  if (type === "saved") {
    return <Bookmark className={iconClass} />;
  }

  if (type === "system") {
    return <Bell className={iconClass} />;
  }

  return <BriefcaseBusiness className={iconClass} />;
}

function NotificationItem({ notification, onRead, onAction }) {
  const isApplicant = notification.type === "applicant";
  const isMessage = notification.type === "message";

  return (
    <article
      className={`relative flex cursor-pointer flex-col gap-3.5 rounded-2xl p-4 shadow-[0_5px_18px_rgba(30,40,100,0.08)] transition duration-200 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-5 ${
        notification.unread ? "bg-[#E9ECFA]" : "bg-[#EAECF7]/75"
      }`}
      onClick={() => onRead(notification.id)}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
        {isApplicant || isMessage ? (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-sm sm:h-12 sm:w-12 sm:text-sm ${
              isApplicant
                ? "bg-gradient-to-br from-[#315FF0] to-[#8C5CF6]"
                : "bg-gradient-to-br from-[#0C777F] to-[#315FF0]"
            }`}
          >
            {notification.icon}
            <span className="sr-only">{notification.name}</span>
          </div>
        ) : (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:h-12 sm:w-12 ${
              notification.type === "closed"
                ? "bg-[#FFF0F2] text-[#F05270]"
                : notification.type === "security"
                  ? "bg-[#F0F3F8] text-[#52627A]"
                  : notification.type === "saved"
                    ? "bg-[#E7E9FF] text-[#4E59FF]"
                    : "bg-[#E5EEFF] text-[#0010FF]"
            }`}
          >
            <NotificationIcon type={notification.type} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs sm:gap-x-2 sm:text-sm">
            {notification.name && (
              <span className="font-semibold text-[#171827]">
                {notification.name}
              </span>
            )}

            <span className="font-medium text-[#34394F]">
              {notification.title}
            </span>

            {notification.job && (
              <span className="break-words font-semibold text-[#0010FF]">
                {notification.job}
              </span>
            )}

            {notification.company && (
              <span className="text-[11px] text-[#9AA6C0] sm:text-xs">
                - {notification.company}
              </span>
            )}
          </div>

          <p className="mt-1 text-xs leading-relaxed text-[#66738F] sm:text-sm">
            {notification.message}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] sm:gap-2 sm:text-xs">
            {notification.status && (
              <span
                className={`rounded-full px-2.5 py-0.5 font-medium sm:px-3 sm:py-1 ${
                  notification.status === "Active" ||
                  notification.status === "Accepted"
                    ? "bg-[#D2F7E8] text-[#07996D]"
                    : notification.status === "Closed" ||
                        notification.status === "Rejected"
                      ? "bg-[#FFE0E5] text-[#E84B66]"
                      : notification.status === "Pending" ||
                          notification.status === "New Job"
                        ? "bg-[#DCE3FF] text-[#3455E8]"
                        : "bg-[#EDF0F6] text-[#60708A]"
                }`}
              >
                {notification.status}
              </span>
            )}

            {notification.extra && (
              <span className="rounded-full bg-[#DCE3FF] px-2.5 py-0.5 font-medium text-[#2448E8] sm:px-3 sm:py-1">
                {notification.extra}
              </span>
            )}

            <span className="text-[#9AA6C0]">{notification.time}</span>

            {notification.unread && (
              <span className="h-2 w-2 rounded-full bg-[#0010FF]" />
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end border-t border-[#D6DDF2]/70 pt-2.5 sm:border-t-0 sm:pl-4 sm:pt-0">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onRead(notification.id);
            onAction(notification);
          }}
          className={`w-full cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition hover:-translate-y-0.5 sm:w-auto sm:px-5 sm:py-2.5 sm:text-sm ${
            notification.action === "View Summary" ||
            notification.action === "Check Details"
              ? "text-[#0010FF] hover:bg-white/70"
              : notification.action === "View Job Post"
                ? "border border-[#CAD2E7] text-[#3F4B66] hover:bg-white"
                : "bg-[#0010FF] text-white hover:bg-[#2448E8]"
          }`}
        >
          {notification.action}

          {notification.action === "View Summary" && (
            <ChevronRight className="ml-1 inline h-4 w-4" />
          )}
        </button>
      </div>
    </article>
  );
}

function Notifications() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");
  const userId = currentUser?.ID_USER || currentUser?.id_user || null;

  const storageKey = userId ? `workly_read_notifs_${userId}` : null;

  const [activeFilter, setActiveFilter] = useState("All");
  const [rawNotifications, setRawNotifications] = useState([]);
  const [readIds, setReadIds] = useState(() => {
    if (!storageKey) return [];
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  });
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }

    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/notifications/read.php?id_user=${userId}`
        );
        const result = await res.json();

        if (result.status && Array.isArray(result.notifications)) {
          setRawNotifications(result.notifications);
        } else {
          setRawNotifications([]);
        }
      } catch (err) {
        console.error("Gagal memuat notifikasi:", err);
        setRawNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [userId, navigate]);

  const notifications = useMemo(() => {
    return rawNotifications.map((item) => {
      const isUnread =
        item.forceUnread !== undefined
          ? item.forceUnread && !readIds.includes(item.id)
          : !readIds.includes(item.id);

      return {
        ...item,
        unread: isUnread,
      };
    });
  }, [rawNotifications, readIds]);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const counts = {
    All: notifications.length,
    Unread: unreadCount,
    Applications: notifications.filter(
      (item) => item.category === "Applications"
    ).length,
    "New Jobs": notifications.filter((item) => item.category === "New Jobs")
      .length,
    "Saved Jobs": notifications.filter(
      (item) => item.category === "Saved Jobs"
    ).length,
    System: notifications.filter((item) => item.category === "System").length,
  };

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "Unread") {
      return notifications.filter((item) => item.unread);
    }

    if (activeFilter === "All") {
      return notifications;
    }

    return notifications.filter((item) => item.category === activeFilter);
  }, [activeFilter, notifications]);

  const visibleNotifications = filteredNotifications.slice(0, visibleCount);

  function handleRead(id) {
    setReadIds((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      if (storageKey) {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      }
      return updated;
    });
  }

  function handleMarkAllRead() {
    const allIds = rawNotifications.map((item) => item.id);
    setReadIds(allIds);
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(allIds));
    }
  }

  function handleAction(notification) {
    if (notification.link) {
      navigate(notification.link);
      return;
    }
    navigate("/activity");
  }

  function changeFilter(value) {
    setActiveFilter(value);
    setVisibleCount(6);
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#010133]">
      {/* NAVBAR AREA */}
      <div className="relative h-[88px] overflow-visible bg-[#010133] sm:h-[105px] lg:h-[120px]">
        {/* Background Glow */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden bg-no-repeat"
          style={{
            backgroundImage: "url('/images/workly-glow.png')",
            backgroundPosition: "left -180px top -180px",
            backgroundSize: "700px auto",
          }}
        />

        <Navbar isLoggedIn={true} />
      </div>

      {/* NOTIFICATION CONTENT */}
      <section className="mx-auto min-h-[calc(100vh-88px)] w-full max-w-[1600px] rounded-t-[24px] bg-[#F5F6FF] px-4 pb-12 pt-7 sm:min-h-[calc(100vh-105px)] sm:rounded-t-[30px] sm:px-8 sm:pb-14 sm:pt-10 md:px-10 lg:min-h-[calc(100vh-120px)] lg:px-[6.4%] lg:pt-12">
        <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end sm:gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#10111A] sm:text-3xl md:text-[32px]">
              Notifications
            </h1>

            <p className="mt-1.5 text-xs text-[#71809D] sm:mt-2 sm:text-sm md:text-base">
              Stay updated on your job applications, candidate submissions, and new job posts.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full border border-[#D4DCF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0010FF] shadow-sm transition hover:bg-[#E9EDFF] sm:self-auto sm:px-4"
            >
              <CheckCheck size={15} />
              Mark all as read
            </button>
          )}
        </div>

        {/* FILTER TABS */}
        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:mt-6 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => changeFilter(filter.value)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition sm:gap-2 sm:px-5 sm:py-2 sm:text-sm ${
                activeFilter === filter.value
                  ? "bg-[#0010FF] text-white"
                  : "border border-[#E0E5F1] bg-white text-[#52617D] hover:bg-[#E9EDFF]"
              }`}
            >
              {filter.label}

              {filter.value === "All" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] sm:text-xs ${
                    activeFilter === "All"
                      ? "bg-white/20 text-white"
                      : "bg-[#E9EDFF] text-[#0010FF]"
                  }`}
                >
                  {counts.All}
                </span>
              )}

              {filter.value === "Unread" && (
                <span
                  className={`text-[11px] sm:text-xs ${
                    activeFilter === "Unread"
                      ? "text-white/80"
                      : "text-[#0010FF]"
                  }`}
                >
                  ({counts.Unread})
                </span>
              )}

              {filter.value !== "All" && filter.value !== "Unread" && (
                <span className="text-[11px] opacity-70 sm:text-xs">
                  ({counts[filter.value] ?? 0})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* NOTIFICATION LIST */}
        <div className="mt-5 space-y-3 sm:mt-7 sm:space-y-3.5">
          {loading ? (
            <div className="rounded-2xl bg-white px-4 py-12 text-center text-xs text-[#71809D] shadow-sm sm:px-6 sm:py-16 sm:text-sm">
              Memuat notifikasi dari database...
            </div>
          ) : visibleNotifications.length > 0 ? (
            visibleNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onRead={handleRead}
                onAction={handleAction}
              />
            ))
          ) : (
            <div className="rounded-2xl bg-white px-4 py-12 text-center shadow-sm sm:px-6 sm:py-16">
              <Bell className="mx-auto h-9 w-9 text-[#AAB4CC] sm:h-10 sm:w-10" />

              <h2 className="mt-4 text-base font-semibold text-[#252A3A] sm:text-lg">
                No notifications found
              </h2>

              <p className="mt-1.5 text-xs text-[#8390AA] sm:mt-2 sm:text-sm">
                There are no notifications in this category right now.
              </p>
            </div>
          )}
        </div>

        {/* LOAD EARLIER NOTIFICATIONS */}
        <div className="mt-9 flex flex-col items-center sm:mt-12">
          <p className="text-xs text-[#71809D] sm:text-sm">
            Showing{" "}
            <span className="font-semibold text-[#39445D]">
              {visibleNotifications.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#39445D]">
              {filteredNotifications.length}
            </span>{" "}
            notifications
          </p>

          {visibleCount < filteredNotifications.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((current) => current + 6)}
              className="mt-3 w-full max-w-[260px] cursor-pointer rounded-full border border-[#E0E5F1] bg-white px-6 py-2.5 text-xs font-medium text-[#52617D] shadow-sm transition hover:bg-[#E9EDFF] sm:w-auto sm:max-w-none sm:text-sm"
            >
              Load Earlier Notifications
            </button>
          )}
        </div>
      </section>

      <PageFooter />
    </main>
  );
}

export default Notifications;
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  BadgeCheck,
  Bookmark,
  Check,
  CheckCircle2,
  MoreVertical,
  X,
} from "lucide-react";
import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly-id.site.je";

function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // State untuk Pop-up Notifikasi (Apply, Save, Unsave, Unapply)
  const [popup, setPopup] = useState({
    isOpen: false,
    type: "apply", // 'apply' | 'save' | 'unsave' | 'unapply'
    title: "",
    message: "",
  });

  // State untuk Pop-up Konfirmasi Unapply
  const [showUnapplyConfirm, setShowUnapplyConfirm] = useState(false);

  useEffect(() => {
    const fetchJobDetail = async () => {
      setLoading(true);
      try {
        const userQuery = currentUser?.ID_USER ? `&id_user=${currentUser.ID_USER}` : "";
        const res = await fetch(`${API_URL}/jobs/detail.php?id_job=${id}${userQuery}`);
        const result = await res.json();

        if (result.status && result.job) {
          setJob(result.job);
          setIsSaved(result.job.isSaved);
          setHasApplied(result.job.hasApplied);
        } else {
          setJob(null);
        }
      } catch (err) {
        console.error("Gagal memuat detail lowongan:", err);
        setJob(null);
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetail();
  }, [id, currentUser?.ID_USER]);

  const formatDeadline = (dateStr) => {
    if (!dateStr) return "No deadline";
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const closePopup = () => {
    setPopup((prev) => ({ ...prev, isOpen: false }));
  };

  // Handler Apply & Trigger Konfirmasi Unapply
  const handleApplyButtonClick = async () => {
    if (!currentUser?.ID_USER) {
      navigate("/login");
      return;
    }

    if (job?.isOwner || submitting) return;

    // Jika sudah apply, buka pop-up konfirmasi unapply
    if (hasApplied) {
      setShowUnapplyConfirm(true);
      return;
    }

    // Proses Apply Baru
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/jobs/apply.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: currentUser.ID_USER,
          id_job: job.id,
        }),
      });
      const result = await res.json();

      if (result.status) {
        setHasApplied(true);
        setPopup({
          isOpen: true,
          type: "apply",
          title: "Lamaran Terkirim!",
          message:
            result.message ||
            `Lamaran Anda untuk posisi ${job.title} di ${job.company} telah berhasil dikirim.`,
        });
      } else {
        alert(result.message || "Gagal mengirim lamaran.");
      }
    } catch (err) {
      alert("Gagal terhubung ke server PHP.");
    } finally {
      setSubmitting(false);
    }
  };

  // Eksekusi Unapply ke Database PHP
  const handleConfirmUnapply = async () => {
    setShowUnapplyConfirm(false);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/jobs/unapply.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: currentUser.ID_USER,
          id_job: job.id,
        }),
      });
      const result = await res.json();

      if (result.status) {
        setHasApplied(false);
        setPopup({
          isOpen: true,
          type: "unapply",
          title: "Lamaran Dibatalkan",
          message:
            result.message ||
            `Lamaran Anda untuk posisi ${job.title} telah dibatalkan dan dihapus dari daftar.`,
        });
      } else {
        alert(result.message || "Gagal membatalkan lamaran.");
      }
    } catch (err) {
      alert("Gagal terhubung ke server PHP.");
    } finally {
      setSubmitting(false);
    }
  };

  // Handler Save & Unsave Job
  const handleToggleSave = async () => {
    if (!currentUser?.ID_USER) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/jobs/toggle_save.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: currentUser.ID_USER,
          id_job: job.id,
        }),
      });
      const result = await res.json();

      if (result.status) {
        setIsSaved(result.isSaved);
        if (result.isSaved) {
          setPopup({
            isOpen: true,
            type: "save",
            title: "Lowongan Disimpan!",
            message: `${job.title} telah ditambahkan ke daftar Saved Jobs Anda.`,
          });
        } else {
          setPopup({
            isOpen: true,
            type: "unsave",
            title: "Dihapus dari Saved Jobs",
            message: `${job.title} telah dihapus dari daftar simpanan Anda.`,
          });
        }
      } else {
        alert(result.message || "Gagal memperbarui status simpan lowongan.");
      }
    } catch (err) {
      alert("Gagal terhubung ke server PHP.");
    }
  };

  const isCompanyVerified = Boolean(
    job?.nibVerified ||
      job?.is_nib_verified === 1 ||
      job?.is_nib_verified === true ||
      job?.nib_verified === 1 ||
      job?.nib_verified === true
  );

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#010133] text-white">
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-no-repeat"
        style={{
          backgroundImage:
            "url('/images/workly-glow.png'), url('/images/workly-glow.png')",
          backgroundPosition:
            "left -180px top -180px, right -180px bottom -180px",
          backgroundSize: "700px auto, 700px auto",
          backgroundRepeat: "no-repeat, no-repeat",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar isLoggedIn={Boolean(currentUser)} />

        <section className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-12 pt-[96px] sm:px-8 sm:pb-14 sm:pt-[110px] md:px-10 lg:px-[7%] lg:pb-16 lg:pt-[125px]">
          <button
            onClick={() => navigate("/jobs")}
            className="mb-5 inline-flex cursor-pointer items-center text-xs text-white transition hover:text-[#4E59FF] sm:mb-7 sm:text-sm lg:mb-8"
          >
            &lt; Back to Explore Job
          </button>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#101039]/75 px-4 py-16 text-center text-xs text-white/75 sm:py-20 sm:text-sm">
              Memuat detail lowongan...
            </div>
          ) : !job ? (
            <div className="rounded-2xl border border-white/10 bg-[#101039]/75 px-4 py-16 text-center sm:py-20">
              <h2 className="text-lg font-bold sm:text-xl">
                Lowongan tidak ditemukan
              </h2>
              <p className="mt-2 text-xs text-white/60 sm:text-sm">
                Lowongan mungkin sudah dihapus atau tautan tidak valid.
              </p>
            </div>
          ) : (
            <>
              {/* Job Heading */}
              <div className="mb-7 flex items-start justify-between gap-3 sm:mb-9 sm:gap-4 lg:mb-10">
                <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center sm:gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/5 text-3xl sm:h-[68px] sm:w-[68px] sm:rounded-2xl sm:text-4xl lg:h-[75px] lg:w-[75px] lg:text-5xl">
                    {job.logo ? (
                      <img
                        src={`${API_URL}/uploads/logos/${job.logo}`}
                        alt={job.company}
                        className="h-full w-full bg-white object-contain p-1.5 sm:p-2"
                      />
                    ) : (
                      "💼"
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:gap-4">
                      <h1 className="break-words text-xl font-bold leading-snug sm:text-2xl lg:text-3xl">
                        {job.title}
                      </h1>

                      <span
                        className={`shrink-0 rounded-full px-4 py-1 text-[11px] font-semibold text-white sm:px-6 sm:py-1.5 sm:text-xs lg:px-7 ${
                          job.status === "Active"
                            ? "bg-[#2FA66D]"
                            : "bg-[#B83C43]"
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 sm:mt-2 sm:gap-2.5">
                      <p className="text-sm text-white sm:text-base">
                        {job.company}
                      </p>

                      {isCompanyVerified && (
                        <span
                          title="Company NIB Verified"
                          className="inline-flex items-center gap-1 rounded-full border border-[#3B82F6]/40 bg-[#1D4ED8]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#93C5FD] sm:text-xs"
                        >
                          <BadgeCheck size={13} className="text-[#38BDF8] sm:h-3.5 sm:w-3.5" />
                          Verified
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs text-white/80 sm:mt-2 sm:text-sm">
                      {job.location} · {job.type} · {job.salary}
                    </p>
                  </div>
                </div>

                {/* More Menu */}
                <div className="relative shrink-0">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    aria-label="More options"
                    className="cursor-pointer rounded-lg p-1.5 text-white transition hover:bg-white/10 sm:p-2"
                  >
                    <MoreVertical size={22} className="sm:h-[26px] sm:w-[26px]" />
                  </button>

                  {showMenu && (
                    <div className="absolute right-0 top-10 z-30 w-40 rounded-xl border border-white/10 bg-[#171744] p-1.5 shadow-xl sm:top-12 sm:w-44 sm:p-2">
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          alert("Laporan telah dikirim ke tim Workly.");
                        }}
                        className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs hover:bg-white/10 sm:text-sm"
                      >
                        Report Job
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Job Information */}
              <div className="grid grid-cols-1 items-stretch gap-5 sm:gap-7 lg:grid-cols-[2fr_1fr] lg:gap-8">
                {/* Left Card */}
                <div className="order-2 rounded-2xl border border-white/10 bg-[#101039]/75 p-5 sm:p-7 lg:order-1 lg:p-8">
                  <div>
                    <h2 className="mb-3 text-lg font-semibold sm:mb-4 sm:text-xl">
                      About the Job
                    </h2>

                    <p className="whitespace-pre-line text-xs leading-[1.8] text-white/65 sm:text-sm sm:leading-[1.85] lg:text-base">
                      {job.description}
                    </p>
                  </div>

                  <div className="my-6 border-t border-white/10 sm:my-8" />

                  <div>
                    <h2 className="mb-4 text-lg font-semibold sm:mb-5 sm:text-xl">
                      Responsibilities
                    </h2>

                    {job.responsibilities.length > 0 ? (
                      <div className="space-y-3 sm:space-y-4">
                        {job.responsibilities.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2.5 sm:gap-3"
                          >
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#17316D] text-[#4E8BFF] sm:h-5 sm:w-5">
                              <Check size={11} className="sm:h-[13px] sm:w-[13px]" />
                            </span>

                            <p className="text-xs leading-6 text-white/65 sm:text-sm lg:text-base">
                              {item}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-white/50 sm:text-sm">
                        No specific responsibilities listed.
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Card (Tampil di atas pada Mobile/Tablet agar tombol Apply langsung terjangkau) */}
                <aside className="order-1 h-fit rounded-2xl border border-white/10 bg-[#101039]/75 p-5 sm:p-7 lg:order-2 lg:p-8">
                  {/* Action Buttons Container (1 kolom di mobile, 2 kolom sejajar di tablet, kembali vertikal di desktop) */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-1 lg:gap-3">
                    {/* Apply / Unapply Button */}
                    <button
                      onClick={handleApplyButtonClick}
                      disabled={
                        job.isOwner ||
                        submitting ||
                        (!hasApplied && job.status !== "Active")
                      }
                      className={`w-full cursor-pointer rounded-xl py-3.5 text-xs font-semibold text-white transition sm:py-4 sm:text-sm ${
                        hasApplied
                          ? "bg-[#2FA66D] hover:bg-[#B83C43]"
                          : job.isOwner || job.status !== "Active"
                            ? "cursor-not-allowed bg-white/15 text-white/60"
                            : "bg-[#0010FF] hover:bg-[#2637FF]"
                      }`}
                    >
                      {job.isOwner
                        ? "Your Job Post"
                        : submitting
                          ? "Processing..."
                          : hasApplied
                            ? "Applied ✓ (Click to Cancel)"
                            : job.status !== "Active"
                              ? "Closed"
                              : "Apply Now"}
                    </button>

                    {/* Save / Unsave Button */}
                    <button
                      onClick={handleToggleSave}
                      className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border py-3 text-xs transition sm:py-3.5 sm:text-sm ${
                        isSaved
                          ? "border-[#4E59FF] bg-[#4E59FF]/15 text-[#AAB0FF] hover:border-[#B83C43] hover:bg-[#B83C43]/15 hover:text-[#FCA5A5]"
                          : "border-[#282B70] text-white hover:bg-white/5"
                      }`}
                    >
                      <Bookmark
                        size={16}
                        className="sm:h-[17px] sm:w-[17px]"
                        fill={isSaved ? "currentColor" : "none"}
                      />
                      {isSaved ? "Saved Job" : "Save Job"}
                    </button>
                  </div>

                  <div className="my-5 border-t border-white/10 sm:my-6" />

                  {/* Skills */}
                  <div>
                    <h3 className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#858DB5] sm:mb-3 sm:text-xs">
                      SKILLS
                    </h3>

                    {job.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {job.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-[#29368A] bg-[#17236C] px-3.5 py-1.5 text-[11px] text-[#D5D9F5] sm:px-4 sm:py-2 sm:text-xs"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-white/50">
                        No specific skills required.
                      </p>
                    )}
                  </div>

                  {/* Experience & Deadline (2 kolom di tablet, vertikal di mobile & desktop) */}
                  <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 lg:gap-6">
                    {/* Experience */}
                    <div>
                      <h3 className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#858DB5] sm:mb-3 sm:text-xs">
                        EXPERIENCE LEVEL
                      </h3>

                      <span className="inline-block rounded-full border border-[#29368A] bg-[#17236C] px-3.5 py-1.5 text-[11px] text-[#D5D9F5] sm:px-4 sm:py-2 sm:text-xs">
                        {job.experience}
                      </span>
                    </div>

                    {/* Deadline */}
                    <div>
                      <h3 className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#858DB5] sm:mb-3 sm:text-xs">
                        APPLICATION DEADLINE
                      </h3>

                      <span className="inline-block rounded-full border border-[#29368A] bg-[#17236C] px-3.5 py-1.5 text-[11px] text-[#D5D9F5] sm:px-4 sm:py-2 sm:text-xs">
                        {formatDeadline(job.deadline)}
                      </span>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}
        </section>

        <PageFooter />
      </div>

      {/* 1. Pop-up Konfirmasi Unapply */}
      {showUnapplyConfirm && (
        <div
          onClick={() => setShowUnapplyConfirm(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#101039] p-5 text-center shadow-2xl sm:p-7"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#B83C43]/20 text-[#F87171] sm:mb-5 sm:h-16 sm:w-16">
              <AlertTriangle size={28} className="sm:h-[34px] sm:w-[34px]" />
            </div>

            <h3 className="text-lg font-bold text-white sm:text-xl">
              Batalkan Lamaran?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/70 sm:mt-2.5 sm:text-sm">
              Apakah Anda yakin ingin membatalkan lamaran untuk posisi{" "}
              <span className="font-semibold text-white">{job?.title}</span> di{" "}
              <span className="font-semibold text-white">{job?.company}</span>?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
              <button
                onClick={() => setShowUnapplyConfirm(false)}
                className="w-full cursor-pointer rounded-xl border border-white/15 py-2.5 text-xs font-medium text-white transition hover:bg-white/10 sm:py-3 sm:text-sm"
              >
                Kembali
              </button>
              <button
                onClick={handleConfirmUnapply}
                className="w-full cursor-pointer rounded-xl bg-[#B83C43] py-2.5 text-xs font-semibold text-white transition hover:bg-[#9E2F36] sm:py-3 sm:text-sm"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Pop-up Notifikasi Hasil Aksi */}
      {popup.isOpen && (
        <div
          onClick={closePopup}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#101039] p-5 text-center shadow-2xl sm:p-7"
          >
            <button
              onClick={closePopup}
              aria-label="Close popup"
              className="absolute right-3.5 top-3.5 cursor-pointer rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white sm:right-4 sm:top-4"
            >
              <X size={18} className="sm:h-5 sm:w-5" />
            </button>

            <div
              className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full sm:mb-5 sm:h-16 sm:w-16 ${
                popup.type === "apply"
                  ? "bg-[#2FA66D]/20 text-[#2FA66D]"
                  : popup.type === "save"
                    ? "bg-[#4E59FF]/20 text-[#7A84FF]"
                    : "bg-[#B83C43]/20 text-[#F87171]"
              }`}
            >
              {popup.type === "apply" ? (
                <CheckCircle2 size={30} className="sm:h-9 sm:w-9" />
              ) : (
                <Bookmark
                  size={28}
                  className="sm:h-8 sm:w-8"
                  fill={popup.type === "save" ? "currentColor" : "none"}
                />
              )}
            </div>

            <h3 className="text-lg font-bold text-white sm:text-xl">
              {popup.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/70 sm:mt-2.5 sm:text-sm">
              {popup.message}
            </p>

            <div className="mt-6 sm:mt-7">
              <button
                onClick={closePopup}
                className="w-full cursor-pointer rounded-xl bg-[#0010FF] py-2.5 text-xs font-semibold text-white transition hover:bg-[#2637FF] sm:py-3 sm:text-sm"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default JobDetail;
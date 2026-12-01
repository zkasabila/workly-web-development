import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  BadgeCheck,
  MoreVertical,
  ChevronLeft,
  ChevronDown,
  Eye,
  Pencil,
  X,
} from "lucide-react";

import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly-id.site.je";

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-[#0800FF] text-white",
    Accepted: "bg-[#12AE68] text-white",
    Rejected: "bg-[#D83F4B] text-white",
  };

  return (
    <span
      className={`inline-flex min-w-[92px] items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium sm:min-w-[102px] sm:px-4 sm:py-2 sm:text-xs ${
        styles[status] || styles.Pending
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-white" />
      {status}
    </span>
  );
}

function OverviewContent({ job, formatDeadline }) {
  return (
    <div className="grid grid-cols-1 gap-5 pb-10 sm:gap-6 lg:grid-cols-2">
      {/* ABOUT THE JOB */}
      <section className="rounded-2xl border border-[#5158A0]/60 bg-gradient-to-br from-[#191A4B]/90 to-[#0C0D35]/90 p-5 sm:p-6 md:p-8">
        <h2 className="mb-3.5 text-lg font-semibold text-white sm:mb-5 sm:text-xl">
          About the Job
        </h2>

        <p className="mb-6 whitespace-pre-line text-xs leading-6 text-white/80 sm:mb-7 sm:text-sm sm:leading-7 md:text-base">
          {job.description}
        </p>

        <h3 className="mb-3.5 text-base font-semibold text-white sm:mb-4 sm:text-lg">
          Responsibilities
        </h3>

        {job.responsibilities.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {job.responsibilities.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-[#454B91]/60 bg-[#22245B]/60 p-3.5 text-xs leading-5 text-white/85 sm:p-4 sm:text-sm sm:leading-6"
              >
                <span className="mb-1.5 block text-[11px] font-semibold text-[#8992FF] sm:mb-2 sm:text-xs">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-white/60 sm:text-sm">
            No responsibilities listed.
          </p>
        )}
      </section>

      {/* REQUIREMENTS */}
      <section className="rounded-2xl border border-[#5158A0]/60 bg-gradient-to-br from-[#191A4B]/90 to-[#0C0D35]/90 p-5 sm:p-6 md:p-8">
        <h2 className="mb-4 text-lg font-semibold text-white sm:mb-6 sm:text-xl">
          Requirements
        </h2>

        <div className="mb-6 sm:mb-7">
          <h3 className="mb-2.5 text-xs font-medium text-white/70 sm:mb-3 sm:text-sm">
            Skills
          </h3>

          {job.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-[#343CBB] bg-[#10127C] px-4 py-1.5 text-[11px] text-white sm:px-5 sm:py-2 sm:text-xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-white/60">No specific skills required.</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 lg:gap-7">
          <div>
            <h3 className="mb-2.5 text-xs font-semibold text-white sm:mb-3 sm:text-sm">
              Experience Level
            </h3>

            <div className="rounded-xl border border-[#454B91]/60 bg-[#22245B]/60 p-3.5 sm:p-4">
              <span className="inline-flex rounded-full bg-[#10127C] px-4 py-1.5 text-[11px] text-white sm:px-5 sm:py-2 sm:text-xs">
                {job.experience}
              </span>
            </div>
          </div>

          <div>
            <h3 className="mb-2.5 text-xs font-semibold text-white sm:mb-3 sm:text-sm">
              Application Deadline
            </h3>

            <div className="inline-flex rounded-full border border-[#343CBB] bg-[#10127C] px-4 py-1.5 text-[11px] text-white sm:px-5 sm:py-2 sm:text-xs">
              {formatDeadline(job.deadline)}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ApplicantsContent({ jobId, applicants }) {
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

  const filters = ["All", "Pending", "Accepted", "Rejected"];

  const filteredApplicants =
    filter === "All"
      ? applicants
      : applicants.filter((applicant) => applicant.status === filter);

  return (
    <section className="pb-12">
      {/* FILTER */}
      <div className="mb-6 flex flex-wrap gap-2 sm:mb-8 sm:gap-3">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs transition duration-300 sm:px-6 sm:py-2 ${
              filter === item
                ? "border-[#2868F5] bg-[#2868F5] text-white shadow-[0_0_15px_rgba(40,104,245,0.3)]"
                : "border-[#343B75] bg-[#10143A] text-white/75 hover:border-[#4E59FF] hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* MOBILE CARD LIST (< 640px) */}
      <div className="space-y-3 sm:hidden">
        {filteredApplicants.map((applicant) => (
          <div
            key={applicant.id}
            className="rounded-2xl border border-[#30258C] bg-[#0C0D3D] p-4 shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold text-white">
                  {applicant.name}
                </h3>
                <p className="mt-1 text-xs text-white/70">
                  Applied: {applicant.applied}
                </p>
              </div>
              <StatusBadge status={applicant.status} />
            </div>

            <button
              onClick={() =>
                navigate(`/post-job/${jobId}/applicant/${applicant.id}`)
              }
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/75 py-2.5 text-xs font-medium text-white transition hover:border-[#4E59FF] hover:bg-[#20228B]"
            >
              <Eye size={14} />
              View detail
            </button>
          </div>
        ))}

        {filteredApplicants.length === 0 && (
          <div className="rounded-2xl border border-[#29218D] bg-[#08092F]/95 px-4 py-10 text-center text-xs text-white/60">
            No applicants found.
          </div>
        )}
      </div>

      {/* TABLET & DESKTOP TABLE (sm: 640px+) */}
      <div className="hidden overflow-hidden rounded-2xl border-2 border-[#29218D] bg-[#08092F]/95 shadow-[0_8px_30px_rgba(0,0,0,0.2)] sm:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="bg-[#111078] text-white">
                <th className="border-r border-[#3932A5] px-5 py-4 text-center text-sm font-semibold lg:px-7 lg:py-5 lg:text-base">
                  Candidate
                </th>
                <th className="border-r border-[#3932A5] px-5 py-4 text-center text-sm font-semibold lg:px-7 lg:py-5 lg:text-base">
                  Applied
                </th>
                <th className="border-r border-[#3932A5] px-5 py-4 text-center text-sm font-semibold lg:px-7 lg:py-5 lg:text-base">
                  Status
                </th>
                <th className="px-5 py-4 text-center text-sm font-semibold lg:px-7 lg:py-5 lg:text-base">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredApplicants.map((applicant, index) => (
                <tr
                  key={applicant.id}
                  className={`border-t border-[#30258C] transition-colors hover:bg-[#17164D] ${
                    index % 2 === 0 ? "bg-[#0C0D3D]" : "bg-[#08092F]"
                  }`}
                >
                  <td className="border-r border-[#30258C] px-5 py-4 text-sm font-semibold text-white lg:px-7 lg:py-5 lg:text-lg">
                    {applicant.name}
                  </td>

                  <td className="border-r border-[#30258C] px-5 py-4 text-center text-sm text-white/90 lg:px-7 lg:py-5 lg:text-lg">
                    {applicant.applied}
                  </td>

                  <td className="border-r border-[#30258C] px-5 py-4 text-center lg:px-7 lg:py-5">
                    <StatusBadge status={applicant.status} />
                  </td>

                  <td className="px-5 py-4 text-center lg:px-7 lg:py-5">
                    <button
                      onClick={() =>
                        navigate(`/post-job/${jobId}/applicant/${applicant.id}`)
                      }
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/80 px-4 py-2 text-xs text-white transition hover:border-[#4E59FF] hover:bg-[#20228B] lg:px-5"
                    >
                      <Eye size={14} />
                      View detail
                    </button>
                  </td>
                </tr>
              ))}

              {filteredApplicants.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-12 text-center text-sm text-white/60"
                  >
                    No applicants found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function JobPostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");
  const userId = currentUser?.ID_USER || currentUser?.id_user || null;

  const [job, setJob] = useState(null);
  const [stats, setStats] = useState({
    applications: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  });
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [showMenu, setShowMenu] = useState(false);

  // State untuk Modal Edit Job
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    company: "",
    location: "",
    type: "",
    salary: "",
    experience: "",
    deadline: "",
    status: "Active",
    description: "",
    responsibilitiesText: "",
    skillsText: "",
  });

  const fetchManageDetail = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/jobs/manage_detail.php?id_job=${id}&id_user=${userId}`
      );
      const result = await res.json();

      if (result.status && result.job) {
        setJob(result.job);
        setStats(result.statistics);
        setApplicants(result.applicants || []);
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

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }

    fetchManageDetail();
  }, [id, userId, navigate]);

  const openEditModal = () => {
    if (!job) return;
    setShowMenu(false);
    setEditForm({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      type: job.type || "",
      salary: job.salary || "",
      experience: job.experience || "",
      deadline: job.deadline ? String(job.deadline).slice(0, 10) : "",
      status: job.status || "Active",
      description: job.description || "",
      responsibilitiesText: Array.isArray(job.responsibilities)
        ? job.responsibilities.join("\n")
        : "",
      skillsText: Array.isArray(job.skills) ? job.skills.join(", ") : "",
    });
    setIsEditOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.title.trim() || savingEdit) return;

    setSavingEdit(true);
    try {
      const responsibilities = editForm.responsibilitiesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const skills = editForm.skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch(`${API_URL}/jobs/update.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_job: job.id,
          id_user: userId,
          title: editForm.title.trim(),
          company: editForm.company.trim(),
          location: editForm.location.trim(),
          type: editForm.type.trim(),
          salary: editForm.salary.trim(),
          experience: editForm.experience.trim(),
          deadline: editForm.deadline,
          status: editForm.status,
          description: editForm.description.trim(),
          responsibilities,
          skills,
        }),
      });
      const result = await res.json();

      if (result.status) {
        setIsEditOpen(false);
        await fetchManageDetail();
      } else {
        alert(result.message || "Gagal menyimpan perubahan lowongan.");
      }
    } catch {
      alert("Gagal terhubung ke server PHP.");
    } finally {
      setSavingEdit(false);
    }
  };

  const formatDeadline = (dateStr) => {
    if (!dateStr) return "No deadline";
    return new Date(`${String(dateStr).slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        month: "long",
        day: "numeric",
        year: "numeric",
      }
    );
  };

  const handleStatusAction = async (action) => {
    setShowMenu(false);

    if (
      action === "Delete" &&
      !window.confirm("Yakin ingin menghapus lowongan ini secara permanen?")
    ) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/jobs/update_status.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_job: job.id,
          id_user: userId,
          action,
        }),
      });
      const result = await res.json();

      if (result.status) {
        if (action === "Delete") {
          navigate("/post-job");
        } else {
          setJob((prev) => ({ ...prev, status: result.newStatus }));
        }
      } else {
        alert(result.message || "Gagal memperbarui status lowongan.");
      }
    } catch {
      alert("Gagal terhubung ke server PHP.");
    }
  };

  const statistics = [
    { label: "Applications", value: stats.applications },
    { label: "Pending", value: stats.pending },
    { label: "Accepted", value: stats.accepted },
    { label: "Rejected", value: stats.rejected },
  ];

  const previewSkills = editForm.skillsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // Cek apakah perusahaan sudah verifikasi NIB
  const isCompanyVerified = Boolean(
    job?.nibVerified ||
      job?.is_nib_verified === 1 ||
      job?.is_nib_verified === true ||
      job?.nib_verified === 1 ||
      job?.nib_verified === true
  );

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#010133] text-white">
      {/* BACKGROUND GLOW */}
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
        {/* NAVBAR */}
        <Navbar isLoggedIn={true} />

        <div className="mx-auto w-full max-w-[1600px] flex-1 px-4 pb-12 pt-[96px] sm:px-8 sm:pt-[110px] md:px-10 lg:px-[6.4%] lg:pt-[120px]">
          {/* BACK BUTTON */}
          <button
            onClick={() => navigate("/post-job")}
            className="mb-6 inline-flex cursor-pointer items-center gap-1.5 text-xs text-white/90 transition hover:text-[#8992FF] sm:mb-8 sm:gap-2 sm:text-sm lg:mb-10"
          >
            <ChevronLeft size={18} className="sm:h-[19px] sm:w-[19px]" />
            Back to My Job Posts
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
                Pastikan kamu membuka lowongan yang dibuat oleh akun ini.
              </p>
            </div>
          ) : (
            <>
              {/* JOB HEADER */}
              <div className="mb-7 flex flex-col justify-between gap-4 sm:mb-9 md:flex-row md:items-start md:gap-5 lg:mb-10">
                <div className="flex min-w-0 items-start gap-3.5 sm:items-center sm:gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#171744] text-3xl sm:h-[68px] sm:w-[68px] sm:rounded-2xl sm:text-4xl lg:h-[76px] lg:w-[76px]">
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
                    <div className="mb-1.5 flex flex-wrap items-center gap-2 sm:mb-2 sm:gap-3 lg:gap-4">
                      <h1 className="break-words text-xl font-bold leading-snug sm:text-2xl md:text-3xl">
                        {job.title}
                      </h1>

                      <span
                        className={`shrink-0 rounded-full px-4 py-1 text-[11px] font-semibold text-white sm:px-6 sm:py-1.5 sm:text-xs lg:px-7 lg:py-2 ${
                          job.status === "Active"
                            ? "bg-[#2DA66C]"
                            : job.status === "Closed"
                              ? "bg-[#B83C43]"
                              : "bg-[#777B8A]"
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    {/* Company Name + Verified NIB Badge */}
                    <div className="mb-1.5 flex flex-wrap items-center gap-2 sm:mb-2 sm:gap-2.5">
                      <p className="text-sm text-white/90 sm:text-base">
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

                    <p className="text-xs text-white/75 sm:text-sm">
                      {job.location} · {job.type} · {job.salary}
                    </p>
                  </div>
                </div>

                {/* EDIT & MORE OPTIONS MENU */}
                <div className="flex w-full items-center justify-end gap-2.5 sm:gap-3 md:w-auto">
                  <button
                    type="button"
                    onClick={openEditModal}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#4E59FF]/70 bg-[#181B5E] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#242885] sm:flex-none"
                  >
                    <Pencil size={15} />
                    Edit Job
                  </button>

                  <div className="relative shrink-0">
                    <button
                      onClick={() => setShowMenu((prev) => !prev)}
                      aria-label="More options"
                      className="cursor-pointer rounded-xl border border-white/10 p-2 text-white transition hover:bg-white/10 md:rounded-full md:border-transparent"
                    >
                      <MoreVertical size={22} className="sm:h-[25px] sm:w-[25px]" />
                    </button>

                    {showMenu && (
                      <div className="absolute right-0 top-11 z-30 w-44 rounded-xl border border-white/15 bg-[#171744] p-1.5 shadow-xl sm:top-12 sm:w-48 sm:p-2">
                        <button
                          onClick={openEditModal}
                          className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs text-white transition hover:bg-white/10 sm:text-sm"
                        >
                          Edit Job Post
                        </button>

                        {job.status === "Active" ? (
                          <button
                            onClick={() => handleStatusAction("Closed")}
                            className="mt-1 w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs text-white transition hover:bg-white/10 sm:text-sm"
                          >
                            Close Job Post
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusAction("Active")}
                            className="mt-1 w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs text-white transition hover:bg-white/10 sm:text-sm"
                          >
                            Reopen Job Post
                          </button>
                        )}

                        <button
                          onClick={() => handleStatusAction("Delete")}
                          className="mt-1 w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs text-[#FF6B78] transition hover:bg-white/10 sm:text-sm"
                        >
                          Delete Job Post
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* STATISTICS */}
              <div className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:gap-4 lg:mb-12 lg:grid-cols-4 lg:gap-8">
                {statistics.map((item) => (
                  <div
                    key={item.label}
                    className="flex min-h-[96px] flex-col items-center justify-center rounded-2xl border border-[#555B9B]/60 bg-gradient-to-br from-[#24245D]/90 to-[#15153F]/90 px-3 py-4 shadow-[inset_0_1px_10px_rgba(255,255,255,0.04)] sm:min-h-[112px] lg:min-h-[120px]"
                  >
                    <span className="text-3xl font-bold leading-none text-white sm:text-4xl md:text-5xl lg:text-6xl">
                      {item.value}
                    </span>

                    <span className="mt-1.5 text-xs text-white sm:mt-2 sm:text-sm md:text-base lg:text-lg">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* TABS */}
              <div className="mb-6 grid grid-cols-2 border-b border-[#7779B5]/70 sm:mb-8 sm:flex sm:justify-center">
                {["Overview", "Applicants"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`cursor-pointer px-4 py-3 text-sm font-semibold transition sm:min-w-[180px] sm:px-7 sm:py-4 sm:text-base md:min-w-[215px] md:text-lg ${
                      activeTab === tab
                        ? "bg-gradient-to-b from-[#292C8C] to-[#16164B] text-white"
                        : "text-white/80 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* TAB CONTENT */}
              {activeTab === "Overview" ? (
                <OverviewContent job={job} formatDeadline={formatDeadline} />
              ) : (
                <ApplicantsContent jobId={job.id} applicants={applicants} />
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <PageFooter />
      </div>

      {/* EDIT JOB MODAL */}
      {isEditOpen && (
        <div
          onClick={() => setIsEditOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#4E59FF]/50 bg-[#0F1038] text-white shadow-2xl sm:max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
              <div>
                <h2 className="text-base font-bold sm:text-lg">Edit Job Post</h2>
                <p className="text-[11px] text-white/60 sm:text-xs">
                  Perbarui informasi lowongan pekerjaan Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form Body */}
            <form
              onSubmit={handleSaveEdit}
              className="flex-1 space-y-4 overflow-y-auto p-4 sm:space-y-5 sm:p-6"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({ ...editForm, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={editForm.company}
                    onChange={(e) =>
                      setEditForm({ ...editForm, company: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) =>
                      setEditForm({ ...editForm, location: e.target.value })
                    }
                    placeholder="e.g. Surabaya / Remote"
                    className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Job Type
                  </label>
                  <input
                    type="text"
                    list="job-type-options"
                    value={editForm.type}
                    onChange={(e) =>
                      setEditForm({ ...editForm, type: e.target.value })
                    }
                    placeholder="Full Time / Part Time / Contract"
                    className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                  />
                  <datalist id="job-type-options">
                    <option value="Full Time" />
                    <option value="Part Time" />
                    <option value="Contract" />
                    <option value="Internship" />
                    <option value="Freelance" />
                    <option value="Remote" />
                  </datalist>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Salary
                  </label>
                  <input
                    type="text"
                    value={editForm.salary}
                    onChange={(e) =>
                      setEditForm({ ...editForm, salary: e.target.value })
                    }
                    placeholder="e.g. RP 5.000.000 - 8.000.000 /Month"
                    className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Experience Level
                  </label>
                  <input
                    type="text"
                    list="exp-level-options"
                    value={editForm.experience}
                    onChange={(e) =>
                      setEditForm({ ...editForm, experience: e.target.value })
                    }
                    placeholder="Entry Level / Mid Level / Senior Level"
                    className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                  />
                  <datalist id="exp-level-options">
                    <option value="Fresh Graduate" />
                    <option value="Entry Level" />
                    <option value="Mid Level" />
                    <option value="Senior Level" />
                  </datalist>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    value={editForm.deadline}
                    onChange={(e) =>
                      setEditForm({ ...editForm, deadline: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-white/80">
                    Status
                  </label>
                  <div className="relative">
                    <select
                      value={editForm.status}
                      onChange={(e) =>
                        setEditForm({ ...editForm, status: e.target.value })
                      }
                      className="w-full cursor-pointer appearance-none rounded-xl border border-white/15 bg-[#070826] pl-3.5 pr-10 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:pl-4 sm:pr-11 sm:text-sm"
                    >
                      <option value="Active">Active</option>
                      <option value="Closed">Closed</option>
                      <option value="Draft">Draft</option>
                    </select>
                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-white/70"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  About the Job (Description)
                </label>
                <textarea
                  rows={4}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Responsibilities (pisahkan setiap poin dengan baris baru / Enter)
                </label>
                <textarea
                  rows={4}
                  value={editForm.responsibilitiesText}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      responsibilitiesText: e.target.value,
                    })
                  }
                  placeholder={
                    "Mengembangkan fitur frontend\nBerkoordinasi dengan tim UI/UX"
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Skills (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={editForm.skillsText}
                  onChange={(e) =>
                    setEditForm({ ...editForm, skillsText: e.target.value })
                  }
                  placeholder="React, Tailwind CSS, PHP, MySQL"
                  className="w-full rounded-xl border border-white/15 bg-[#070826] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#2865F5] sm:px-4 sm:text-sm"
                />
                {previewSkills.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 sm:gap-2">
                    {previewSkills.map((sk, idx) => (
                      <span
                        key={idx}
                        className="rounded-full border border-[#343CBB] bg-[#10127C] px-3 py-1 text-[11px] text-white"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex flex-col-reverse gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="w-full cursor-pointer rounded-xl border border-white/15 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-white/10 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingEdit}
                  className="w-full cursor-pointer rounded-xl bg-[#2865F5] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#174FE0] disabled:opacity-60 sm:w-auto sm:text-sm"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default JobPostDetails;
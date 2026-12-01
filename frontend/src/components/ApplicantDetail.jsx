import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ChevronLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  ExternalLink,
  CheckCircle2,
  XCircle,
  MessageSquare,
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
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold sm:gap-2 sm:px-5 sm:py-1.5 sm:text-xs ${
        styles[status] || styles.Pending
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-white sm:h-2 sm:w-2" />
      {status}
    </span>
  );
}

function ApplicantDetail() {
  const { id, applicantId } = useParams();
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");

  const [application, setApplication] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!currentUser?.ID_USER) {
      navigate("/login");
      return;
    }

    const fetchApplicantDetail = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/jobs/applicant_detail.php?id_job=${id}&id_application=${applicantId}&id_user=${currentUser.ID_USER}`
        );
        const result = await res.json();

        if (result.status) {
          setApplication(result.application);
          setCandidate(result.candidate);
        } else {
          setApplication(null);
          setCandidate(null);
        }
      } catch (err) {
        console.error("Gagal memuat detail pelamar:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplicantDetail();
  }, [id, applicantId, currentUser?.ID_USER, navigate]);

  const handleDecision = async (newStatus) => {
    if (!application || updating) return;

    setUpdating(true);
    try {
      const res = await fetch(`${API_URL}/jobs/update_applicant_status.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_job: id,
          id_application: applicantId,
          id_user: currentUser.ID_USER,
          status: newStatus,
        }),
      });
      const result = await res.json();

      if (result.status) {
        setApplication((prev) => ({ ...prev, status: result.newStatus }));
      } else {
        alert(result.message || "Gagal memperbarui status pelamar.");
      }
    } catch (err) {
      alert("Gagal terhubung ke server PHP.");
    } finally {
      setUpdating(false);
    }
  };

  const formatBirthDisplay = (dateStr) => {
    if (!dateStr) return "-";
    const parts = dateStr.split("-");
    return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : dateStr;
  };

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

        <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-12 pt-[96px] sm:px-8 sm:pb-14 sm:pt-[110px] md:px-10 lg:px-[7%] lg:pb-16 lg:pt-[120px]">
          {/* BACK BUTTON */}
          <button
            onClick={() => navigate(`/post-job/${id}`)}
            className="mb-5 inline-flex items-center gap-1.5 text-xs text-white/90 transition hover:text-[#8992FF] sm:mb-7 sm:gap-2 sm:text-sm lg:mb-8"
          >
            <ChevronLeft size={18} className="sm:h-[19px] sm:w-[19px]" />
            Back to Job Details
          </button>

          {loading ? (
            <div className="rounded-2xl border border-[#5158A0]/60 bg-[#101039]/75 px-4 py-16 text-center text-xs text-white/75 sm:py-20 sm:text-sm">
              Memuat profil pelamar...
            </div>
          ) : !candidate || !application ? (
            <div className="rounded-2xl border border-[#5158A0]/60 bg-[#101039]/75 px-4 py-16 text-center sm:py-20">
              <h2 className="text-lg font-bold sm:text-xl">
                Data pelamar tidak ditemukan
              </h2>
              <p className="mt-2 text-xs text-white/60 sm:text-sm">
                Pastikan Anda membuka pelamar dari lowongan yang Anda buat.
              </p>
            </div>
          ) : (
            <>
              {/* CANDIDATE HEADER CARD */}
              <div className="mb-6 flex flex-col justify-between gap-5 rounded-2xl border border-[#5158A0]/60 bg-gradient-to-br from-[#191A4B]/90 to-[#0C0D35]/90 p-5 sm:mb-8 sm:gap-6 sm:p-7 lg:flex-row lg:items-center lg:p-8">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
                  <div className="flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#4E59FF] bg-[#171744] text-[#8992FF] sm:size-[88px] lg:size-[96px]">
                    {candidate.photo ? (
                      <img
                        src={`${API_URL}/uploads/profiles/${candidate.photo}`}
                        alt={candidate.fullName}
                        className="size-full object-cover"
                      />
                    ) : (
                      <UserRound
                        size={40}
                        strokeWidth={1.5}
                        className="sm:h-11 sm:w-11 lg:h-12 lg:w-12"
                      />
                    )}
                  </div>

                  <div className="min-w-0 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start sm:gap-3">
                      <h1 className="break-words text-xl font-bold sm:text-2xl lg:text-3xl">
                        {candidate.fullName}
                      </h1>
                      <StatusBadge status={application.status} />
                    </div>

                    <p className="mt-1.5 text-xs text-white/75 sm:mt-1 sm:text-sm">
                      @{candidate.username} · Applied for{" "}
                      <span className="font-semibold text-white">
                        {application.jobTitle}
                      </span>
                    </p>

                    <p className="mt-1 text-[11px] text-white/55 sm:text-xs">
                      Applied on {application.appliedDate}
                    </p>
                  </div>
                </div>

                {/* MESSAGE, ACCEPT & REJECT BUTTONS */}
                <div className="grid w-full grid-cols-1 gap-2.5 border-t border-white/10 pt-4 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end sm:gap-3 sm:border-t-0 sm:pt-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/messages/${applicantId}`)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#4E59FF] bg-[#1B2066] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#28308F] sm:w-auto sm:px-5 sm:py-3"
                  >
                    <MessageSquare size={15} className="sm:h-4 sm:w-4" />
                    Message
                  </button>

                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
                    <button
                      type="button"
                      disabled={updating || application.status === "Accepted"}
                      onClick={() => handleDecision("Accepted")}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition sm:w-auto sm:gap-2 sm:px-6 sm:py-3 ${
                        application.status === "Accepted"
                          ? "cursor-default bg-[#12AE68]/60"
                          : "cursor-pointer bg-[#12AE68] hover:bg-[#16C978] disabled:opacity-50"
                      }`}
                    >
                      <CheckCircle2 size={15} className="sm:h-4 sm:w-4" />
                      {application.status === "Accepted" ? "Accepted" : "Accept"}
                    </button>

                    <button
                      type="button"
                      disabled={updating || application.status === "Rejected"}
                      onClick={() => handleDecision("Rejected")}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition sm:w-auto sm:gap-2 sm:px-6 sm:py-3 ${
                        application.status === "Rejected"
                          ? "cursor-default bg-[#D83F4B]/60"
                          : "cursor-pointer bg-[#D83F4B] hover:bg-[#EB4D5A] disabled:opacity-50"
                      }`}
                    >
                      <XCircle size={15} className="sm:h-4 sm:w-4" />
                      {application.status === "Rejected" ? "Rejected" : "Reject"}
                    </button>
                  </div>
                </div>
              </div>

              {/* MAIN GRID */}
              <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-7">
                {/* LEFT COLUMN: CONTACT, EDUCATION & PORTFOLIO */}
                <div className="flex flex-col gap-5 sm:gap-6 lg:gap-7">
                  {/* PERSONAL & CONTACT INFO */}
                  <section className="rounded-2xl border border-[#5158A0]/60 bg-gradient-to-br from-[#191A4B]/90 to-[#0C0D35]/90 p-5 sm:p-6 md:p-8">
                    <h2 className="mb-4 text-base font-semibold text-white sm:mb-5 sm:text-lg">
                      Personal & Contact Information
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                      <InfoRow
                        icon={<Mail size={16} className="text-[#8992FF]" />}
                        label="Email"
                        value={candidate.email || "-"}
                      />
                      <InfoRow
                        icon={<Phone size={16} className="text-[#8992FF]" />}
                        label="Phone Number"
                        value={candidate.phone || "-"}
                      />
                      <InfoRow
                        icon={<MapPin size={16} className="text-[#8992FF]" />}
                        label="Location"
                        value={candidate.location || "-"}
                      />
                      <InfoRow
                        icon={<Calendar size={16} className="text-[#8992FF]" />}
                        label="Birth Date"
                        value={formatBirthDisplay(candidate.birth)}
                      />
                      <div className="sm:col-span-2 lg:col-span-1">
                        <InfoRow
                          icon={
                            <GraduationCap
                              size={16}
                              className="text-[#8992FF]"
                            />
                          }
                          label="Latest Education"
                          value={
                            candidate.education || candidate.university
                              ? `${candidate.education || "-"}${
                                  candidate.university
                                    ? ` — ${candidate.university}`
                                    : ""
                                }`
                              : "-"
                          }
                        />
                      </div>
                    </div>
                  </section>

                  {/* PORTFOLIO CARD */}
                  <section className="rounded-2xl border border-[#5158A0]/60 bg-gradient-to-br from-[#191A4B]/90 to-[#0C0D35]/90 p-5 sm:p-6 md:p-8">
                    <h2 className="mb-3.5 text-base font-semibold text-white sm:mb-4 sm:text-lg">
                      Portfolio
                    </h2>

                    {candidate.portfolios.length > 0 ? (
                      <div className="space-y-2.5 sm:space-y-3">
                        {candidate.portfolios.map((item) => (
                          <a
                            key={item.id}
                            href={item.link}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-3 rounded-xl border border-[#454B91]/60 bg-[#22245B]/60 px-3.5 py-2.5 transition hover:border-[#626CFF] hover:bg-[#292C6E] sm:px-4 sm:py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-white sm:text-sm">
                                {item.title}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-[#8992FF] sm:text-xs">
                                {item.link}
                              </p>
                            </div>
                            <ExternalLink
                              size={15}
                              className="shrink-0 text-[#8992FF] sm:h-4 sm:w-4"
                            />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-white/55 sm:text-sm">
                        Kandidat belum menambahkan link portofolio.
                      </p>
                    )}
                  </section>
                </div>

                {/* RIGHT COLUMN: ABOUT, EXPERIENCE & SKILLS */}
                <section className="flex flex-col justify-between rounded-2xl border border-[#5158A0]/60 bg-gradient-to-br from-[#191A4B]/90 to-[#0C0D35]/90 p-5 sm:p-6 md:p-8">
                  <div>
                    <h2 className="mb-4 text-base font-semibold text-white sm:mb-5 sm:text-lg">
                      Candidate Qualifications
                    </h2>

                    {/* ABOUT ME */}
                    <div className="mb-5 sm:mb-7">
                      <h3 className="mb-1.5 text-xs font-semibold text-[#8992FF] sm:mb-2 sm:text-sm">
                        About Candidate
                      </h3>
                      <p className="whitespace-pre-line text-xs leading-6 text-white/80 sm:text-sm sm:leading-7">
                        {candidate.about ||
                          "Kandidat belum menambahkan deskripsi diri."}
                      </p>
                    </div>

                    <div className="my-5 border-t border-white/10 sm:my-6" />

                    {/* EXPERIENCE */}
                    <div className="mb-5 sm:mb-7">
                      <h3 className="mb-1.5 text-xs font-semibold text-[#8992FF] sm:mb-2 sm:text-sm">
                        Experience
                      </h3>
                      <p className="whitespace-pre-line text-xs leading-6 text-white/80 sm:text-sm sm:leading-7">
                        {candidate.experience ||
                          "Kandidat belum menambahkan riwayat pengalaman."}
                      </p>
                    </div>

                    <div className="my-5 border-t border-white/10 sm:my-6" />

                    {/* SKILLS */}
                    <div>
                      <h3 className="mb-2.5 text-xs font-semibold text-[#8992FF] sm:mb-3 sm:text-sm">
                        Skills
                      </h3>

                      {candidate.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2 sm:gap-2.5">
                          {candidate.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-[#343CBB] bg-[#10127C] px-3.5 py-1.5 text-[11px] font-medium text-white sm:px-5 sm:py-2 sm:text-xs"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-white/55 sm:text-sm">
                          Kandidat belum menambahkan daftar skill.
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}
        </div>

        {/* FOOTER */}
        <PageFooter />
      </div>
    </main>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5 sm:gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-[11px] text-white/55 sm:text-xs">{label}</p>
        <p className="mt-0.5 break-all text-xs font-medium text-white sm:break-words sm:text-sm">
          {value}
        </p>
      </div>
    </div>
  );
}

export default ApplicantDetail;
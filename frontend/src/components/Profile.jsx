import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  UserRound,
  X,
  Save,
  Plus,
  Trash2,
  ExternalLink,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly.web.id/api";

const EMPTY_PROFILE = {
  fullName: "",
  photo: "",
  username: "",
  birth: "",
  education: "",
  university: "",
  location: "",
  phone: "",
  email: "",
  about: "",
  experience: "",
};

function ProfileField({ label, value }) {
  return (
    <div className="border-b border-[#ECEDF4] pb-3 last:border-b-0 last:pb-0">
      <p className="text-[11px] font-medium text-[#6B7280] sm:text-xs">
        {label}
      </p>
      <div className="mt-1 break-words text-xs font-semibold text-[#111111] sm:text-sm">
        {value}
      </div>
    </div>
  );
}

function EditInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  placeholder = "",
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-800 sm:text-sm">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-gray-300 px-3 text-xs text-gray-900 outline-none transition focus:border-workly-primary sm:h-11 sm:text-sm"
      />
    </div>
  );
}

function Profile() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");

  const fileInputRef = useRef(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingAdditional, setIsEditingAdditional] = useState(false);
  const [isEditingPortfolio, setIsEditingPortfolio] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // State Pop-up Notifikasi (Sukses / Gagal)
  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    variant: "success", // 'success' | 'error'
    title: "",
    message: "",
  });

  // State utama yang tampil di halaman Profile
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [skills, setSkills] = useState([]);
  const [portfolios, setPortfolios] = useState([]);

  // State sementara untuk modal Edit Profile (kartu kiri)
  const [draftProfile, setDraftProfile] = useState(EMPTY_PROFILE);

  // State sementara untuk modal Edit Additional Information (About Me, Experience, Skills)
  const [draftAbout, setDraftAbout] = useState("");
  const [draftExperience, setDraftExperience] = useState("");
  const [draftSkills, setDraftSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");

  // State sementara untuk modal Edit Portfolio
  const [draftPortfolios, setDraftPortfolios] = useState([]);
  const [newPortfolioTitle, setNewPortfolioTitle] = useState("");
  const [newPortfolioLink, setNewPortfolioLink] = useState("");

  const showStatusModal = (variant, title, message) => {
    setStatusModal({
      isOpen: true,
      variant,
      title,
      message,
    });
  };

  const closeStatusModal = () => {
    setStatusModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Ambil data profil, skills, dan portofolio dari database saat halaman dibuka
  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(
          `${API_URL}/profile/read.php?id_user=${currentUser.ID_USER}`
        );
        const result = await res.json();

        if (result.status) {
          setProfile(result.profile);
          setSkills(result.skills || []);
          setPortfolios(result.portfolios || []);
        }
      } catch (err) {
        console.error("Gagal memuat profil:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [currentUser?.ID_USER, navigate]);

  // Eksekusi Logout setelah konfirmasi di pop-up
  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    localStorage.removeItem("workly_user");
    sessionStorage.removeItem("worklyCompanyData");
    sessionStorage.removeItem("worklyJobDetails");
    sessionStorage.removeItem("worklyPublishedJob");
    window.dispatchEvent(new Event("workly-user-updated"));
    navigate("/login");
  };

  // Buka modal Edit Profile (Personal Information)
  const openEditProfile = () => {
    setDraftProfile({ ...profile });
    setIsEditingProfile(true);
  };

  const handleDraftProfileChange = (e) => {
    const { name, value } = e.target;
    setDraftProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Upload foto profil ke server PHP
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("id_user", currentUser.ID_USER);
    formData.append("photo", file);

    setUploadingPhoto(true);
    try {
      const res = await fetch(`${API_URL}/profile/upload_photo.php`, {
        method: "POST",
        body: formData,
      });
      const result = await res.json();

      if (result.status) {
        setProfile((prev) => ({ ...prev, photo: result.photo }));
        localStorage.setItem(
          "workly_user",
          JSON.stringify({ ...currentUser, PHOTO: result.photo })
        );
        window.dispatchEvent(new Event("workly-user-updated"));
        showStatusModal(
          "success",
          "Foto Profil Diperbarui",
          "Foto profil baru Anda berhasil disimpan."
        );
      } else {
        showStatusModal(
          "error",
          "Gagal Mengunggah Foto",
          result.message || "Terjadi kesalahan saat mengunggah foto profil."
        );
      }
    } catch {
      showStatusModal(
        "error",
        "Koneksi Terputus",
        "Tidak dapat terhubung ke server PHP."
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  // Simpan perubahan Personal Information ke database
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...draftProfile,
        about: profile.about,
        experience: profile.experience,
      };

      const res = await fetch(`${API_URL}/profile/update.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: currentUser.ID_USER,
          ...payload,
        }),
      });

      const result = await res.json();

      if (result.status) {
        const updatedProfile = {
          ...payload,
          photo: profile.photo,
          username: result.cleanUsername,
        };

        setProfile(updatedProfile);
        localStorage.setItem(
          "workly_user",
          JSON.stringify({
            ...currentUser,
            FULLNAME: updatedProfile.fullName,
            USERNAME: result.cleanUsername,
            EMAIL: updatedProfile.email,
          })
        );
        window.dispatchEvent(new Event("workly-user-updated"));
        setIsEditingProfile(false);
        showStatusModal(
          "success",
          "Profil Berhasil Disimpan",
          "Informasi data diri Anda telah berhasil diperbarui."
        );
      } else {
        showStatusModal(
          "error",
          "Gagal Menyimpan Profil",
          result.message || "Perubahan profil gagal disimpan."
        );
      }
    } catch {
      showStatusModal(
        "error",
        "Koneksi Terputus",
        "Tidak dapat terhubung ke server PHP."
      );
    } finally {
      setSaving(false);
    }
  };

  // Buka modal gabungan Additional Information (About Me, Experience, Skills)
  const openEditAdditional = () => {
    setDraftAbout(profile.about || "");
    setDraftExperience(profile.experience || "");
    setDraftSkills([...skills]);
    setNewSkill("");
    setIsEditingAdditional(true);
  };

  const addSkill = () => {
    const value = newSkill.trim();
    if (
      value &&
      !draftSkills.some((skill) => skill.toLowerCase() === value.toLowerCase())
    ) {
      setDraftSkills((prev) => [...prev, value]);
      setNewSkill("");
    }
  };

  const removeSkill = (index) => {
    setDraftSkills((prev) => prev.filter((_, i) => i !== index));
  };

  // Simpan About Me, Experience & Skills sekaligus
  const handleSaveAdditional = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch(`${API_URL}/profile/update_additional.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: currentUser.ID_USER,
          about_me: draftAbout,
          experience: draftExperience,
          skills: draftSkills,
        }),
      });

      const result = await res.json();

      if (result.status) {
        setProfile((prev) => ({
          ...prev,
          about: draftAbout.trim(),
          experience: draftExperience.trim(),
        }));
        setSkills([...draftSkills]);
        setIsEditingAdditional(false);
        showStatusModal(
          "success",
          "Informasi Diperbarui",
          "About Me, Experience, dan daftar Skills Anda berhasil disimpan."
        );
      } else {
        showStatusModal(
          "error",
          "Gagal Menyimpan",
          result.message || "Gagal menyimpan Additional Information."
        );
      }
    } catch {
      showStatusModal(
        "error",
        "Koneksi Terputus",
        "Tidak dapat terhubung ke server PHP."
      );
    } finally {
      setSaving(false);
    }
  };

  // Buka modal Edit Portfolio dengan menyalin daftar portofolio saat ini ke draft
  const openEditPortfolio = () => {
    setDraftPortfolios(portfolios.map((item) => ({ ...item })));
    setNewPortfolioTitle("");
    setNewPortfolioLink("");
    setIsEditingPortfolio(true);
  };

  const addPortfolio = () => {
    const title = newPortfolioTitle.trim();
    let link = newPortfolioLink.trim();

    if (!title || !link) return;

    if (!/^https?:\/\//i.test(link)) {
      link = `https://${link}`;
    }

    setDraftPortfolios((prev) => [...prev, { title, link }]);
    setNewPortfolioTitle("");
    setNewPortfolioLink("");
  };

  const removePortfolio = (index) => {
    setDraftPortfolios((prev) => prev.filter((_, i) => i !== index));
  };

  // Simpan perubahan portofolio ke database
  const handleSavePortfolio = async () => {
    setSaving(true);

    try {
      const res = await fetch(`${API_URL}/profile/update_portfolios.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: currentUser.ID_USER,
          portfolios: draftPortfolios,
        }),
      });

      const result = await res.json();

      if (result.status) {
        setPortfolios(draftPortfolios.map((item) => ({ ...item })));
        setIsEditingPortfolio(false);
        showStatusModal(
          "success",
          "Portofolio Disimpan",
          "Daftar tautan portofolio Anda berhasil diperbarui."
        );
      } else {
        showStatusModal(
          "error",
          "Gagal Menyimpan Portofolio",
          result.message || "Terjadi kesalahan saat menyimpan portofolio."
        );
      }
    } catch {
      showStatusModal(
        "error",
        "Koneksi Terputus",
        "Tidak dapat terhubung ke server PHP."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatBirthDisplay = (dateStr) => {
    if (!dateStr) return "-";
    const parts = dateStr.split("-");
    return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : dateStr;
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-workly-bg">
      {/* NAVBAR */}
      <div className="relative h-[88px] overflow-visible bg-workly-bg sm:h-[108px] lg:h-[126px]">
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

      {/* PROFILE CONTENT */}
      <section className="relative -mt-px min-h-[calc(100vh-88px)] rounded-t-[28px] bg-[#F5F6FF] px-4 pb-6 pt-7 sm:min-h-[calc(100vh-108px)] sm:rounded-t-[38px] sm:px-8 sm:pt-9 lg:min-h-[calc(100vh-126px)] lg:rounded-t-[48px] lg:px-12 lg:pt-10">
        {loading ? (
          <div className="flex min-h-[50vh] items-center justify-center text-xs text-workly-bg sm:text-sm">
            Memuat data profil...
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-[1220px] grid-cols-1 items-stretch gap-5 sm:gap-7 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
            {/* LEFT CARD - PERSONAL INFORMATION */}
            <div className="flex flex-col justify-between rounded-[22px] border border-[#DADBE5] bg-white/55 px-5 py-7 shadow-[0_3px_10px_rgba(0,0,0,0.10)] sm:rounded-[28px] sm:px-8 sm:py-8 lg:px-10 lg:py-9">
              <div>
                {/* PROFILE HEADER */}
                <div className="mb-6 flex flex-col items-center gap-4 sm:mb-8 sm:flex-row sm:gap-5">
                  <div className="relative flex size-[92px] shrink-0 items-center justify-center rounded-full bg-[#D9DCFF] text-workly-highlight sm:size-[104px] lg:size-[110px]">
                    {profile.photo ? (
                      <img
                        src={`${API_URL}/uploads/profiles/${profile.photo}`}
                        alt={profile.fullName || "Profile"}
                        className="size-full rounded-full object-cover"
                      />
                    ) : (
                      <UserRound
                        size={48}
                        strokeWidth={1.5}
                        className="sm:h-[54px] sm:w-[54px] lg:h-[58px] lg:w-[58px]"
                      />
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />

                    <button
                      type="button"
                      disabled={uploadingPhoto}
                      aria-label="Change profile photo"
                      className="absolute bottom-0 right-0 flex size-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-black text-white transition hover:bg-workly-highlight disabled:opacity-60 sm:size-8"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera size={14} className="sm:h-4 sm:w-4" />
                    </button>
                  </div>

                  <div className="min-w-0 text-center sm:text-left">
                    <h1 className="break-words text-base font-bold leading-snug text-[#111111] sm:text-lg">
                      {profile.fullName || profile.username}
                    </h1>

                    <p className="mt-0.5 text-xs text-[#111111] sm:mt-1 sm:text-sm">
                      @{profile.username}
                    </p>

                    <button
                      type="button"
                      onClick={openEditProfile}
                      className="mt-3 cursor-pointer rounded-lg border border-workly-primary px-5 py-1.5 text-[11px] font-medium text-workly-primary transition hover:bg-workly-primary hover:text-white sm:px-6"
                    >
                      Edit Profile
                    </button>
                  </div>
                </div>

                {/* PERSONAL DETAILS */}
                <div className="space-y-3 sm:space-y-4">
                  <ProfileField label="Full Name" value={profile.fullName || "-"} />
                  <ProfileField label="Username" value={`@${profile.username}`} />
                  <ProfileField
                    label="Birth"
                    value={formatBirthDisplay(profile.birth)}
                  />
                  <ProfileField
                    label="Latest Education"
                    value={
                      profile.education || profile.university ? (
                        <>
                          {profile.education || "-"}
                          {profile.university && (
                            <span className="mt-0.5 block text-xs font-normal sm:mt-1 sm:text-sm">
                              {profile.university}
                            </span>
                          )}
                        </>
                      ) : (
                        "-"
                      )
                    }
                  />
                  <ProfileField label="Location" value={profile.location || "-"} />
                  <ProfileField label="Phone Number" value={profile.phone || "-"} />
                  <ProfileField label="Email" value={profile.email || "-"} />
                </div>
              </div>

              {/* LOGOUT BUTTON */}
              <div className="mt-7 border-t border-[#DADBE5] pt-5 sm:mt-8 sm:pt-6">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(true)}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D83F4B] bg-white/80 py-2.5 text-xs font-semibold text-[#D83F4B] transition hover:bg-[#D83F4B] hover:text-white"
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN - ADDITIONAL INFORMATION & PORTFOLIO */}
            <div className="flex flex-col gap-5 sm:gap-7">
              {/* ADDITIONAL INFORMATION CARD */}
              <div className="flex flex-1 flex-col justify-between rounded-[22px] border border-[#DADBE5] bg-white/55 px-5 py-7 shadow-[0_3px_10px_rgba(0,0,0,0.10)] sm:rounded-[28px] sm:px-8 sm:py-8 lg:px-10 lg:py-9">
                <div>
                  <h2 className="mb-3.5 text-base font-bold text-[#111111] sm:mb-4 sm:text-lg">
                    Additional Information
                  </h2>

                  {/* ABOUT ME */}
                  <div className="mb-4 sm:mb-5">
                    <h3 className="mb-1 text-sm font-semibold text-[#111111] sm:text-base">
                      About Me
                    </h3>

                    <p className="whitespace-pre-line text-left text-xs leading-[1.6] text-[#222222] sm:text-justify sm:text-sm sm:leading-[1.55]">
                      {profile.about || "Belum ada deskripsi diri."}
                    </p>
                  </div>

                  {/* EXPERIENCE */}
                  <div className="mb-4 sm:mb-5">
                    <h3 className="mb-1 text-sm font-semibold text-[#111111] sm:text-base">
                      Experience
                    </h3>

                    <p className="whitespace-pre-line text-left text-xs leading-[1.6] text-[#222222] sm:text-justify sm:text-sm sm:leading-[1.55]">
                      {profile.experience || "Belum ada pengalaman yang ditambahkan."}
                    </p>
                  </div>

                  {/* SKILLS */}
                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-[#111111] sm:text-base">
                      Skills
                    </h3>

                    {skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2 sm:gap-2.5">
                        {skills.map((skill, index) => (
                          <span
                            key={`${skill}-${index}`}
                            className="rounded-full bg-[#C6C9FF] px-4 py-1.5 text-xs font-medium text-[#111111] sm:px-6 sm:py-2"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#666666] sm:text-sm">
                        Belum ada skill yang ditambahkan.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-7 flex justify-end sm:mt-8">
                  <button
                    type="button"
                    onClick={openEditAdditional}
                    className="w-full cursor-pointer rounded-full border border-workly-primary px-7 py-2 text-xs font-medium text-workly-primary transition hover:bg-workly-primary hover:text-white sm:w-auto sm:px-9"
                  >
                    Edit Information
                  </button>
                </div>
              </div>

              {/* PORTFOLIO CARD */}
              <div className="flex flex-col justify-between rounded-[22px] border border-[#DADBE5] bg-white/55 px-5 py-7 shadow-[0_3px_10px_rgba(0,0,0,0.10)] sm:rounded-[28px] sm:px-8 sm:py-8 lg:px-10 lg:py-9">
                <div>
                  <h2 className="mb-3.5 text-base font-bold text-[#111111] sm:mb-4 sm:text-lg">
                    Portfolio
                  </h2>

                  {portfolios.length > 0 ? (
                    <div className="space-y-2.5 sm:space-y-3">
                      {portfolios.map((item, index) => (
                        <a
                          key={`${item.title}-${index}`}
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[#DADBE5] bg-white/80 px-4 py-3 transition hover:border-workly-primary hover:bg-[#EDEFFF] sm:gap-4 sm:px-5 sm:py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#111111] sm:text-sm">
                              {item.title}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-workly-primary sm:text-xs">
                              {item.link}
                            </p>
                          </div>

                          <ExternalLink
                            size={15}
                            className="shrink-0 text-workly-primary sm:h-4 sm:w-4"
                          />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#666666] sm:text-sm">
                      Belum ada link portofolio yang ditambahkan.
                    </p>
                  )}
                </div>

                <div className="mt-7 flex justify-end sm:mt-8">
                  <button
                    type="button"
                    onClick={openEditPortfolio}
                    className="w-full cursor-pointer rounded-full border border-workly-primary px-7 py-2 text-xs font-medium text-workly-primary transition hover:bg-workly-primary hover:text-white sm:w-auto sm:px-9"
                  >
                    Edit Portfolio
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <div className="mx-auto mt-6 w-full max-w-[1220px]">
          <PageFooter />
        </div>
      </section>

      {/* EDIT PROFILE MODAL (PERSONAL INFORMATION) */}
      {isEditingProfile && (
        <div
          onClick={() => setIsEditingProfile(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 py-4 backdrop-blur-xs sm:px-4 sm:py-6"
        >
          <form
            onSubmit={handleSaveProfile}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-[550px] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-8"
          >
            <div className="mb-5 flex items-center justify-between sm:mb-6">
              <h2 className="text-lg font-bold text-workly-bg sm:text-xl">
                Edit Profile
              </h2>

              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="cursor-pointer rounded-lg p-1 text-gray-500 transition hover:bg-gray-100 hover:text-red-500"
              >
                <X size={20} className="sm:h-[22px] sm:w-[22px]" />
              </button>
            </div>

            <div className="space-y-3.5 sm:space-y-4">
              <EditInput
                label="Full Name"
                name="fullName"
                value={draftProfile.fullName}
                onChange={handleDraftProfileChange}
              />
              <EditInput
                label="Username"
                name="username"
                value={draftProfile.username}
                onChange={handleDraftProfileChange}
                required
              />
              <EditInput
                label="Birth"
                name="birth"
                type="date"
                value={draftProfile.birth}
                onChange={handleDraftProfileChange}
              />
              <EditInput
                label="Latest Education"
                name="education"
                value={draftProfile.education}
                onChange={handleDraftProfileChange}
              />
              <EditInput
                label="University"
                name="university"
                value={draftProfile.university}
                onChange={handleDraftProfileChange}
              />
              <EditInput
                label="Location"
                name="location"
                value={draftProfile.location}
                onChange={handleDraftProfileChange}
              />
              <EditInput
                label="Phone Number"
                name="phone"
                value={draftProfile.phone}
                onChange={handleDraftProfileChange}
              />
              <EditInput
                label="Email"
                name="email"
                type="email"
                value={draftProfile.email}
                onChange={handleDraftProfileChange}
                required
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-workly-primary py-2.5 text-xs font-semibold text-white transition hover:bg-workly-highlight disabled:opacity-60 sm:mt-6 sm:py-3 sm:text-sm"
            >
              <Save size={16} className="sm:h-[17px] sm:w-[17px]" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {/* EDIT ADDITIONAL INFORMATION MODAL (ABOUT ME + EXPERIENCE + SKILLS) */}
      {isEditingAdditional && (
        <div
          onClick={() => setIsEditingAdditional(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 py-4 backdrop-blur-xs sm:px-4 sm:py-6"
        >
          <form
            onSubmit={handleSaveAdditional}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-8"
          >
            <div className="mb-5 flex items-center justify-between sm:mb-6">
              <h2 className="text-lg font-bold text-workly-bg sm:text-xl">
                Edit Additional Information
              </h2>

              <button
                type="button"
                onClick={() => setIsEditingAdditional(false)}
                className="cursor-pointer rounded-lg p-1 text-gray-500 transition hover:bg-gray-100 hover:text-red-500"
              >
                <X size={20} className="sm:h-[22px] sm:w-[22px]" />
              </button>
            </div>

            <div className="space-y-4 sm:space-y-5">
              {/* ABOUT ME */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-800 sm:text-sm">
                  About Me
                </label>
                <textarea
                  value={draftAbout}
                  onChange={(e) => setDraftAbout(e.target.value)}
                  rows={3}
                  placeholder="Ceritakan secara singkat tentang diri Anda..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-900 outline-none focus:border-workly-primary sm:text-sm"
                />
              </div>

              {/* EXPERIENCE */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-800 sm:text-sm">
                  Experience
                </label>
                <textarea
                  value={draftExperience}
                  onChange={(e) => setDraftExperience(e.target.value)}
                  rows={4}
                  placeholder="Tuliskan pengalaman kerja, magang, atau proyek Anda..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-900 outline-none focus:border-workly-primary sm:text-sm"
                />
              </div>

              {/* SKILLS */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-gray-800 sm:text-sm">
                  Skills
                </label>

                <div className="mb-3 flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add a new skill..."
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-900 outline-none focus:border-workly-primary sm:text-sm"
                  />

                  <button
                    type="button"
                    onClick={addSkill}
                    className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-workly-primary px-3.5 text-xs font-medium text-white transition hover:bg-workly-highlight sm:px-4 sm:text-sm"
                  >
                    <Plus size={16} />
                    Add
                  </button>
                </div>

                {draftSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {draftSkills.map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="flex items-center gap-1.5 rounded-full bg-[#C6C9FF] px-3.5 py-1.5 text-xs text-[#111111] sm:gap-2 sm:px-4 sm:py-2"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(index)}
                          aria-label={`Remove ${skill}`}
                          className="cursor-pointer text-gray-600 transition hover:text-red-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    Belum ada skill yang ditambahkan.
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-workly-primary py-2.5 text-xs font-semibold text-white transition hover:bg-workly-highlight disabled:opacity-60 sm:mt-7 sm:py-3 sm:text-sm"
            >
              <Save size={16} className="sm:h-[17px] sm:w-[17px]" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}

      {/* EDIT PORTFOLIO MODAL */}
      {isEditingPortfolio && (
        <div
          onClick={() => setIsEditingPortfolio(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 py-4 backdrop-blur-xs sm:px-4 sm:py-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-8"
          >
            <div className="mb-5 flex items-center justify-between sm:mb-6">
              <h2 className="text-lg font-bold text-workly-bg sm:text-xl">
                Edit Portfolio
              </h2>

              <button
                type="button"
                onClick={() => setIsEditingPortfolio(false)}
                className="cursor-pointer rounded-lg p-1 text-gray-500 transition hover:bg-gray-100 hover:text-red-500"
              >
                <X size={20} className="sm:h-[22px] sm:w-[22px]" />
              </button>
            </div>

            <div className="mb-5 space-y-2.5">
              <input
                type="text"
                value={newPortfolioTitle}
                onChange={(e) => setNewPortfolioTitle(e.target.value)}
                placeholder="Portfolio title (e.g. GitHub, Behance, Website)"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-900 outline-none focus:border-workly-primary sm:text-sm"
              />

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={newPortfolioLink}
                  onChange={(e) => setNewPortfolioLink(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addPortfolio();
                    }
                  }}
                  placeholder="https://..."
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-900 outline-none focus:border-workly-primary sm:text-sm"
                />

                <button
                  type="button"
                  onClick={addPortfolio}
                  className="flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg bg-workly-primary px-4 text-xs font-medium text-white transition hover:bg-workly-highlight sm:h-auto sm:text-sm"
                >
                  <Plus size={16} />
                  Add
                </button>
              </div>
            </div>

            {draftPortfolios.length > 0 ? (
              <div className="space-y-2.5">
                {draftPortfolios.map((item, index) => (
                  <div
                    key={`${item.title}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-gray-900 sm:text-sm">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-workly-primary sm:text-xs">
                        {item.link}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removePortfolio(index)}
                      aria-label={`Remove ${item.title}`}
                      className="shrink-0 cursor-pointer rounded-lg p-1.5 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-xs text-gray-500">
                Belum ada link portofolio yang ditambahkan.
              </p>
            )}

            <button
              type="button"
              onClick={handleSavePortfolio}
              disabled={saving}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-workly-primary py-2.5 text-xs font-semibold text-white transition hover:bg-workly-highlight disabled:opacity-60 sm:mt-7 sm:py-3 sm:text-sm"
            >
              <Save size={16} className="sm:h-[17px] sm:w-[17px]" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutConfirm && (
        <div
          onClick={() => setShowLogoutConfirm(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-7"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-[#D83F4B] sm:h-14 sm:w-14">
              <AlertTriangle size={24} className="sm:h-7 sm:w-7" />
            </div>

            <h3 className="text-base font-bold text-gray-900 sm:text-lg">
              Konfirmasi Logout
            </h3>
            <p className="mt-1.5 text-xs text-gray-600 sm:text-sm">
              Apakah Anda yakin ingin keluar dari akun Workly Anda?
            </p>

            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:mt-6 sm:flex-row sm:gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full cursor-pointer rounded-xl border border-gray-300 py-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 sm:text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="w-full cursor-pointer rounded-xl bg-[#D83F4B] py-2.5 text-xs font-semibold text-white transition hover:bg-[#be303c] sm:text-sm"
              >
                Ya, Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS MODAL (SUCCESS / ERROR) */}
      {statusModal.isOpen && (
        <div
          onClick={closeStatusModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={closeStatusModal}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 cursor-pointer rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <X size={18} />
            </button>

            <div
              className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14 ${
                statusModal.variant === "success"
                  ? "bg-emerald-100 text-emerald-600"
                  : "bg-red-100 text-[#D83F4B]"
              }`}
            >
              {statusModal.variant === "success" ? (
                <CheckCircle2 size={26} className="sm:h-7 sm:w-7" />
              ) : (
                <AlertCircle size={26} className="sm:h-7 sm:w-7" />
              )}
            </div>

            <h3 className="text-base font-bold text-gray-900 sm:text-lg">
              {statusModal.title}
            </h3>
            <p className="mt-1.5 text-xs text-gray-600 sm:text-sm">
              {statusModal.message}
            </p>

            <button
              type="button"
              onClick={closeStatusModal}
              className="mt-5 w-full cursor-pointer rounded-xl bg-workly-primary py-2.5 text-xs font-semibold text-white transition hover:bg-workly-highlight sm:mt-6 sm:text-sm"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default Profile;
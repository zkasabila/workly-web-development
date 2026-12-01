import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Send,
  Search,
  MessageSquare,
  UserRound,
  ArrowLeft,
  ChevronLeft,
  CheckCheck,
  Briefcase,
  AlertCircle,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  X,
  Paperclip,
  FileText,
  Download,
} from "lucide-react";
import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

const API_URL = "https://workly-id.site.je";

// Memisahkan tag [FILE:stored|original|size] dari teks pesan biasa
function parseMessageContent(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return { file: null, caption: "" };
  }

  const match = rawText.match(/^\[FILE:([^|\]]+)\|([^|\]]+)\|([^\]]+)\](?:\n([\s\S]*))?$/);
  if (!match) {
    return { file: null, caption: rawText };
  }

  return {
    file: {
      storedName: match[1],
      originalName: match[2],
      sizeLabel: match[3],
      url: `${API_URL}/uploads/messages/${match[1]}`,
    },
    caption: (match[4] || "").trim(),
  };
}

// Membersihkan tag [FILE:...] untuk tampilan ringkasan di daftar chat sebelah kiri
function formatLastMessagePreview(rawText) {
  if (!rawText) return "";
  const parsed = parseMessageContent(rawText);
  if (parsed.file) {
    return parsed.caption
      ? `📎 ${parsed.file.originalName} — ${parsed.caption}`
      : `📎 ${parsed.file.originalName}`;
  }
  return rawText;
}

function Messages() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");
  const userId = currentUser?.ID_USER || currentUser?.id_user || null;

  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeAppId, setActiveAppId] = useState(
    applicationId ? Number(applicationId) : null
  );

  // Simpan daftar ID percakapan yang disembunyikan/dihapus user dari sidebar
  const [hiddenAppIds, setHiddenAppIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("workly_hidden_chats") || "[]");
    } catch {
      return [];
    }
  });

  const [threadInfo, setThreadInfo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // State Pop-up Konfirmasi Hapus (Pesan atau Percakapan)
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    mode: null, // 'message' | 'conversation'
    targetId: null,
    title: "",
    description: "",
  });

  // State Pop-up Notifikasi (Sukses / Gagal)
  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    variant: "success", // 'success' | 'error'
    title: "",
    message: "",
  });

  const feedContainerRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const closeConfirmModal = () => {
    if (deleting) return;
    setConfirmModal({
      isOpen: false,
      mode: null,
      targetId: null,
      title: "",
      description: "",
    });
  };

  const updateHiddenChats = (updater) => {
    setHiddenAppIds((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      localStorage.setItem("workly_hidden_chats", JSON.stringify(next));
      return next;
    });
  };

  // Buka chat hanya jika URL memiliki /messages/:applicationId
  useEffect(() => {
    if (applicationId) {
      const numId = Number(applicationId);
      setActiveAppId(numId);
      updateHiddenChats((prev) => prev.filter((id) => id !== numId));
    } else {
      setActiveAppId(null);
      setThreadInfo(null);
      setMessages([]);
    }
    setSelectedFile(null);
  }, [applicationId]);

  // 1. Ambil daftar percakapan
  const fetchConversations = async (silent = false) => {
    if (!userId) return;
    if (!silent) setLoadingList(true);

    try {
      const res = await fetch(
        `${API_URL}/messages/conversations.php?id_user=${userId}`
      );
      if (!res.ok) {
        if (!silent) {
          setErrorMsg(
            `Endpoint backend/messages/conversations.php gagal diakses (HTTP ${res.status}).`
          );
        }
        return;
      }

      const result = await res.json();
      if (result.status && Array.isArray(result.conversations)) {
        setConversations(result.conversations);
        if (!silent) setErrorMsg("");
      } else if (!silent) {
        setErrorMsg(result.message || "Gagal memuat daftar percakapan.");
      }
    } catch {
      if (!silent) {
        setErrorMsg(
          "Tidak dapat terhubung ke server PHP (https://workly-id.site.je)."
        );
      }
    } finally {
      if (!silent) setLoadingList(false);
    }
  };

  // 2. Ambil isi chat untuk percakapan yang diklik
  const fetchMessages = async (appId, silent = false) => {
    if (!appId || !userId) return;
    if (!silent) setLoadingChat(true);

    try {
      const res = await fetch(
        `${API_URL}/messages/read.php?id_application=${appId}&id_user=${userId}`
      );
      if (!res.ok) {
        if (!silent) {
          setErrorMsg(
            `Endpoint backend/messages/read.php gagal diakses (HTTP ${res.status}).`
          );
        }
        return;
      }

      const result = await res.json();
      if (result.status) {
        setThreadInfo(result.thread);
        setMessages(result.messages || []);
        if (!silent) setErrorMsg("");
      } else if (!silent) {
        setErrorMsg(result.message || "Gagal membuka ruang obrolan.");
      }
    } catch {
      if (!silent) {
        setErrorMsg("Gagal membaca data obrolan dari server PHP.");
      }
    } finally {
      if (!silent) setLoadingChat(false);
    }
  };

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }
    fetchConversations();
  }, [userId]);

  useEffect(() => {
    if (activeAppId && userId) {
      fetchMessages(activeAppId);
    }
  }, [activeAppId, userId]);

  // Auto-refresh setiap 3 detik
  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(() => {
      fetchConversations(true);
      if (activeAppId) {
        fetchMessages(activeAppId, true);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeAppId, userId]);

  // Scroll otomatis di dalam kotak pesan saat ada pesan baru
  useEffect(() => {
    if (feedContainerRef.current) {
      feedContainerRef.current.scrollTop =
        feedContainerRef.current.scrollHeight;
    }
  }, [messages.length, activeAppId]);

  // Validasi file saat dipilih dari device
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      showStatusModal(
        "error",
        "Ukuran File Terlalu Besar",
        "Ukuran maksimal file yang dapat dikirim adalah 5 MB."
      );
      return;
    }

    const allowedExts = ["pdf", "doc", "docx", "jpg", "jpeg", "png", "webp"];
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!allowedExts.includes(ext)) {
      showStatusModal(
        "error",
        "Format File Tidak Didukung",
        "Silakan pilih file berformat PDF, DOC, DOCX, JPG, atau PNG."
      );
      return;
    }

    setSelectedFile(file);
  };

  // Kirim teks atau file lampiran
  const handleSendMessage = async (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if ((!text && !selectedFile) || !activeAppId || sending) return;

    setSending(true);
    const fileToSend = selectedFile;
    setNewMessage("");
    setSelectedFile(null);

    try {
      let res;
      if (fileToSend) {
        const formData = new FormData();
        formData.append("id_application", activeAppId);
        formData.append("sender_id", userId);
        formData.append("message", text);
        formData.append("file", fileToSend);

        res = await fetch(`${API_URL}/messages/send_file.php`, {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch(`${API_URL}/messages/send.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_application: activeAppId,
            sender_id: userId,
            message: text,
          }),
        });
      }

      const result = await res.json();

      if (result.status && result.message) {
        setMessages((prev) => [...prev, result.message]);
        updateHiddenChats((prev) => prev.filter((id) => id !== activeAppId));
        fetchConversations(true);
      } else {
        showStatusModal(
          "error",
          "Gagal Mengirim",
          result.message || "Terjadi kesalahan saat mengirim pesan."
        );
      }
    } catch {
      showStatusModal(
        "error",
        "Koneksi Terputus",
        "Tidak dapat terhubung ke server PHP."
      );
    } finally {
      setSending(false);
    }
  };

  // Buka pop-up konfirmasi hapus satu pesan
  const openDeleteMessageModal = (msgId) => {
    if (!msgId) return;
    setConfirmModal({
      isOpen: true,
      mode: "message",
      targetId: msgId,
      title: "Hapus Pesan?",
      description:
        "Pesan yang dihapus akan hilang permanen dari ruang obrolan ini.",
    });
  };

  // Buka pop-up konfirmasi hapus riwayat chat user lain
  const openDeleteConversationModal = (appId, partnerName, e) => {
    if (e) e.stopPropagation();
    setConfirmModal({
      isOpen: true,
      mode: "conversation",
      targetId: appId,
      title: "Hapus Percakapan?",
      description: `Seluruh riwayat pesan dengan ${partnerName} akan dihapus dan percakapan akan hilang dari daftar kiri.`,
    });
  };

  // Eksekusi penghapusan setelah user menekan tombol "Ya, Hapus" di pop-up
  const handleConfirmDelete = async () => {
    const { mode, targetId } = confirmModal;
    if (!mode || !targetId || deleting) return;

    setDeleting(true);

    try {
      if (mode === "message") {
        const res = await fetch(`${API_URL}/messages/delete_message.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_message: targetId,
            id_user: userId,
          }),
        });
        const result = await res.json();

        closeConfirmModal();

        if (result.status) {
          setMessages((prev) => prev.filter((m) => m.id !== targetId));
          fetchConversations(true);
          showStatusModal(
            "success",
            "Pesan Dihapus",
            "Pesan Anda berhasil dihapus dari obrolan."
          );
        } else {
          showStatusModal(
            "error",
            "Gagal Menghapus Pesan",
            result.message || "Pesan gagal dihapus."
          );
        }
      } else if (mode === "conversation") {
        const res = await fetch(
          `${API_URL}/messages/delete_conversation.php`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id_application: targetId,
              id_user: userId,
            }),
          }
        );
        const result = await res.json();

        closeConfirmModal();

        if (result.status) {
          updateHiddenChats((prev) =>
            prev.includes(targetId) ? prev : [...prev, targetId]
          );

          if (activeAppId === targetId) {
            setActiveAppId(null);
            setThreadInfo(null);
            setMessages([]);
            navigate("/messages", { replace: true });
          }

          fetchConversations(true);
          showStatusModal(
            "success",
            "Percakapan Dihapus",
            "Riwayat obrolan telah berhasil dihapus dari daftar pesan Anda."
          );
        } else {
          showStatusModal(
            "error",
            "Gagal Menghapus Percakapan",
            result.message || "Riwayat percakapan gagal dihapus."
          );
        }
      }
    } catch {
      closeConfirmModal();
      showStatusModal(
        "error",
        "Koneksi Terputus",
        "Tidak dapat terhubung ke server PHP."
      );
    } finally {
      setDeleting(false);
    }
  };

  const filteredConversations = conversations.filter((item) => {
    if (
      hiddenAppIds.includes(item.applicationId) &&
      item.applicationId !== activeAppId
    ) {
      return false;
    }

    const kw = searchTerm.toLowerCase();
    return (
      item.partnerName.toLowerCase().includes(kw) ||
      item.jobTitle.toLowerCase().includes(kw) ||
      item.companyName.toLowerCase().includes(kw)
    );
  });

  return (
    <main className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#010133] text-white">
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

      <div className="relative z-10 flex flex-1 flex-col">
        <Navbar isLoggedIn={true} />

        <section className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 pb-8 pt-[90px] sm:px-8 sm:pb-10 sm:pt-[102px] md:px-10 lg:px-[7%] lg:pt-[110px]">
          {/* Back Button (ke Profil Pelamar / Detail Lowongan saat chat aktif) */}
          {activeAppId && threadInfo && (
            <button
              type="button"
              onClick={() =>
                navigate(
                  threadInfo.isOwner
                    ? `/post-job/${threadInfo.jobId}/applicant/${threadInfo.applicationId}`
                    : `/jobs/${threadInfo.jobId}`
                )
              }
              className="mb-4 inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs text-white/90 transition hover:text-[#8992FF] sm:mb-5 sm:gap-2 sm:text-sm"
            >
              <ChevronLeft size={18} className="sm:h-[19px] sm:w-[19px]" />
              {threadInfo.isOwner
                ? "Back to Applicant Profile"
                : "Back to Job Details"}
            </button>
          )}

          <div className="mb-4 sm:mb-5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-[34px]">
              Messages
            </h1>
            <p className="mt-1 text-xs text-white/75 sm:mt-1.5 sm:text-sm">
              Diskusikan detail pekerjaan langsung antara pembuat lowongan dan pelamar.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#E34D59]/50 bg-[#E34D59]/15 px-3.5 py-2.5 text-xs text-[#FF9AA2] sm:gap-3 sm:px-4 sm:py-3">
              <AlertCircle size={18} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* FIXED-HEIGHT CHAT CONTAINER */}
          <div className="grid h-[calc(100dvh-225px)] min-h-[480px] max-h-[760px] grid-cols-1 overflow-hidden rounded-2xl border border-white/15 bg-[#101039]/85 shadow-2xl backdrop-blur-md sm:h-[calc(100dvh-245px)] sm:min-h-[540px] md:grid-cols-[290px_minmax(0,1fr)] lg:h-[calc(100vh-215px)] lg:min-h-[560px] lg:grid-cols-[360px_minmax(0,1fr)]">
            {/* LEFT SIDEBAR: CONVERSATION LIST */}
            <aside
              className={`min-h-0 flex-col overflow-hidden border-b border-white/10 md:border-b-0 md:border-r ${
                activeAppId ? "hidden md:flex" : "flex"
              }`}
            >
              <div className="shrink-0 border-b border-white/10 p-3 sm:p-4">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0A0B2E] px-3 py-2 sm:gap-2.5 sm:px-3.5 sm:py-2.5">
                  <Search size={16} className="shrink-0 text-white/45" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama atau posisi job..."
                    className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/40"
                  />
                </div>
              </div>

              <div className="min-h-0 flex-1 divide-y divide-white/5 overflow-y-auto">
                {loadingList ? (
                  <div className="py-12 text-center text-xs text-white/60">
                    Memuat percakapan...
                  </div>
                ) : filteredConversations.length > 0 ? (
                  filteredConversations.map((conv) => {
                    const isSelected = conv.applicationId === activeAppId;

                    return (
                      <div
                        key={conv.applicationId}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setActiveAppId(conv.applicationId);
                          navigate(`/messages/${conv.applicationId}`, {
                            replace: true,
                          });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            setActiveAppId(conv.applicationId);
                            navigate(`/messages/${conv.applicationId}`, {
                              replace: true,
                            });
                          }
                        }}
                        className={`group flex w-full cursor-pointer items-start gap-3 px-3.5 py-3.5 text-left transition sm:gap-3.5 sm:px-4 sm:py-4 ${
                          isSelected
                            ? "bg-[#24287A]/80"
                            : "hover:bg-white/[0.04]"
                        }`}
                      >
                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#4E59FF]/50 bg-[#1B1E5C] text-[#9BA3FF] sm:size-12">
                          {conv.partnerPhoto ? (
                            <img
                              src={`${API_URL}/uploads/profiles/${conv.partnerPhoto}`}
                              alt={conv.partnerName}
                              className="size-full object-cover"
                            />
                          ) : (
                            <UserRound size={20} className="sm:h-[22px] sm:w-[22px]" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-white sm:text-sm">
                              {conv.partnerName}
                            </p>

                            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                              {conv.lastTime && (
                                <span className="text-[10px] text-white/45">
                                  {conv.lastTime}
                                </span>
                              )}

                              <button
                                type="button"
                                title="Hapus chat"
                                onClick={(e) =>
                                  openDeleteConversationModal(
                                    conv.applicationId,
                                    conv.partnerName,
                                    e
                                  )
                                }
                                className="cursor-pointer rounded-md p-1 text-white/45 transition hover:bg-[#B83C43]/25 hover:text-[#FF858F] md:opacity-0 md:group-hover:opacity-100"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          <p className="mt-0.5 truncate text-[11px] font-medium text-[#8992FF]">
                            {conv.jobTitle} · {conv.partnerRole}
                          </p>

                          <div className="mt-1 flex items-center justify-between gap-2">
                            <p className="truncate text-[11px] text-white/60 sm:text-xs">
                              {formatLastMessagePreview(conv.lastMessage)}
                            </p>

                            {conv.unreadCount > 0 && (
                              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0010FF] text-[10px] font-bold text-white">
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-5 py-12 text-center sm:px-6 sm:py-14">
                    <MessageSquare
                      size={30}
                      className="mx-auto text-white/30 sm:h-8 sm:w-8"
                    />
                    <p className="mt-3 text-xs font-semibold text-white/80 sm:text-sm">
                      Belum ada percakapan
                    </p>
                    <p className="mt-1 text-[11px] text-white/50 sm:text-xs">
                      Percakapan otomatis tersedia setelah ada lamaran masuk atau saat kamu melamar lowongan.
                    </p>
                  </div>
                )}
              </div>
            </aside>

            {/* RIGHT PANEL: ACTIVE CHAT */}
            <div
              className={`min-h-0 flex-col overflow-hidden ${
                !activeAppId ? "hidden md:flex" : "flex"
              }`}
            >
              {loadingChat && !threadInfo ? (
                <div className="flex flex-1 items-center justify-center p-6 text-xs text-white/65 sm:p-8 sm:text-sm">
                  Membuka ruang obrolan...
                </div>
              ) : !activeAppId || !threadInfo ? (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center sm:p-8">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-[#1A1E5A] text-[#8992FF] sm:size-16">
                    <MessageSquare size={26} className="sm:h-[30px] sm:w-[30px]" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold sm:text-lg">
                    Pilih Percakapan
                  </h2>
                  <p className="mt-1 max-w-sm text-xs text-white/55">
                    Pilih salah satu kandidat atau pemilik lowongan di sebelah kiri untuk mulai berkirim pesan.
                  </p>
                </div>
              ) : (
                <>
                  {/* Chat Header (Fixed) */}
                  <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-white/10 bg-[#0D0F3A]/90 px-3.5 py-3 sm:gap-4 sm:px-5 sm:py-3.5">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
                      <button
                        type="button"
                        aria-label="Kembali ke daftar chat"
                        onClick={() => {
                          setActiveAppId(null);
                          setThreadInfo(null);
                          navigate("/messages", { replace: true });
                        }}
                        className="shrink-0 cursor-pointer rounded-lg p-1.5 text-white/80 hover:bg-white/10 md:hidden"
                      >
                        <ArrowLeft size={19} />
                      </button>

                      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#4E59FF]/50 bg-[#1B1E5C] text-[#9BA3FF] sm:size-10">
                        {threadInfo.partnerPhoto ? (
                          <img
                            src={`${API_URL}/uploads/profiles/${threadInfo.partnerPhoto}`}
                            alt={threadInfo.partnerName}
                            className="size-full object-cover"
                          />
                        ) : (
                          <UserRound size={18} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <h2 className="truncate text-xs font-bold text-white sm:text-base">
                            {threadInfo.partnerName}
                          </h2>
                          <span className="shrink-0 rounded-full bg-[#24287A] px-2 py-0.5 text-[9px] font-medium text-[#B8C0FF] sm:px-2.5 sm:text-[10px]">
                            {threadInfo.partnerRole}
                          </span>
                        </div>

                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-white/65 sm:text-xs">
                          <Briefcase size={12} className="shrink-0 text-[#8992FF]" />
                          <span className="truncate">
                            {threadInfo.jobTitle} · {threadInfo.companyName}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            threadInfo.isOwner
                              ? `/post-job/${threadInfo.jobId}/applicant/${threadInfo.applicationId}`
                              : `/jobs/${threadInfo.jobId}`
                          )
                        }
                        className="cursor-pointer rounded-xl border border-white/20 px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:border-[#4E59FF] hover:bg-[#1B2066] sm:px-3.5 sm:py-2 sm:text-xs"
                      >
                        <span className="sm:hidden">
                          {threadInfo.isOwner ? "Pelamar" : "Lowongan"}
                        </span>
                        <span className="hidden sm:inline">
                          {threadInfo.isOwner
                            ? "Lihat Profil Pelamar"
                            : "Lihat Lowongan"}
                        </span>
                      </button>

                      <button
                        type="button"
                        title="Hapus Percakapan"
                        onClick={(e) =>
                          openDeleteConversationModal(
                            activeAppId,
                            threadInfo.partnerName,
                            e
                          )
                        }
                        className="cursor-pointer rounded-xl border border-[#B83C43]/50 bg-[#B83C43]/15 p-1.5 text-[#FF858F] transition hover:bg-[#B83C43] hover:text-white sm:p-2"
                      >
                        <Trash2 size={15} className="sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Scrollable Messages Feed */}
                  <div
                    ref={feedContainerRef}
                    className="min-h-0 flex-1 space-y-2.5 overflow-y-auto bg-[#080929]/60 p-3.5 sm:space-y-3 sm:p-5"
                  >
                    {messages.length > 0 ? (
                      messages.map((msg) => {
                        const { file, caption } = parseMessageContent(msg.text);

                        return (
                          <div
                            key={msg.id}
                            className={`group flex items-center gap-1.5 sm:gap-2 ${
                              msg.isMine ? "justify-end" : "justify-start"
                            }`}
                          >
                            {msg.isMine && (
                              <button
                                type="button"
                                title="Hapus pesan"
                                onClick={() => openDeleteMessageModal(msg.id)}
                                className="cursor-pointer rounded-lg p-1.5 text-white/40 transition hover:bg-[#B83C43]/20 hover:text-[#FF858F] md:opacity-0 md:group-hover:opacity-100"
                              >
                                <Trash2 size={13} className="sm:h-[14px] sm:w-[14px]" />
                              </button>
                            )}

                            <div
                              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs shadow-md sm:max-w-[70%] sm:px-4 sm:py-2.5 sm:text-sm lg:max-w-[65%] ${
                                msg.isMine
                                  ? "rounded-br-sm bg-[#0010FF] text-white"
                                  : "rounded-bl-sm border border-white/10 bg-[#181B54] text-white/95"
                              }`}
                            >
                              {/* ATTACHMENT FILE CARD */}
                              {file && (
                                <a
                                  href={file.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  download={file.originalName}
                                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 transition sm:gap-3 sm:px-3.5 sm:py-2.5 ${
                                    msg.isMine
                                      ? "border-white/25 bg-white/15 hover:bg-white/25"
                                      : "border-white/15 bg-[#0F1240] hover:bg-[#222670]"
                                  } ${caption ? "mb-2" : ""}`}
                                >
                                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 sm:size-9">
                                    <FileText size={16} className="sm:h-[18px] sm:w-[18px]" />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-[11px] font-semibold sm:text-xs">
                                      {file.originalName}
                                    </p>
                                    <p className="mt-0.5 text-[10px] opacity-75">
                                      {file.sizeLabel} · Klik untuk buka
                                    </p>
                                  </div>

                                  <Download
                                    size={15}
                                    className="shrink-0 opacity-80 sm:h-4 sm:w-4"
                                  />
                                </a>
                              )}

                              {caption && (
                                <p className="whitespace-pre-line break-words leading-relaxed">
                                  {caption}
                                </p>
                              )}

                              <div
                                className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                  msg.isMine ? "text-white/75" : "text-white/45"
                                }`}
                              >
                                <span>{msg.time}</span>
                                {msg.isMine && <CheckCheck size={13} />}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                        <p className="text-xs font-medium text-white/75 sm:text-sm">
                          Belum ada pesan di ruang obrolan ini.
                        </p>
                        <p className="mt-1 text-[11px] text-white/45 sm:text-xs">
                          Ketik pesan atau lampirkan CV di kolom bawah untuk menyapa {threadInfo.partnerName}!
                        </p>
                      </div>
                    )}
                  </div>

                  {/* SELECTED FILE PREVIEW BAR */}
                  {selectedFile && (
                    <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-white/10 bg-[#14174F] px-3.5 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
                      <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#0010FF]/40 text-[#9BA3FF]">
                          <FileText size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-white">
                            {selectedFile.name}
                          </p>
                          <p className="text-[10px] text-white/60">
                            {selectedFile.size >= 1048576
                              ? `${(selectedFile.size / 1048576).toFixed(1)} MB`
                              : `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        aria-label="Hapus lampiran"
                        className="shrink-0 cursor-pointer rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}

                  {/* MESSAGE INPUT BAR */}
                  <form
                    onSubmit={handleSendMessage}
                    className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-[#0D0F3A]/95 p-3 sm:gap-2.5 sm:p-4"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    <button
                      type="button"
                      title="Lampirkan file"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={sending}
                      className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-[#161952] text-white/80 transition hover:border-[#4E59FF] hover:text-white disabled:opacity-50 sm:size-11"
                    >
                      <Paperclip size={17} className="sm:h-[18px] sm:w-[18px]" />
                    </button>

                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Tulis pesan..."
                      disabled={sending}
                      className="h-10 min-w-0 flex-1 rounded-xl border border-white/15 bg-[#090B2E] px-3.5 text-xs text-white outline-none transition placeholder:text-white/40 focus:border-[#4E59FF] sm:h-11 sm:px-4 sm:text-sm"
                    />

                    <button
                      type="submit"
                      disabled={sending || (!newMessage.trim() && !selectedFile)}
                      className="flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0010FF] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2637FF] disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:gap-2 sm:px-5 sm:text-sm"
                    >
                      <Send size={15} className="sm:h-4 sm:w-4" />
                      <span className="hidden sm:inline">
                        {sending ? "Mengirim..." : "Kirim"}
                      </span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>

        <PageFooter />
      </div>

      {/* 1. MODAL KONFIRMASI HAPUS (PESAN / PERCAKAPAN) */}
      {confirmModal.isOpen && (
        <div
          onClick={closeConfirmModal}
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
              {confirmModal.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/70 sm:mt-2.5 sm:text-sm">
              {confirmModal.description}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
              <button
                type="button"
                onClick={closeConfirmModal}
                disabled={deleting}
                className="w-full cursor-pointer rounded-xl border border-white/15 py-2.5 text-xs font-medium text-white transition hover:bg-white/10 disabled:opacity-50 sm:py-3 sm:text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="w-full cursor-pointer rounded-xl bg-[#B83C43] py-2.5 text-xs font-semibold text-white transition hover:bg-[#9E2F36] disabled:opacity-50 sm:py-3 sm:text-sm"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. MODAL STATUS NOTIFIKASI (SUKSES / GAGAL) */}
      {statusModal.isOpen && (
        <div
          onClick={closeStatusModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#101039] p-5 text-center shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={closeStatusModal}
              aria-label="Tutup notifikasi"
              className="absolute right-3.5 top-3.5 cursor-pointer rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white sm:right-4 sm:top-4"
            >
              <X size={18} className="sm:h-5 sm:w-5" />
            </button>

            <div
              className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full sm:mb-5 sm:h-16 sm:w-16 ${
                statusModal.variant === "success"
                  ? "bg-[#2FA66D]/20 text-[#2FA66D]"
                  : "bg-[#B83C43]/20 text-[#F87171]"
              }`}
            >
              {statusModal.variant === "success" ? (
                <CheckCircle2 size={30} className="sm:h-9 sm:w-9" />
              ) : (
                <AlertCircle size={30} className="sm:h-9 sm:w-9" />
              )}
            </div>

            <h3 className="text-lg font-bold text-white sm:text-xl">
              {statusModal.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/70 sm:mt-2.5 sm:text-sm">
              {statusModal.message}
            </p>

            <div className="mt-6 sm:mt-7">
              <button
                type="button"
                onClick={closeStatusModal}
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

export default Messages;
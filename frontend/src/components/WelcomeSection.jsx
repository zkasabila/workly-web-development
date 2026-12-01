function WelcomeSection() {
  // Ambil data user yang disimpan saat login dari localStorage
  const currentUser = JSON.parse(localStorage.getItem("workly_user") || "null");

  // Ambil FULLNAME dari tabel PROFILE; jika kosong otomatis pakai USERNAME
  const userName = currentUser?.FULLNAME || currentUser?.USERNAME || "Guest";

  const handleSearch = (event) => {
    event.preventDefault();

    // Fitur pencarian akan dihubungkan nanti.
  };

  return (
    <section className="relative overflow-x-hidden px-4 pb-10 pt-[100px] text-center text-white sm:px-8 sm:pb-12 sm:pt-[115px] lg:px-[7%] lg:pt-[125px]">
      <div className="relative z-10 mx-auto max-w-[800px]">
        {/* GREETING */}
        <h1
          data-aos="fade-up"
          className="text-[28px] font-bold leading-tight tracking-tight sm:text-[40px] md:text-[48px]"
        >
          Good to see you,
          <br />
          <span className="break-words text-workly-highlight">
            {userName}!
          </span>
        </h1>

        {/* DESCRIPTION */}
        <p
          data-aos="fade-up"
          data-aos-delay="120"
          className="mx-auto mt-3 max-w-[320px] text-xs leading-relaxed text-white/90 sm:mt-4 sm:max-w-none sm:text-base md:text-[17px]"
        >
          Here are some opportunities that might be right for you.
        </p>

        {/* SEARCH BAR */}
        <form
          onSubmit={handleSearch}
          data-aos="fade-up"
          data-aos-delay="240"
          className="mx-auto mt-5 flex h-[44px] w-full max-w-[360px] items-center rounded-full border border-white/80 bg-transparent px-4 transition focus-within:border-workly-highlight focus-within:ring-2 focus-within:ring-workly-highlight/20 sm:mt-6 sm:h-[46px] sm:max-w-[440px] lg:mt-5 lg:h-[42px] lg:max-w-[420px]"
        >
          <input
            type="text"
            placeholder="Search jobs, skills, or keywords..."
            className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-white/70 sm:text-sm lg:text-xs"
          />

          <button
            type="submit"
            aria-label="Search jobs"
            className="ml-2 flex size-7 shrink-0 cursor-pointer items-center justify-center text-white transition hover:text-workly-highlight"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </button>
        </form>
      </div>
    </section>
  );
}

export default WelcomeSection;
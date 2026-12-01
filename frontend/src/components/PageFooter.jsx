function PageFooter() {
  return (
    <footer className="w-full overflow-x-hidden bg-transparent px-4 pb-6 pt-8 text-white sm:px-8 sm:pb-8 sm:pt-10 md:px-12 lg:px-[7.3%]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
        {/* Logo & Copyright */}
        <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5 md:gap-7">
          <img
            src="/images/logos/logo-white.png"
            alt="Workly"
            className="h-auto w-[72px] shrink-0 object-contain sm:w-[76px] lg:w-[80px]"
          />

          <p className="text-[11px] font-semibold text-white sm:text-xs">
            © 2026 Workly. All rights reserved.
          </p>
        </div>

        {/* Policy Links */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end md:gap-x-5">
          {["Privacy Policy", "Terms of Service", "Cookie Policy"].map(
            (item) => (
              <a
                key={item}
                href="#"
                className="text-[11px] text-white/90 transition-colors hover:text-[#7C83FF] sm:text-xs lg:text-[11px]"
              >
                {item}
              </a>
            )
          )}
        </div>
      </div>
    </footer>
  );
}

export default PageFooter;
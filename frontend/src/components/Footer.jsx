const footerGroups = [
  {
    title: "Explore",
    links: [
      "Explore Jobs",
      "Popular Categories",
      "Recommended Jobs",
      "Saved Jobs",
    ],
  },
  {
    title: "For Users",
    links: ["Post a Job", "My Activity", "Profile", "Messages"],
  },
  {
    title: "Support",
    links: ["Help Center", "Contact Us", "FAQ", "Report an Issue"],
  },
];

const socialLinks = [
  { icon: "◎", label: "@workly.idn.id" },
  { icon: "in", label: "Workly IDN" },
  { icon: "𝕏", label: "@workly_idn" },
];

const policyLinks = [
  "Privacy Policy",
  "Terms of Service",
  "Cookie Policy",
];

function Footer() {
  return (
    <footer className="relative isolate w-full overflow-hidden bg-[#010133] text-white">
      {/* LEFT GLOW */}
      <img
        src="/images/workly-glow.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -left-[220px] top-1/3 -z-10 w-[380px] -translate-y-1/2 rotate-90 opacity-50 blur-[2px] sm:-left-[280px] sm:top-1/2 sm:w-[500px] lg:-left-[340px] lg:w-[620px] lg:opacity-60"
      />

      {/* RIGHT GLOW */}
      <img
        src="/images/workly-glow.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-[220px] bottom-0 -z-10 w-[380px] opacity-50 blur-[2px] sm:-right-[280px] sm:top-1/2 sm:bottom-auto sm:w-[500px] sm:-translate-y-1/2 lg:-right-[340px] lg:w-[620px] lg:opacity-60"
      />

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-10 sm:px-8 sm:pt-12 md:px-12 md:pb-10 md:pt-14 lg:px-[7.3%]">
        <div className="flex flex-col justify-between gap-9 sm:gap-11 lg:flex-row lg:gap-16">
          {/* BRAND */}
          <div className="max-w-[400px]">
            <a href="#home" className="inline-block">
              <img
                src="/images/logos/logo-white.png"
                alt="Workly"
                className="h-auto w-[124px] object-contain sm:w-[140px] lg:w-[150px]"
              />
            </a>

            <h3 className="mt-4 text-sm font-semibold tracking-wide sm:mt-5 sm:text-base">
              Find opportunities. Share opportunities.
            </h3>

            <p className="mt-1.5 max-w-[370px] text-xs leading-5 text-white/85 sm:mt-2 sm:leading-6 sm:text-sm">
              A platform to discover jobs, connect with talent, and create new
              opportunities.
            </p>

            {/* SOCIAL MEDIA */}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5 sm:mt-3.5 sm:flex-col sm:gap-2.5">
              {socialLinks.map((social) => (
                <div
                  key={social.label}
                  className="flex items-center gap-2 text-[11px] text-white/90 sm:gap-2.5 sm:text-xs"
                >
                  <span className="flex w-3.5 items-center justify-center text-[11px] font-bold">
                    {social.icon}
                  </span>
                  <span>{social.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* NAVIGATION */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 sm:gap-x-10 sm:gap-y-8 md:gap-x-12 lg:gap-x-16">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h4 className="mb-3.5 text-xs font-semibold text-white sm:mb-5 sm:text-sm">
                  {group.title}
                </h4>

                <ul className="flex flex-col gap-2.5 sm:gap-3.5 lg:gap-4">
                  {group.links.map((link) => (
                    <li key={link}>
                      <a
                        href="/register"
                        className="text-[11px] text-white/85 transition-colors duration-200 hover:text-[#7C83FF] sm:text-xs"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* COPYRIGHT AND POLICIES */}
        <div className="mt-9 flex flex-col gap-3 border-t border-white/10 pt-5 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:pt-6 lg:mt-14 lg:justify-start lg:border-t-0 lg:pt-0">
          <p className="text-[11px] font-semibold text-white sm:text-xs">
            © 2026 Workly. All rights reserved.
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {policyLinks.map((link) => (
              <a
                key={link}
                href="#"
                className="text-[10px] text-white/80 transition-colors hover:text-white sm:text-[11px]"
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
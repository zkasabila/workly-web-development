import { Link } from "react-router-dom";
import { Sparkles, Folder, BriefcaseBusiness, ChevronRight } from "lucide-react";

const profileActions = [
  {
    title: "Add Your Skills",
    description: "Show what you can do and get better job matches.",
    icon: Sparkles,
    link: "/profile",
  },
  {
    title: "Add Your Portfolio",
    description: "Showcase your work and let your skills speak.",
    icon: Folder,
    link: "/profile",
  },
  {
    title: "Add Your Experience",
    description: "Tell people what you've worked on and learned.",
    icon: BriefcaseBusiness,
    link: "/profile",
  },
];

function CompleteYourProfile() {
  return (
    <section className="relative overflow-hidden bg-[#010133] px-4 py-12 text-white sm:px-8 sm:py-16 md:px-12 lg:px-[7.2%] lg:py-[100px]">
      {/* CONTENT */}
      <div className="relative z-10 mx-auto max-w-[1500px]">
        {/* SECTION HEADER */}
        <div className="mb-10 flex flex-col items-start justify-between gap-5 sm:mb-12 sm:gap-6 lg:mb-16 lg:flex-row lg:items-start">
          <div className="max-w-[850px]">
            <h2 className="text-xl font-bold sm:text-2xl md:text-3xl lg:text-[36px]">
              Complete Your Profile
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-white sm:mt-4 sm:text-base md:text-xl lg:text-[25px]">
              Add more details about your skills, experience, and interest to
              get better job matches and more relevant opportunities.
            </p>
          </div>

          <Link
            to="/profile"
            className="flex h-[42px] w-full shrink-0 items-center justify-center rounded-xl border border-white px-6 text-xs font-medium text-white transition duration-300 hover:bg-white hover:text-[#010133] sm:h-[44px] sm:w-auto sm:min-w-[175px] sm:text-sm lg:h-[46px] lg:w-[198px]"
          >
            View Profile
          </Link>
        </div>

        {/* PROFILE ACTION CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {profileActions.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                to={item.link}
                className="group flex min-h-[84px] items-center gap-3.5 rounded-[16px] border border-white/40 bg-white/15 px-4 py-4 shadow-[0_0_22px_rgba(145,151,255,0.35)] backdrop-blur-md transition duration-300 hover:border-white hover:bg-white/25 hover:shadow-[0_0_30px_rgba(145,151,255,0.55)] sm:min-h-[96px] sm:gap-4 sm:rounded-[20px] sm:px-5 sm:py-5 lg:min-h-[100px] lg:gap-5 lg:px-6"
              >
                {/* ICON */}
                <Icon
                  strokeWidth={2.5}
                  className="h-7 w-7 shrink-0 text-white sm:h-8 sm:w-8 lg:h-[38px] lg:w-[38px]"
                  fill={item.title === "Add Your Skills" ? "white" : "none"}
                />

                {/* TEXT */}
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold sm:text-base lg:text-[19px]">
                    {item.title}
                  </h3>

                  <p className="mt-0.5 text-[11px] leading-relaxed text-white sm:mt-1 sm:text-xs lg:text-[13px]">
                    {item.description}
                  </p>
                </div>

                {/* ARROW */}
                <ChevronRight
                  strokeWidth={2}
                  className="h-5 w-5 shrink-0 text-white transition-transform duration-300 group-hover:translate-x-1 sm:h-6 sm:w-6"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CompleteYourProfile;
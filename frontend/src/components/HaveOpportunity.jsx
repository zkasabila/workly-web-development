import uiUxImage from "../assets/images/jobs/ui-ux-designer.jpg";

const steps = [
  {
    number: "1",
    title: "Post Easily",
    description: "Create and publish your job in a few simple steps.",
  },
  {
    number: "2",
    title: "Find the Right Skills",
    description: "Reach people based on the skills you need.",
  },
  {
    number: "3",
    title: "Connect Directly",
    description: "Review applicants and start a conversation.",
  },
];

function HaveOpportunity() {
  return (
    <section
      id="post-job"
      className="w-full bg-[#F5F6FF] px-4 py-12 text-[#010133] sm:px-8 sm:py-16 md:px-12 lg:px-[7%] lg:py-24"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-8 sm:gap-10 lg:grid-cols-2 lg:gap-16">
        {/* LEFT CONTENT */}
        <div>
          <h2 className="text-xl font-bold text-[#0010FF] sm:text-2xl md:text-[30px] lg:text-[32px]">
            Have an Opportunity to Share?
          </h2>

          <p className="mt-1.5 text-xs text-[#0010FF] sm:mt-2 sm:text-sm md:text-base">
            Post a job and connect with people who have the skills you need.
          </p>

          {/* STEPS */}
          <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5 lg:mt-9 lg:space-y-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="flex items-start gap-3 sm:gap-4"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0010FF] text-sm font-bold text-white sm:h-9 sm:w-9 sm:text-base lg:h-10 lg:w-10 lg:text-lg">
                  {step.number}
                </div>

                <div className="pt-0.5">
                  <h3 className="text-sm font-bold text-[#010133] sm:text-base lg:text-lg">
                    {step.title}
                  </h3>

                  <p className="mt-0.5 text-xs text-[#33334D] sm:mt-1 sm:text-sm lg:text-base">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* POST JOB BUTTON */}
          <a
            href="/register"
            className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#0010FF] px-6 text-xs font-semibold text-white transition hover:bg-[#4E59FF] sm:mt-8 sm:h-11 sm:w-auto sm:min-w-[150px] sm:px-7 sm:text-sm"
          >
            Post a Job
          </a>
        </div>

        {/* RIGHT IMAGE CARD */}
        <div className="relative mx-auto h-[250px] w-full max-w-[580px] overflow-hidden rounded-2xl shadow-lg sm:h-[320px] md:h-[360px] lg:h-[400px]">
          <img
            src={uiUxImage}
            alt="Graphic designer working at a computer"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* DARK OVERLAY */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

          {/* JOB INFORMATION */}
          <div className="absolute bottom-5 left-4 right-4 text-white sm:bottom-7 sm:left-6 sm:right-6 md:bottom-8 md:left-8 md:right-8 lg:bottom-9">
            <p className="text-[11px] font-medium text-white/80 sm:text-xs md:text-sm">
              #Design #Adobe #Creative
            </p>

            <h3 className="mt-1.5 text-xl font-bold sm:mt-2 sm:text-2xl md:text-3xl">
              Graphic Designer
            </h3>

            <p className="mt-0.5 text-xs sm:mt-1 sm:text-sm md:text-base">
              Hybrid · Freelance
            </p>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 sm:mt-5 sm:gap-4">
              <span className="rounded-lg bg-[#FF7700] px-4 py-1.5 text-[11px] font-bold text-white sm:px-5 sm:py-2 sm:text-xs md:text-sm">
                Rp2–4M
              </span>

              <a
                href="/register"
                className="flex h-9 min-w-[115px] items-center justify-center rounded-lg bg-[#0010FF] px-4 text-xs font-semibold text-white transition hover:bg-[#4E59FF] sm:h-10 sm:min-w-[140px] sm:px-5 sm:text-sm md:min-w-[160px]"
              >
                Post a Job
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HaveOpportunity;
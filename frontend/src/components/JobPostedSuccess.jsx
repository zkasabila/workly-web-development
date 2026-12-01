import { useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import PageFooter from "./PageFooter";

function JobPostedSuccess() {
  const navigate = useNavigate();

  return (
    <main className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#010133]">
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute left-0 top-0 h-[500px] w-full bg-no-repeat"
        style={{
          backgroundImage: "url('/images/workly-glow.png')",
          backgroundPosition: "left -180px top -180px",
          backgroundSize: "700px auto",
        }}
      />

      {/* Navbar */}
      <div className="relative z-20">
        <Navbar isLoggedIn={true} />
      </div>

      {/* Success Content */}
      <section className="relative z-10 mt-[78px] flex flex-1 flex-col rounded-t-[26px] bg-[#F5F6FF] px-4 pb-6 pt-7 text-[#101018] sm:mt-[85px] sm:rounded-t-[32px] sm:px-8 sm:pt-8 md:px-12 lg:mt-[90px] lg:rounded-t-[36px] lg:px-[5.5%] lg:pt-9">
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
          {/* Page Heading */}
          <div className="px-0.5 sm:px-1">
            <h1 className="text-xl font-bold sm:text-2xl md:text-[28px]">
              Post a Job
            </h1>
            <p className="mt-1.5 text-xs text-[#75819A] sm:mt-2 sm:text-sm md:text-base">
              Find the right talent for your team. Fill in the details below
              to create a new job posting.
            </p>
          </div>

          {/* Success Message */}
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center sm:py-10 lg:pb-8 lg:pt-6">
            {/* Success Illustration */}
            <div className="relative flex h-[220px] w-[260px] items-center justify-center sm:h-[250px] sm:w-[290px] lg:h-[260px] lg:w-[300px]">
              <div className="absolute h-[185px] w-[185px] rounded-full bg-[#E8E9FF] sm:h-[210px] sm:w-[210px] lg:h-[220px] lg:w-[220px]" />

              <div className="relative flex h-[160px] w-[132px] -rotate-6 flex-col items-center rounded-[20px] border border-[#D7D9FF] bg-white p-4 shadow-[6px_8px_0_#626BFF] sm:h-[180px] sm:w-[148px] sm:rounded-[22px] sm:p-5 sm:shadow-[8px_10px_0_#626BFF] lg:h-[190px] lg:w-[155px]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8580F6] text-white sm:h-12 sm:w-12">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5 sm:h-[27px] sm:w-[27px]"
                  >
                    <rect x="3" y="7" width="18" height="13" rx="2" />
                    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <path d="M3 12h18M10 12v2h4v-2" />
                  </svg>
                </div>

                <div className="mt-3.5 h-2 w-full rounded-full bg-[#C9C8FF] sm:mt-4" />
                <div className="mt-2 h-2 w-3/4 self-start rounded-full bg-[#C9C8FF]" />
                <div className="mt-3.5 h-2 w-full rounded-full bg-[#D8D8FF] sm:mt-4" />
                <div className="mt-2 h-2 w-2/3 self-start rounded-full bg-[#D8D8FF]" />
                <div className="mt-3.5 flex w-full gap-1.5 sm:mt-4 sm:gap-2">
                  <div className="h-4 w-10 rounded-full bg-[#A6A1FF] sm:h-5 sm:w-12" />
                  <div className="h-4 w-10 rounded-full bg-[#A6A1FF] sm:h-5 sm:w-12" />
                </div>
              </div>

              {/* Check Icon */}
              <div className="absolute right-[22px] top-[78px] flex h-[74px] w-[74px] items-center justify-center rounded-full border-[4px] border-white bg-[#43B98C] text-white shadow-lg sm:right-[28px] sm:top-[90px] sm:h-[84px] sm:w-[84px] sm:border-[5px] lg:right-[30px] lg:top-[95px] lg:h-[88px] lg:w-[88px]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-10 w-10 sm:h-12 sm:w-12"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </div>

              {/* Decorative Elements */}
              <span className="absolute left-4 top-10 text-3xl text-[#7955F5] sm:left-5 sm:top-12 sm:text-4xl">
                ✦
              </span>
              <span className="absolute right-2 top-6 text-2xl text-[#5685FF] sm:top-7 sm:text-3xl">
                〰
              </span>
              <span className="absolute bottom-8 left-6 text-3xl text-[#5685FF] sm:bottom-10 sm:left-7 sm:text-4xl">
                〰
              </span>
              <span className="absolute bottom-10 right-3 text-xl text-[#29B99B] sm:bottom-12 sm:text-2xl">
                ✦
              </span>
            </div>

            <h2 className="mt-2 text-xl font-bold sm:text-2xl md:text-[30px]">
              Job Posted Successfully!
            </h2>

            <p className="mt-2 max-w-[320px] text-xs leading-5 text-[#75819A] sm:max-w-[390px] sm:text-sm sm:leading-6 md:text-base">
              Your job posting has been published and is now visible to
              potential candidates.
            </p>

            <button
              type="button"
              onClick={() => navigate("/post-job")}
              className="mt-5 flex h-[48px] w-full max-w-[260px] cursor-pointer items-center justify-center rounded-xl bg-[#2865F5] px-7 text-xs font-semibold text-white transition hover:bg-[#174FE0] sm:h-[56px] sm:w-auto sm:max-w-none sm:min-w-[208px] sm:px-8 sm:text-sm lg:h-[60px]"
            >
              View Job Post
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mx-auto mt-6 w-full max-w-[1440px] sm:mt-8">
          <PageFooter />
        </div>
      </section>
    </main>
  );
}

export default JobPostedSuccess;
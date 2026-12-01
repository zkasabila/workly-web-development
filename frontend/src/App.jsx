import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";

// Shared Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Messages from "./components/Messages";

// Home Before Login
import Hero from "./components/Hero";
import Opportunities from "./components/HomeSections";
import HowItWorks from "./components/HowItWorks";
import HaveOpportunity from "./components/HaveOpportunity";
import ExploreCategory from "./components/ExploreCategory";

// Authentication
import Login from "./components/Login";
import Register from "./components/Register";
import VerifyEmail from "./components/VerifyEmail";

// Home After Login
import WelcomeSection from "./components/WelcomeSection";
import ActivitySummary from "./components/ActivitySummary";
import OpportunitiesForYou from "./components/OpportunitiesForYou";
import CompleteYourProfile from "./components/CompleteYourProfile";

// Explore Jobs
import ExploreJobs from "./components/ExploreJobs";
import JobDetail from "./components/JobDetail";

// Post a Job
import MyJobPosts from "./components/MyJobPosts";
import CompanyStep from "./components/CompanyStep";
import JobDetailsStep from "./components/JobDetailsStep";
import ReviewStep from "./components/ReviewStep";
import JobPostedSuccess from "./components/JobPostedSuccess";
import JobPostDetails from "./components/JobPostDetails";
import ApplicantDetail from "./components/ApplicantDetail";

// Activity
import Activity from "./components/Activity";

// Notifications
import Notifications from "./components/Notifications";

// Profile
import Profile from "./components/Profile";

// HOME BEFORE LOGIN
function HomeBeforeLogin() {
  return (
    <main
      id="home"
      className="relative min-h-screen overflow-hidden bg-[#010133]"
    >
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute left-0 top-0 z-0 h-[950px] w-full bg-no-repeat"
        style={{
          backgroundImage: "url('/images/workly-glow.png')",
          backgroundPosition: "left -180px",
          backgroundSize: "900px auto",
        }}
      />

      <div className="relative z-10">
        <Navbar />

        <div data-aos="fade-up">
          <Hero />
        </div>

        <div data-aos="fade-up" data-aos-delay="80">
          <Opportunities />
        </div>

        <div data-aos="fade-up" data-aos-delay="80">
          <HowItWorks />
        </div>

        <div data-aos="zoom-in-up" data-aos-delay="80">
          <HaveOpportunity />
        </div>

        <div data-aos="fade-up" data-aos-delay="80">
          <ExploreCategory />
        </div>

        <Footer />
      </div>
    </main>
  );
}

// HOME AFTER LOGIN
function HomeAfterLogin() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#010133]">
      {/* Background Glow */}
      <div
        className="pointer-events-none absolute left-0 top-0 z-0 h-[950px] w-full bg-no-repeat"
        style={{
          backgroundImage:
            "url('/images/workly-glow.png'), url('/images/workly-glow.png')",
          backgroundPosition:
            "left -180px top -180px, right -180px bottom -180px",
          backgroundSize: "700px auto, 700px auto",
          backgroundRepeat: "no-repeat, no-repeat",
        }}
      />

      <div className="relative z-10">
        <Navbar isLoggedIn={true} />

        <div data-aos="fade-up">
          <WelcomeSection />
        </div>

        <div data-aos="fade-up" data-aos-delay="100">
          <ActivitySummary />
        </div>

        <div data-aos="fade-up" data-aos-delay="80">
          <OpportunitiesForYou />
        </div>

        <div data-aos="zoom-in-up" data-aos-delay="80">
          <CompleteYourProfile />
        </div>

        <div data-aos="fade-up" data-aos-delay="80">
          <ExploreCategory />
        </div>

        <Footer />
      </div>
    </main>
  );
}

// PLACEHOLDER PAGE
function PlaceholderPage({ title }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#010133] px-6 text-center text-white">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-3 text-white/70">
          Halaman ini sedang dalam proses pengembangan.
        </p>
      </div>
    </main>
  );
}

// MAIN ROUTES
function App() {
  const location = useLocation();

  // Inisialisasi AOS sekali saat aplikasi dimuat
  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
    });
  }, []);

  // Scroll ke atas & refresh posisi AOS setiap kali pindah rute
  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      AOS.refresh();
    }, 100);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <Routes>
      {/* Home Before Login */}
      <Route path="/" element={<HomeBeforeLogin />} />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Home After Login */}
      <Route path="/home" element={<HomeAfterLogin />} />

      <Route path="/messages" element={<Messages />} />
      <Route path="/messages/:applicationId" element={<Messages />} />

      {/* Explore Jobs */}
      <Route path="/jobs" element={<ExploreJobs />} />
      <Route path="/jobs/:id" element={<JobDetail />} />

      {/* Post a Job */}
      <Route path="/post-job" element={<MyJobPosts />} />
      <Route
        path="/post-job/create/company"
        element={<CompanyStep />}
      />
      <Route
        path="/post-job/create/details"
        element={<JobDetailsStep />}
      />
      <Route
        path="/post-job/create/review"
        element={<ReviewStep />}
      />
      <Route
        path="/post-job/success"
        element={<JobPostedSuccess />}
      />
      <Route
        path="/post-job/:id"
        element={<JobPostDetails />}
      />
      <Route
        path="/post-job/:id/applicant/:applicantId"
        element={<ApplicantDetail />}
      />

      {/* Activity */}
      <Route path="/activity" element={<Activity />} />

      {/* Notifications */}
      <Route
        path="/notifications"
        element={<Notifications />}
      />

      {/* Profile */}
      <Route
        path="/profile"
        element={<Profile />}
      />

      {/* 404 */}
      <Route
        path="*"
        element={<PlaceholderPage title="404 - Page Not Found" />}
      />
    </Routes>
  );
}

export default App;
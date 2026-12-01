import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const categories = [
  {
    icon: "🎨",
    title: "Design & Creative",
    description: "Create visuals, interfaces, and creative experiences.",
  },
  {
    icon: "💻",
    title: "Development & Tech",
    description: "Build websites, apps, and digital solutions.",
  },
  {
    icon: "📱",
    title: "Marketing & Social Media",
    description: "Grow brands through content & campaigns.",
  },
  {
    icon: "✍️",
    title: "Writing & Translation",
    description: "Create engaging content and translation.",
  },
  {
    icon: "📊",
    title: "Business & Data",
    description: "Turn data and ideas into smarter business decisions.",
  },
  {
    icon: "🎥",
    title: "Media & Video",
    description: "Create videos, photos, and engaging digital content.",
  },
  {
    icon: "👩‍🏫",
    title: "Education & Tutoring",
    description: "Teaching, mentoring, and tutoring.",
  },
  {
    icon: "🎪",
    title: "Events & Hospitality",
    description: "Plan events & create memorable experiences.",
  },
];

function ExploreCategory() {
  const sliderRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const container = sliderRef.current;
    if (!container) return;

    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 0) return;

    const progress = container.scrollLeft / maxScroll;
    const index = Math.round(progress * (categories.length - 1));
    setActiveIndex(index);
  };

  const scrollByCard = (direction) => {
    const container = sliderRef.current;
    if (!container) return;

    const cardWidth = container.firstElementChild?.clientWidth || 240;
    container.scrollBy({
      left: direction * (cardWidth + 16),
      behavior: "smooth",
    });
  };

  const scrollToIndex = (index) => {
    const container = sliderRef.current;
    if (!container) return;

    const maxScroll = container.scrollWidth - container.clientWidth;
    const targetLeft = (maxScroll / (categories.length - 1)) * index;

    container.scrollTo({
      left: targetLeft,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="categories"
      className="w-full bg-[#F5F6FF] py-12 text-[#010133] sm:py-16 lg:px-[7%] lg:py-20"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* SECTION HEADING */}
        <div className="px-4 text-center sm:px-8 md:px-12 lg:px-0">
          <h2 className="text-xl font-bold text-[#0010FF] sm:text-2xl md:text-[28px] lg:text-[30px]">
            Explore by Category
          </h2>

          <p className="mt-2 text-xs text-[#0010FF] sm:mt-3 sm:text-sm md:text-base lg:text-[18px]">
            Find opportunities that match your skills and interests.
          </p>
        </div>

        {/* CAROUSEL WRAPPER (Mobile & Tablet) + GRID (Desktop) */}
        <div className="relative mx-auto mt-8 max-w-[1200px] sm:mt-10 lg:mt-12">
          {/* TOMBOL NAVIGASI KIRI (Tablet) */}
          <button
            type="button"
            aria-label="Previous category"
            onClick={() => scrollByCard(-1)}
            className="absolute left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C7CBFF] bg-white/95 text-[#0010FF] shadow-md transition hover:bg-[#0010FF] hover:text-white sm:flex lg:hidden"
          >
            <ChevronLeft size={18} />
          </button>

          {/* TRACK KARTU */}
          <div
            ref={sliderRef}
            onScroll={handleScroll}
            className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-8 md:px-12 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:px-0 lg:pb-0"
          >
            {categories.map((category) => (
              <a
                key={category.title}
                href="/register"
                className="flex min-h-[155px] w-[215px] shrink-0 snap-start flex-col rounded-[14px] bg-[#E3E4FF] p-4 transition duration-300 hover:-translate-y-1 hover:bg-[#D9DBFF] hover:shadow-[0_8px_20px_rgba(1,1,51,0.14)] sm:min-h-[175px] sm:w-[240px] sm:rounded-[15px] sm:p-5 lg:min-h-[190px] lg:w-auto lg:p-6"
              >
                {/* CATEGORY ICON */}
                <span className="text-2xl leading-none sm:text-[28px] lg:text-[30px]">
                  {category.icon}
                </span>

                {/* CATEGORY TITLE */}
                <h3 className="mt-3 text-sm font-bold leading-[1.3] text-[#333344] sm:mt-4 sm:text-[15px] lg:text-[17px]">
                  {category.title}
                </h3>

                {/* CATEGORY DESCRIPTION */}
                <p className="mt-1.5 text-[11px] leading-[1.5] text-[#55556D] sm:mt-2 sm:text-xs lg:text-[13px]">
                  {category.description}
                </p>
              </a>
            ))}
          </div>

          {/* TOMBOL NAVIGASI KANAN (Tablet) */}
          <button
            type="button"
            aria-label="Next category"
            onClick={() => scrollByCard(1)}
            className="absolute right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C7CBFF] bg-white/95 text-[#0010FF] shadow-md transition hover:bg-[#0010FF] hover:text-white sm:flex lg:hidden"
          >
            <ChevronRight size={18} />
          </button>

          {/* DOT INDICATORS (Mobile & Tablet) */}
          <div className="mt-4 flex items-center justify-center gap-1.5 lg:hidden">
            {categories.map((category, index) => (
              <button
                key={category.title}
                type="button"
                aria-label={`Go to ${category.title}`}
                onClick={() => scrollToIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeIndex === index
                    ? "w-5 bg-[#0010FF]"
                    : "w-1.5 bg-[#BFC4FF] hover:bg-[#7A84FF]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ExploreCategory;
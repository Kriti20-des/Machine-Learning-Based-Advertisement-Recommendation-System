import { useEffect, useState, useRef } from "react";
import Navbar from '../../components/Navbar';
import UserProfileCard from '../../components/home/UserProfileCard';
import QuickAccessSection from '../../components/home/QuickAccessSection';
import CreatePostCard from '../../components/home/CreatePostCard';
import Feed from '../../components/home/Feed';
import RightSidebar from '../../components/home/RightSidebar';
import { useApp } from '../../context/AppContext';
import AdCard from "../../components/home/AdCard";
import api from "../../services/api";

function HomePage() {
  const adsFetched = useRef(false);
  const [isLoading, setIsLoading] = useState(true);
  const [ads, setAds] = useState(() => {
    const cached = sessionStorage.getItem("ads");
    return cached ? JSON.parse(cached) : [];
  });
  const [topAd, setTopAd] = useState(() => {
    const cached = sessionStorage.getItem("ads");

    if (cached) {
      const ads = JSON.parse(cached);

      if (ads.length > 0) {
        return ads[Math.floor(Math.random() * ads.length)];
      }
    }

    return null;
  });

  const { isDark } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);

    const fetchAds = async () => {
      try {
        const response = await api.get("/ads/for-me");

        const loadedAds = response.data || [];
        console.log("HomePage Ads:", loadedAds);

        setAds(loadedAds);
        sessionStorage.setItem("ads", JSON.stringify(loadedAds));

        // ✅ Always set the top ad
        if (loadedAds.length > 0) {
          const randomIndex = Math.floor(Math.random() * loadedAds.length);
          setTopAd(loadedAds[randomIndex]);
        }
      } catch (error) {
          console.error("Failed to load advertisements", error);

          // ✅ If backend request fails, use cached ads
          const cachedAds = JSON.parse(sessionStorage.getItem("ads") || "[]");

          if (cachedAds.length > 0) {
            setAds(cachedAds);

            const randomIndex = Math.floor(Math.random() * cachedAds.length);
            setTopAd(cachedAds[randomIndex]);
          }
        }
    };

    if (adsFetched.current) {
      return;
  
    }

    adsFetched.current = true;

    fetchAds();

    return () => clearTimeout(timer);
  }, []);

  const pageBgClass = isDark
    ? "bg-[#121212] text-white"
    : "bg-[#f5f5f7] text-[#111827]";

  const skeletonBgClass = isDark
    ? "bg-gray-800"
    : "bg-slate-200";

  return (
    <div className={`min-h-screen transition-colors duration-200 ${pageBgClass}`}>
      <Navbar />

      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_300px] lg:grid-cols-[280px_1fr_300px] gap-6">

          {/* Left Sidebar */}
          <aside className="hidden lg:block space-y-6">
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className={`h-64 rounded-[28px] ${skeletonBgClass}`} />
                <div className={`h-48 rounded-[28px] ${skeletonBgClass}`} />
              </div>
            ) : (
              <>
                <UserProfileCard />
                <QuickAccessSection />
              </>
            )}
          </aside>

          {/* Center Feed */}
          <main className="space-y-6">
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className={`h-40 rounded-[28px] ${skeletonBgClass}`} />
                <div className={`h-96 rounded-[28px] ${skeletonBgClass}`} />
                <div className={`h-96 rounded-[28px] ${skeletonBgClass}`} />
              </div>
            ) : (
              <>
                <CreatePostCard />

                {topAd && (
                  <AdCard ad={topAd} />
                )}

                {/* Pass ads to Feed */}
                <Feed ads={ads} />
              </>
            )}
          </main>

          {/* Right Sidebar */}
          <aside className="hidden md:block space-y-6">
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
              <div className={`h-64 rounded-[28px] ${skeletonBgClass}`} />
              <div className={`h-64 rounded-[28px] ${skeletonBgClass}`} />
              <div className={`h-64 rounded-[28px] ${skeletonBgClass}`} />
              </div>
            ) : (
              <RightSidebar ads={ads} />
            )}
          </aside>

        </div>
      </div>
    </div>
  );
}

export default HomePage;
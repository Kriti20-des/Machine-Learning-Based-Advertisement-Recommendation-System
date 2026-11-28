import { useState, useEffect } from 'react';
import { Megaphone, BarChart3, Target, TrendingUp } from "lucide-react";
import api from "../services/api";
// 🌐 Import Global App Context safely
import { useApp } from "../context/AppContext";
import AdvertisementLanding from "./advertisement/AdvertisementLanding";

export default function AdvertisementCenter() {
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);

  // Consume global app context
  const { isDark } = useApp();

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const res = await api.get("/subscriptions/me");
      setSubscription(res.data);
    } catch (err) {
      console.error("Failed to load subscription", err);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  };

  // Exact synchronized tokens matching JobsPage, QuickAccessSection and UserProfileCard standards
  const bgClass = isDark ? 'bg-[#121212] text-white' : 'bg-[#f5f5f7] text-slate-900';
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const borderDividerClass = isDark ? 'border-gray-700' : 'border-slate-200';
  const actionBtnClass = isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-[#0B1736] hover:bg-slate-800 text-white';
  const bannerBgClass = isDark ? 'bg-gray-800/60 border border-gray-700' : 'bg-slate-50 border border-slate-200';

  if (loading) {
    return (
      <div className={`min-h-screen font-sans antialiased flex justify-center items-center h-[80vh] ${bgClass}`}>
        <div className={`text-xs font-semibold ${subTextClass}`}>
          Loading Advertisement Center...
        </div>
      </div>
    );
  }

  // User has an active subscription
   if (subscription && subscription.status === "active") {
      return <AdvertisementLanding />;
   }
  

  // User has no subscription
  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${bgClass}`}>
      <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className={`rounded-[32px] border shadow-sm p-8 sm:p-10 transition-colors duration-200 ${cardBgClass}`}>

          <div className="flex items-center gap-4 mb-8">
            <div className={`p-4 rounded-full ${isDark ? 'bg-gray-800 text-cyan-400' : 'bg-blue-50 text-[#0B1736]'}`}>
              <Megaphone className="w-9 h-9" />
            </div>

            <div>
              <h1 className={`text-2xl sm:text-3xl font-extrabold ${headingClass}`}>
                Advertise on IdeactraConnect
              </h1>

              <p className={`text-sm font-medium mt-1.5 ${subTextClass}`}>
                Reach professionals, promote your products and grow your business.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5 mb-10">

            <div className={`border rounded-[20px] p-5 transition ${cardBgClass}`}>
              <Target className={`mb-3 ${isDark ? 'text-cyan-400' : 'text-[#0B1736]'}`} size={26} />
              <h3 className={`font-bold text-base ${headingClass}`}>
                Reach the Right Audience
              </h3>
              <p className={`text-xs mt-1.5 leading-relaxed font-medium ${subTextClass}`}>
                Show advertisements to users who are most interested in your products.
              </p>
            </div>

            <div className={`border rounded-[20px] p-5 transition ${cardBgClass}`}>
              <TrendingUp className="text-emerald-500 mb-3" size={26} />
              <h3 className={`font-bold text-base ${headingClass}`}>
                Increase Brand Visibility
              </h3>
              <p className={`text-xs mt-1.5 leading-relaxed font-medium ${subTextClass}`}>
                Build awareness by promoting your brand across the platform.
              </p>
            </div>

            <div className={`border rounded-[20px] p-5 transition ${cardBgClass}`}>
              <BarChart3 className="text-purple-500 mb-3" size={26} />
              <h3 className={`font-bold text-base ${headingClass}`}>
                Campaign Analytics
              </h3>
              <p className={`text-xs mt-1.5 leading-relaxed font-medium ${subTextClass}`}>
                Track impressions, clicks and campaign performance from your dashboard.
              </p>
            </div>

            <div className={`border rounded-[20px] p-5 transition ${cardBgClass}`}>
              <Megaphone className="text-amber-500 mb-3" size={26} />
              <h3 className={`font-bold text-base ${headingClass}`}>
                Easy Advertisement Management
              </h3>
              <p className={`text-xs mt-1.5 leading-relaxed font-medium ${subTextClass}`}>
                Create, edit and manage all your advertisements in one place.
              </p>
            </div>

          </div>

          <div className={`rounded-[24px] p-8 text-center ${bannerBgClass}`}>

            <h2 className={`text-xl font-extrabold mb-2.5 ${headingClass}`}>
              Purchase Advertisement Plan
            </h2>

            <p className={`text-xs font-medium mb-6 max-w-lg mx-auto leading-relaxed ${subTextClass}`}>
              Start advertising on IdeactraConnect by purchasing an advertisement subscription plan.
            </p>

            <button
              type="button"
              onClick={() =>
                alert(
                  "Payment integration coming soon.\n\nYour backend subscription APIs are already ready."
                )
              }
              className={`rounded-[14px] px-8 py-3 text-sm font-bold shadow-sm transition ${actionBtnClass}`}
            >
              Purchase Advertisement Plan
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}
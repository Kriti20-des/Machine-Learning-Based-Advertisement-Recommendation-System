import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, BarChart2, Search, Eye } from "lucide-react";
import api from "../../services/api";
// 🌐 Import Global App Context safely
import { useApp } from "../../context/AppContext";

export default function AnalyticsSummaryCard() {
  const navigate = useNavigate();
  const { isDark } = useApp();
  const [data, setData] = useState(null);

  useEffect(() => {
    // Fetch the overview analytics for the summary card
    api
      .get("/analytics/overview?days=7")
      .then((res) => setData(res.data))
      .catch((err) => console.error("AnalyticsSummaryCard: failed to load", err));
  }, []);

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const itemHoverClass = isDark ? 'hover:bg-gray-800/80 text-gray-200' : 'hover:bg-slate-50 text-slate-900';
  const itemValueClass = isDark ? 'text-white' : 'text-slate-900';
  const dividerClass = isDark ? 'border-gray-700/80' : 'border-slate-100';
  const showAllClass = isDark ? 'text-gray-300 hover:text-white' : 'text-slate-700 hover:text-slate-900';

  return (
    <section className={`rounded-[32px] border p-6 shadow-md sm:p-8 transition-colors duration-200 ${cardBgClass}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h3 className={`text-xl font-semibold ${headingClass}`}>Analytics</h3>
      </div>
      <p className={`flex items-center gap-1 text-xs mb-5 ${subTextClass}`}>
        <Eye className="h-3.5 w-3.5" />
        Private to you
      </p>

      {/* Three metric columns — exactly like LinkedIn */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Profile viewers */}
        <button
          type="button"
          onClick={() => navigate("/analytics/audience")}
          className={`flex items-start gap-3 rounded-xl p-3 text-left transition ${itemHoverClass}`}
        >
          <Users className={`h-5 w-5 mt-0.5 shrink-0 ${subTextClass}`} />
          <div>
            <p className={`text-base font-bold ${itemValueClass}`}>
              {data ? data.profile_viewers.value.toLocaleString() : "—"} profile views
            </p>
            <p className={`text-xs mt-0.5 ${subTextClass}`}>
              Discover who's viewed your profile.
            </p>
          </div>
        </button>

        {/* Post impressions */}
        <button
          type="button"
          onClick={() => navigate("/analytics/content")}
          className={`flex items-start gap-3 rounded-xl p-3 text-left transition ${itemHoverClass}`}
        >
          <BarChart2 className={`h-5 w-5 mt-0.5 shrink-0 ${subTextClass}`} />
          <div>
            <p className={`text-base font-bold ${itemValueClass}`}>
              {data ? data.post_impressions.value.toLocaleString() : "—"} post impressions
            </p>
            <p className={`text-xs mt-0.5 ${subTextClass}`}>
              Check out who's engaging with your posts.
            </p>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Past 7 days</p>
          </div>
        </button>

        {/* Search appearances */}
        <button
          type="button"
          onClick={() => navigate("/analytics")}
          className={`flex items-start gap-3 rounded-xl p-3 text-left transition ${itemHoverClass}`}
        >
          <Search className={`h-5 w-5 mt-0.5 shrink-0 ${subTextClass}`} />
          <div>
            <p className={`text-base font-bold ${itemValueClass}`}>
              {data ? data.search_appearances.value.toLocaleString() : "—"} search appearances
            </p>
            <p className={`text-xs mt-0.5 ${subTextClass}`}>
              See how often you appear in search results.
            </p>
          </div>
        </button>
      </div>

      {/* Divider + Show all link */}
      <div className={`mt-5 border-t pt-4 text-center ${dividerClass}`}>
        <button
          type="button"
          onClick={() => navigate("/analytics")}
          className={`text-sm font-semibold transition ${showAllClass}`}
        >
          Show all →
        </button>
      </div>
    </section>
  );
}
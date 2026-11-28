import Navbar from "../../components/Navbar";
import { useApp } from "../../context/AppContext";
import { useState, useEffect } from "react";
import api from "../../services/api.js";

function InsightSection({ title, isDark, children }) {
  return (
    <section
      className={`rounded-2xl border p-5 shadow-[0_1px_2px_rgba(0,0,0,0.08)] sm:p-6 ${
        isDark
          ? "border-gray-700 bg-[#1b1f23] text-white"
          : "border-slate-200 bg-white text-slate-900"
      }`}
    >
      <h2 className="text-base font-bold">{title}</h2>

      <div className="mt-4">{children}</div>
    </section>
  );
}

function MetricCard({ title, value, isDark }) {
  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        isDark ? "border-gray-700 bg-[#111827]" : "border-slate-200 bg-slate-50"
      }`}
    >
      <p className={`text-sm ${isDark ? "text-gray-400" : "text-slate-500"}`}>
        {title}
      </p>

      <p className="mt-2 text-xl font-bold">{value}</p>
    </div>
  );
}

function PageSkeleton({ isDark }) {
  const skeletonBg = isDark ? "bg-gray-800" : "bg-slate-200";
  return (
    <div className="flex gap-5 animate-pulse">
      <div className="min-w-0 flex-1 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <div className={`h-24 rounded-2xl ${skeletonBg}`} />
          <div className={`h-24 rounded-2xl ${skeletonBg}`} />
          <div className={`h-24 rounded-2xl ${skeletonBg}`} />
          <div className={`h-24 rounded-2xl ${skeletonBg}`} />
        </div>
        <div className={`h-56 rounded-2xl ${skeletonBg}`} />
        <div className={`h-40 rounded-2xl ${skeletonBg}`} />
      </div>
    </div>
  );
}

export default function TalentInsightsPage() {
  const { isDark } = useApp();
  const [summaryData, setSummaryData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const fetchTalentInsights = async () => {
    setIsLoading(true);
    setHasError(false);

    try {
      const [jobRes, demographicsRes] = await Promise.all([
        api.get("/jobs"),
        api.get("/analytics/demographics"),
      ]);
      setSummaryData({
        jobs: jobRes.data,
        demographics: demographicsRes.data,
      });
    } catch (err) {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTalentInsights();
  }, []);

  // Derived values for Summary section
  const totalJobs = summaryData?.jobs?.length ?? 0;

  const totalAudience = summaryData?.demographics?.total ?? 0;

  const topLocation = summaryData?.demographics?.location?.[0]?.label ?? "N/A";

  const topIndustry = summaryData?.demographics?.industry?.[0]?.label ?? "N/A";

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? "bg-[#121212] text-white" : "bg-[#f5f5f7] text-[#111827]"
      }`}
    >
      <Navbar />
      <main className="mx-auto max-w-[1128px] px-4 py-5 sm:px-6">
        <header className="mb-5">
          <h1 className="text-2xl font-bold">Talent Insights</h1>
          <p
            className={`mt-1 text-sm ${isDark ? "text-gray-400" : "text-slate-500"}`}
          >
            Analytics and insights about the talent pool.
          </p>
        </header>

        {isLoading ? (
          <PageSkeleton isDark={isDark} />
        ) : hasError ? (
          <div className="flex justify-center py-12">
            <div
              className={`max-w-md w-full ${isDark ? "border-gray-700 bg-[#111827]" : "border-slate-200 bg-white border"} rounded-2xl p-6 shadow-sm text-center`}
            >
              {/* Optional Alert Icon */}
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-50 text-red-500 mb-4">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>

              <h3
                className={`text-lg font-semibold ${isDark ? "text-white" : "text-slate-800"}`}
              >
                Something went wrong
              </h3>
              <p
                className={`text-sm mt-1 mb-6 ${isDark ? "text-gray-400" : "text-slate-500"}`}
              >
                We couldn't load the talent pool analytics right now.
              </p>

              <button
                onClick={fetchTalentInsights}
                className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-sm font-medium rounded-xl transition-colors duration-150 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <InsightSection title="Summary" isDark={isDark}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <MetricCard
                  title="Open Jobs"
                  value={totalJobs}
                  isDark={isDark}
                />

                <MetricCard
                  title="Total Audience"
                  value={totalAudience}
                  isDark={isDark}
                />

                <MetricCard
                  title="Top Location"
                  value={topLocation}
                  isDark={isDark}
                />

                <MetricCard
                  title="Top Industry"
                  value={topIndustry}
                  isDark={isDark}
                />
              </div>
            </InsightSection>
            <InsightSection title="Candidate Insights" isDark={isDark} />
            <InsightSection title="Hiring Insights" isDark={isDark} />
          </div>
        )}
      </main>
    </div>
  );
}

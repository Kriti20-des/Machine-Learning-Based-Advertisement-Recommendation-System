import {
  BarChart2,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  Info,
  MessageCircle,
  Minus,
  PenSquare,
  Repeat2,
  Search,
  Send,
  ThumbsUp,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Navbar from "../../components/Navbar";
import api from "../../services/api";
import {
  weeklyActivity,
  profileAnalyticsSummary,
  audienceInsights,
  recentActivity,
  quickActions,
} from "../../data/analyticsData";
// 🌐 Import Global App Context safely
import { useApp } from "../../context/AppContext";

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function PageSkeleton({ isDark }) {
  const skeletonBg = isDark ? "bg-gray-800" : "bg-slate-200";
  return (
    <div className="flex gap-5 animate-pulse">
      <div className="hidden w-48 shrink-0 space-y-1 lg:block">
        <div className={`h-9 rounded-2xl ${skeletonBg}`} />
        <div className={`h-9 rounded-2xl ${skeletonBg}`} />
        <div className={`h-9 rounded-2xl ${skeletonBg}`} />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div className={`h-6 w-32 rounded-2xl ${skeletonBg}`} />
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

// ─── Trend badge ──────────────────────────────────────────────────────────────
function TrendBadge({ pct, trend, label = "vs. prior 7 days" }) {
  if (trend === "up")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
        <TrendingUp className="h-3 w-3" />
        {pct}% {label}
      </span>
    );
  if (trend === "down")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-rose-500">
        <TrendingDown className="h-3 w-3" />
        {Math.abs(pct)}% {label}
      </span>
    );
  return (
    <span className="flex items-center gap-1 text-xs font-semibold text-gray-400">
      <Minus className="h-3 w-3" />
      0% {label}
    </span>
  );
}

// ─── Track-performance card ────────────────────────────────────────────────    
function TrackCard({ metric, isDark }) {
  if (!metric) return null;
  const cardBg = isDark ? "bg-gray-800/60 border-gray-700" : "bg-white border-slate-200";
  const titleText = isDark ? "text-white" : "text-slate-900";
  const subText = isDark ? "text-gray-400" : "text-slate-500";

  return (
    <div className={`rounded-2xl border p-3.5 ${cardBg}`}>
      <p className={`text-xl font-bold leading-none ${titleText}`}>
        {metric.value.toLocaleString()}
      </p>
      <p className={`mt-1 text-xs leading-tight ${subText}`}>{metric.sublabel}</p>
      <div className="mt-1.5">
        <TrendBadge pct={metric.change_pct} trend={metric.trend} />
      </div>
    </div>
  );
}

// ─── Custom chart tooltip ─────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label, isDark }) {
  if (active && payload && payload.length) {
    return (
      <div className={`rounded-lg border px-2.5 py-1.5 text-xs shadow-md ${
        isDark ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-slate-200 text-slate-900"
      }`}>
        <p className={`font-semibold ${isDark ? "text-gray-300" : "text-slate-600"}`}>{label}</p>
        <p className="text-teal-500 font-bold">{payload[0].value.toLocaleString()} impressions</p>
      </div>
    );
  }
  return null;
}

// ─── Engagement row ──────────────────────────────────────────────────────────
function EngRow({ icon: Icon, label, value, isDark }) {
  return (
    <div className={`flex items-center justify-between border-b py-2 last:border-0 ${
      isDark ? "border-gray-800" : "border-slate-100"
    }`}>
      <div className="flex items-center gap-2 text-gray-400">
        <Icon className="h-3.5 w-3.5" />
        <span className={`text-sm ${isDark ? "text-gray-300" : "text-slate-600"}`}>{label}</span>
      </div>
      <span className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-800"}`}>{value}</span>
    </div>
  );
}

// ─── Left sidebar nav ─────────────────────────────────────────────────────────
function SideNav({ active, isDark }) {
  const navigate = useNavigate();
  const items = [
    { id: "overview",  label: "Overview",          path: "/analytics" },
    { id: "content",   label: "Content analytics", path: "/analytics/content" },
    { id: "audience",  label: "Audience analytics",path: "/analytics/audience" },
  ];

  return (
    <nav className="hidden lg:block w-48 shrink-0">
      <ul className="space-y-1">
        {items.map((item) => {
          const isActive = active === item.id;
          const activeClass = isDark
            ? "font-bold text-white border-l-[3px] border-blue-500 bg-gray-800/80"
            : "font-bold text-slate-900 border-l-[3px] border-teal-600 bg-slate-50";
          const inactiveClass = isDark
            ? "font-medium text-gray-400 hover:bg-gray-800/50 hover:text-white border-l-[3px] border-transparent"
            : "font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-[3px] border-transparent";

          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => navigate(item.path)}
                className={`w-full rounded-sm px-3 py-2 text-left text-sm transition ${
                  isActive ? activeClass : inactiveClass
                }`}
              >
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// ─── Card wrapper ─────────────────────────────────────────────────────────────
function Card({ children, className = "", isDark }) {
  const cardBg = isDark ? "bg-[#1b1f23] border-gray-700 text-white" : "bg-white border-slate-200 text-slate-900";
  return (
    <div className={`rounded-2xl border shadow-[0_1px_2px_rgba(0,0,0,0.08)] transition-colors ${cardBg} ${className}`}>
      {children}
    </div>
  );
}

// ─── Section title with info icon ────────────────────────────────────────────
function SectionTitle({ children, isDark }) {
  return (
    <div className="flex items-center gap-1.5">
      <h2 className={`text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>{children}</h2>
      <Info className="h-3.5 w-3.5 text-gray-400 cursor-pointer shrink-0" />
    </div>
  );
}

// ─── Overview tab ─────────────────────────────────────────────────────────────
function OverviewTab({ overview, weeklyProgress, navigate, isDark }) {
  if (!overview || !weeklyProgress) return null;

  const subText = isDark ? "text-gray-400" : "text-slate-500";
  const boxBorder = isDark ? "border-gray-700 bg-gray-800/30" : "border-slate-200 bg-white";

  return (
    <div className="space-y-3">
      <h1 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Overview</h1>

      {/* Track performance */}
      <Card isDark={isDark}>
        <div className="px-4 pt-4 pb-1">
          <SectionTitle isDark={isDark}>Track performance</SectionTitle>
          <p className={`mt-0.5 text-xs flex items-center gap-1 ${subText}`}>
            <Eye className="h-3 w-3" /> Private to you
          </p>
        </div>
        <div className="px-4 pb-4 mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <TrackCard metric={overview.post_impressions} isDark={isDark} />
          <TrackCard metric={overview.total_followers} isDark={isDark} />
          <TrackCard metric={overview.profile_viewers} isDark={isDark} />
          <TrackCard metric={overview.search_appearances} isDark={isDark} />
        </div>
      </Card>

      {/* Weekly progress */}
      <Card isDark={isDark}>
        <div className="px-4 pt-4 pb-4">
          <h2 className={`text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Weekly progress</h2>
          <p className={`text-xs mt-0.5 mb-3 ${subText}`}>{overview.week_label}</p>

          <div className="space-y-2.5">
            {/* Posts */}
            <div className={`rounded-2xl border px-4 py-3 ${boxBorder}`}>
              <p className={`text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                {weeklyProgress.posts_this_week} post
                {weeklyProgress.posts_this_week !== 1 ? "s" : ""}
              </p>
              <p className={`text-xs mt-0.5 ${subText}`}>
                Members who post once per week on average see up to 4x more profile views.
              </p>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-blue-500 hover:underline"
              >
                <PenSquare className="h-3 w-3" />
                Start a post
              </button>
            </div>

            {/* Comments */}
            <div className={`rounded-2xl border px-4 py-3 ${boxBorder}`}>
              {weeklyProgress.has_comments ? (
                <>
                  <p className={`text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                    {weeklyProgress.comments_this_week} comment
                    {weeklyProgress.comments_this_week !== 1 ? "s" : ""}
                  </p>
                  <p className={`text-xs mt-0.5 ${subText}`}>
                    Great engagement this week! Keep the momentum going.
                  </p>
                </>
              ) : (
                <>
                  <p className={`text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>No comments yet</p>
                  <p className={`text-xs mt-0.5 ${subText}`}>
                    Members who comment once per week on average see up to 3x more profile views.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-blue-500 hover:underline"
                  >
                    Comment on feed
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── Days filter bar ─────────────────────────────────────────────────────────
const DAY_OPTIONS = [7, 14, 28, 90, 365];

function DaysBar({ days, onChange, isDark }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(days);
  const ref = useState(() => ({ current: null }))[0];

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const pillBtnClass = isDark
    ? "border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700"
    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50";

  const dropDownClass = isDark
    ? "border-gray-700 bg-[#1b1f23] text-white"
    : "border-slate-200 bg-white text-slate-900";

  return (
    <div className="flex items-center justify-between">
      <div className="relative" ref={(el) => (ref.current = el)}>
        <button
          type="button"
          onClick={() => { setPending(days); setOpen(!open); }}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm transition ${pillBtnClass}`}
        >
          {days} days
          <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <div className={`absolute left-0 top-full mt-1 z-50 w-52 rounded-2xl border shadow-lg overflow-hidden ${dropDownClass}`}>
            <div className="py-1">
              {DAY_OPTIONS.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center justify-between px-4 py-2.5 cursor-pointer ${
                    isDark ? "hover:bg-gray-800" : "hover:bg-slate-50"
                  }`}
                >
                  <span className="text-sm">{opt} days</span>
                  <input
                    type="radio"
                    name="days"
                    checked={pending === opt}
                    onChange={() => setPending(opt)}
                    className="accent-blue-500 h-4 w-4"
                  />
                </label>
              ))}
            </div>
            <div className={`px-4 py-3 border-t ${isDark ? "border-gray-800" : "border-slate-100"}`}>
              <button
                type="button"
                onClick={() => { onChange(pending); setOpen(false); }}
                className="w-full rounded-full bg-blue-600 py-1.5 text-xs font-bold text-white hover:bg-blue-500 transition"
              >
                Show results
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm transition ${pillBtnClass}`}
      >
        <Download className="h-3 w-3" />
        Export
      </button>
    </div>
  );
}

// ─── Content Analytics tab ────────────────────────────────────────────────────
function ContentTab({ content, topPosts, navigate, days, onDaysChange, isDark }) {
  const [showTip, setShowTip] = useState(true);
  if (!content) return null;

  const subText = isDark ? "text-gray-400" : "text-slate-500";
  const pillBorder = isDark ? "border-gray-700 text-gray-300" : "border-slate-300 text-slate-600";

  return (
    <div className="space-y-3">
      <DaysBar days={days} onChange={onDaysChange} isDark={isDark} />

      <h1 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Content analytics</h1>

      <Card isDark={isDark}>
        <div className="px-4 pt-4 pb-4">
          <SectionTitle isDark={isDark}>Content performance</SectionTitle>
          <div className="flex gap-2 mt-2 mb-3">
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pillBorder}`}>
              Impressions ▾
            </span>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pillBorder}`}>
              Cumulative ▾
            </span>
          </div>

          <p className={`text-2xl font-bold leading-none ${isDark ? "text-white" : "text-slate-900"}`}>
            {content.total_impressions.toLocaleString()}{" "}
            <span className={`text-sm font-normal ${subText}`}>Impressions</span>
          </p>
          <div className="mt-1">
            <TrendBadge pct={content.impressions_change_pct} trend={content.impressions_trend} />
          </div>

          <div className="mt-4 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={content.daily_impressions.reduce((acc, item) => {
                  const previous = acc.length ? acc[acc.length - 1].value : 0;
                  acc.push({
                    date: item.date,
                    value: previous + item.value,
                  });
                  return acc;
                }, [])}
                margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
              >
                <CartesianGrid stroke={isDark ? "#374151" : "#f1f5f9"} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}K` : v)}
                />
                <Tooltip content={<ChartTooltip isDark={isDark} />} cursor={{ stroke: isDark ? "#4b5563" : "#e2e8f0", strokeWidth: 1 }} />
                <Line
                  type="linear"
                  dataKey="value"
                  stroke={isDark ? "#3b82f6" : "#14748a"}
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={{ r: 3, fill: isDark ? "#3b82f6" : "#14748a", strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className={`mt-2 text-[11px] ${subText}`}>Daily data is recorded in UTC</p>
        </div>
      </Card>

      {/* Discovery */}
      <Card isDark={isDark}>
        <div className="px-4 pt-4 pb-4">
          <SectionTitle isDark={isDark}>Discovery</SectionTitle>
          <p className={`text-2xl font-bold mt-2 leading-none ${isDark ? "text-white" : "text-slate-900"}`}>
            {content.total_impressions.toLocaleString()}{" "}
            <span className={`text-sm font-normal ${subText}`}>Impressions</span>
          </p>
          <p className={`text-xl font-bold mt-2 leading-none ${isDark ? "text-white" : "text-slate-900"}`}>
            {content.members_reached.toLocaleString()}{" "}
            <span className={`text-sm font-normal ${subText}`}>Members reached</span>
          </p>

          {showTip && (
            <div className={`mt-3 rounded-2xl p-3 relative border ${
              isDark ? "bg-amber-950/20 border-amber-900/50" : "bg-amber-50 border-amber-100"
            }`}>
              <button
                type="button"
                onClick={() => setShowTip(false)}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-200"
                aria-label="Dismiss tip"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <div className="flex gap-2.5 pr-4">
                <span className="text-amber-500 text-base shrink-0">💡</span>
                <div>
                  <p className={`text-xs ${isDark ? "text-gray-300" : "text-slate-700"}`}>
                    Members who post once a week can get up to 4x more profile views. Keep the
                    momentum going by creating another post.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className={`mt-2 rounded-full border px-3 py-0.5 text-xs font-semibold transition ${
                      isDark ? "border-gray-600 text-gray-200 hover:bg-gray-800" : "border-slate-700 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Start a post
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Engagement */}
      <Card isDark={isDark}>
        <div className="px-4 pt-4 pb-4">
          <SectionTitle isDark={isDark}>Engagement</SectionTitle>
          <p className={`text-2xl font-bold mt-2 leading-none ${isDark ? "text-white" : "text-slate-900"}`}>
            {content.social_engagements.toLocaleString()}{" "}
            <span className={`text-sm font-normal ${subText}`}>Social engagements</span>
          </p>
          <div className="mt-2">
            <EngRow icon={ThumbsUp}      label="Reactions"           value={content.reactions} isDark={isDark} />
            <EngRow icon={MessageCircle} label="Comments"            value={content.comments} isDark={isDark} />
            <EngRow icon={Repeat2}       label="Reposts"             value={content.reposts} isDark={isDark} />
            <EngRow icon={Bookmark}      label="Saves"               value={content.saves} isDark={isDark} />
            <EngRow icon={Send}          label="Sends on IdeactraConnect" value={0} isDark={isDark} />
          </div>
        </div>
      </Card>

      {/* Top performing posts */}
      <Card isDark={isDark}>
        <div className="px-4 pt-4 pb-4">
          <SectionTitle isDark={isDark}>Top performing posts</SectionTitle>
          {topPosts.length === 0 ? (
            <p className={`mt-3 text-sm ${subText}`}>
              No posts yet. Start sharing to see performance data.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {topPosts.map((post) => (
                <div key={post.id} className={`rounded-2xl border p-3.5 ${
                  isDark ? "border-gray-700 bg-gray-800/30" : "border-slate-200"
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <p className={`text-xs ${subText}`}>
                      {(post.likes + post.comments).toLocaleString()} impressions
                      &nbsp;·&nbsp;
                      {post.comments} engagement
                    </p>
                    <button
                      type="button"
                      className="text-xs font-semibold text-blue-500 hover:underline shrink-0"
                    >
                      View analytics →
                    </button>
                  </div>

                  <p className={`text-sm line-clamp-2 leading-snug ${isDark ? "text-gray-200" : "text-slate-700"}`}>
                    {post.content}
                  </p>

                  <div className="mt-2.5 flex gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3" />
                      {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      {post.comments}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

// ─── Top Demographics component ──────────────────────────────────────────────
const DEMO_FILTERS = [
  { key: "all",         label: "All" },
  { key: "job_title",   label: "Job title" },
  { key: "location",    label: "Location" },
  { key: "seniority",   label: "Seniority" },
  { key: "company",     label: "Company" },
  { key: "industry",    label: "Industry" },
];

function DemoBar({ label, category, pct, isDark }) {
  return (
    <div className="mb-4">
      <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">{category}</p>
      <div className="flex items-center justify-between">
        <p className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-slate-800"}`}>{label}</p>
        <p className={`text-sm font-semibold ${isDark ? "text-gray-300" : "text-slate-700"}`}>{pct}%</p>
      </div>
      <div className={`mt-1 h-1 w-full rounded-full overflow-hidden ${isDark ? "bg-gray-800" : "bg-slate-100"}`}>
        <div
          className={`h-full rounded-full ${isDark ? "bg-blue-500" : "bg-teal-600"}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}

function TopDemographicsCard({ demographics, isDark }) {
  const [activeFilter, setActiveFilter] = useState("all");

  if (!demographics) return null;

  const allItems = [
    ...demographics.location.map(i => ({ ...i, category: "Location" })),
    ...demographics.seniority.map(i => ({ ...i, category: "Seniority" })),
    ...demographics.industry.map(i => ({ ...i, category: "Industry" })),
    ...demographics.company.map(i => ({ ...i, category: "Company" })),
    ...demographics.job_title.map(i => ({ ...i, category: "Job title" })),
  ].sort((a, b) => b.pct - a.pct).slice(0, 6);

  const filteredItems =
    activeFilter === "all"
      ? allItems
      : (demographics[activeFilter] || []).map(i => ({
          ...i,
          category: DEMO_FILTERS.find(f => f.key === activeFilter)?.label || "",
        }));

  const isEmpty = demographics.total === 0;

  return (
    <Card isDark={isDark}>
      <div className="px-4 pt-4 pb-4">
        <SectionTitle isDark={isDark}>Top demographics</SectionTitle>

        {isEmpty ? (
          <p className="mt-3 text-xs text-gray-400">
            Demographic data will appear here as your audience grows.
          </p>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {DEMO_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setActiveFilter(f.key)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    activeFilter === f.key
                      ? (isDark ? "bg-blue-600 border-blue-600 text-white" : "bg-teal-700 border-teal-700 text-white")
                      : (isDark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-slate-300 text-slate-600 hover:bg-slate-50")
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              {filteredItems.length === 0 ? (
                <p className="text-xs text-gray-400">No data for this category yet.</p>
              ) : (
                filteredItems.map((item, i) => (
                  <DemoBar
                    key={`${item.category}-${item.label}-${i}`}
                    label={item.label}
                    category={item.category}
                    pct={item.pct}
                    isDark={isDark}
                  />
                ))
              )}
            </div>

            <p className="mt-1 text-[11px] text-gray-400">
              Based on {demographics.total} follower{demographics.total !== 1 ? "s" : ""}
            </p>
          </>
        )}
      </div>
    </Card>
  );
}

// ─── Follower growth chart tooltip ───────────────────────────────────────────
function FollowerTooltip({ active, payload, label, isDark }) {
  if (active && payload && payload.length) {
    return (
      <div className={`rounded-lg border px-2.5 py-1.5 text-xs shadow-md ${
        isDark ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-slate-200 text-slate-900"
      }`}>
        <p className={`font-semibold ${isDark ? "text-gray-300" : "text-slate-600"}`}>{label}</p>
        <p className="text-teal-500 font-bold">{payload[0].value.toLocaleString()} followers</p>
      </div>
    );
  }
  return null;
}

// ─── Audience Analytics tab ───────────────────────────────────────────────────
function AudienceTab({ overview, followerChartData, days, onDaysChange, demographics, isDark }) {
  if (!overview) return null;
  const followers = overview.total_followers;
  const subText = isDark ? "text-gray-400" : "text-slate-500";

  return (
    <div className="space-y-3">
      <DaysBar days={days} onChange={onDaysChange} isDark={isDark} />

      <Card isDark={isDark}>
        <div className="px-4 pt-4 pb-4">
          <SectionTitle isDark={isDark}>Follower growth</SectionTitle>

          <p className={`text-2xl font-bold mt-3 leading-none ${isDark ? "text-white" : "text-slate-900"}`}>
            {followers.value.toLocaleString()}{" "}
            <span className={`text-sm font-normal ${subText}`}>Total followers</span>
          </p>
          <div className="mt-1">
            <TrendBadge pct={followers.change_pct} trend={followers.trend} />
          </div>

          <div className="mt-3">
            <button
              type="button"
              className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isDark ? "border-gray-700 text-gray-300" : "border-slate-300 text-slate-600"
              }`}
            >
              Cumulative
              <ChevronDown className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={followerChartData}
                margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
              >
                <CartesianGrid stroke={isDark ? "#374151" : "#f1f5f9"} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${(v / 1000).toFixed(1)}K` : v
                  }
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  content={<FollowerTooltip isDark={isDark} />}
                  cursor={{ stroke: isDark ? "#4b5563" : "#e2e8f0", strokeWidth: 1 }}
                />
                <Line
                  type="linear"
                  dataKey="value"
                  stroke={isDark ? "#3b82f6" : "#14748a"}
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={{ r: 3, fill: isDark ? "#3b82f6" : "#14748a", strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className={`mt-3 text-xs ${subText}`}>
            Grow followers faster by boosting your content.
          </p>
          <button
            type="button"
            className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-amber-500 hover:underline"
          >
            <span className="inline-block h-2 w-2 rounded-sm bg-amber-500" />
            Claim Boost credit with Premium
          </button>
        </div>
      </Card>

      <TopDemographicsCard demographics={demographics} isDark={isDark} />
    </div>
  );
}

// ─── Error state ──────────────────────────────────────────────────────────────
function AnalyticsError({ onRetry, isDark }) {
  return (
    <div className={`rounded-2xl border p-5 text-center ${
      isDark ? "border-rose-900/50 bg-rose-950/30 text-rose-300" : "border-red-200 bg-red-50 text-red-800"
    }`}>
      <p className="text-sm font-medium">
        We couldn't load your analytics right now.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`mt-3 rounded-2xl px-4 py-2 text-xs font-semibold transition ${
          isDark ? "bg-blue-600 text-white hover:bg-blue-500" : "bg-slate-900 text-white hover:bg-slate-800"
        }`}
      >
        Try Again
      </button>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
function AnalyticsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const activeTab = location.pathname === "/analytics/content"
    ? "content"
    : location.pathname === "/analytics/audience"
    ? "audience"
    : "overview";

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const [overview, setOverview] = useState(null);
  const [content, setContent] = useState(null);
  const [weeklyProgress, setWeeklyProgress] = useState(null);
  const [topPosts, setTopPosts] = useState([]);
  const [followerChartData, setFollowerChartData] = useState([]);
  const [days, setDays] = useState(7);
  const [demographics, setDemographics] = useState(null);

  // Consume global app context safely
  const { isDark } = useApp();

  const fetchAnalytics = async (selectedDays = days) => {
    setIsLoading(true);
    setHasError(false);
    try {
      const [overviewRes, contentRes, weeklyRes, topPostsRes, demoRes] = await Promise.all([
        api.get(`/analytics/overview?days=${selectedDays}`),
        api.get(`/analytics/content?days=${selectedDays}`),
        api.get("/analytics/weekly-progress"),
        api.get("/analytics/top-posts"),
        api.get("/analytics/demographics"),
      ]);
      setOverview(overviewRes.data);
      setContent(contentRes.data);
      setWeeklyProgress(weeklyRes.data);
      setTopPosts(topPostsRes.data.top_posts ?? []);
      setDemographics(demoRes.data);

      const totalFollowers = overviewRes.data.total_followers.value;
      const followerData = [];
      const increment = totalFollowers / selectedDays;

      for (let i = 0; i < selectedDays; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (selectedDays - 1 - i));

        followerData.push({
          date: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          value: Math.round(increment * (i + 1)),
        });
      }

      setFollowerChartData(followerData);
    } catch (err) {
      console.error("Failed to load analytics", err);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(days);
  }, []);

  const handleDaysChange = (newDays) => {
    setDays(newDays);
    fetchAnalytics(newDays);
  };

  const pageBgClass = isDark
  ? "bg-[#121212] text-white"
  : "bg-[#f5f5f7] text-[#111827]";

  return (
    <div className={`min-h-screen transition-colors duration-200 ${pageBgClass}`}>
      <Navbar />

      <div className="mx-auto max-w-[1128px] px-4 py-5 sm:px-6">
        {isLoading ? (
          <PageSkeleton isDark={isDark} />
        ) : hasError ? (
          <AnalyticsError onRetry={() => fetchAnalytics(days)} isDark={isDark} />
        ) : (
          <div className="flex gap-4 items-start">
            <SideNav active={activeTab} isDark={isDark} />

            <main className="min-w-0 flex-1">
              {activeTab === "overview" && (
                <OverviewTab
                  overview={overview}
                  weeklyProgress={weeklyProgress}
                  navigate={navigate}
                  isDark={isDark}
                />
              )}
              {activeTab === "content" && (
                <ContentTab
                  content={content}
                  topPosts={topPosts}
                  navigate={navigate}
                  days={days}
                  onDaysChange={handleDaysChange}
                  isDark={isDark}
                />
              )}
              {activeTab === "audience" && (
                <AudienceTab
                  overview={overview}
                  followerChartData={followerChartData}
                  days={days}
                  onDaysChange={handleDaysChange}
                  demographics={demographics}
                  isDark={isDark}
                />
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}

export default AnalyticsPage;
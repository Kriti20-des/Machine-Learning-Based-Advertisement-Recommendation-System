import {
  Eye,
  MousePointerClick,
  BarChart3,
  TrendingUp,
} from "lucide-react";

const analytics = [
  {
    title: "Total Impressions",
    value: "24,580",
    icon: Eye,
  },
  {
    title: "Total Clicks",
    value: "1,248",
    icon: MousePointerClick,
  },
  {
    title: "Click Through Rate",
    value: "5.08%",
    icon: BarChart3,
  },
  {
    title: "Reach",
    value: "18,420",
    icon: TrendingUp,
  },
];

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f7] py-10">
      <div className="max-w-6xl mx-auto px-6">

        <h1 className="text-3xl font-bold text-[#0B1736]">
          Advertisement Analytics
        </h1>

        <p className="text-slate-500 mt-2">
          Track your advertisement performance.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {analytics.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200 shadow p-6"
              >
                <div className="flex justify-between items-center">

                  <div>
                    <p className="text-sm text-slate-500">
                      {item.title}
                    </p>

                    <h2 className="text-3xl font-bold mt-3">
                      {item.value}
                    </h2>
                  </div>

                  <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Icon className="text-[#0B1736]" size={28} />
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow mt-10 p-8">

          <h2 className="text-xl font-bold mb-6">
            Top Performing Advertisement
          </h2>

          <div className="border rounded-xl p-6">

            <h3 className="text-lg font-semibold">
              Summer Sale 2026
            </h3>

            <div className="grid md:grid-cols-3 gap-6 mt-6">

              <div>
                <p className="text-slate-500 text-sm">Impressions</p>
                <p className="text-2xl font-bold">12,500</p>
              </div>

              <div>
                <p className="text-slate-500 text-sm">Clicks</p>
                <p className="text-2xl font-bold">650</p>
              </div>

              <div>
                <p className="text-slate-500 text-sm">CTR</p>
                <p className="text-2xl font-bold">5.20%</p>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
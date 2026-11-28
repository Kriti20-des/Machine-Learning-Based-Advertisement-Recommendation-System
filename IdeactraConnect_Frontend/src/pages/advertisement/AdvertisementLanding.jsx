import { Link } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  BarChart3,
  Megaphone,
} from "lucide-react";

const cards = [
  {
    title: "Create Company",
    description: "Register your company and start advertising.",
    icon: Building2,
    path: "/advertisements/company",
  },
  {
    title: "Dashboard",
    description: "View advertisement overview and statistics.",
    icon: LayoutDashboard,
    path: "/advertisements/dashboard",
  },
  {
    title: "Campaigns",
    description: "Manage all your advertisement campaigns.",
    icon: Megaphone,
    path: "/advertisements/campaigns",
  },
  {
    title: "Analytics",
    description: "Track clicks, impressions and performance.",
    icon: BarChart3,
    path: "/advertisements/analytics",
  },
];

export default function AdvertisementLanding() {
  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold text-[#0B1736]">
          Advertisement Center
        </h1>

        <p className="text-slate-500 mt-2">
          Manage your advertisement campaigns from one place.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.title}
                to={card.path}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition p-6"
              >
                <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Icon className="text-[#0B1736]" size={28} />
                </div>

                <h2 className="text-xl font-bold mt-5">
                  {card.title}
                </h2>

                <p className="text-slate-500 mt-2">
                  {card.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
import { Pencil, Trash2, PauseCircle } from "lucide-react";

const campaigns = [
  {
    id: 1,
    title: "Summer Sale 2026",
    status: "Running",
    impressions: 12500,
    clicks: 650,
  },
  {
    id: 2,
    title: "Laptop Launch",
    status: "Paused",
    impressions: 8400,
    clicks: 421,
  },
  {
    id: 3,
    title: "Travel Offer",
    status: "Completed",
    impressions: 6200,
    clicks: 318,
  },
];

export default function CampaignPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f7] py-10">
      <div className="max-w-7xl mx-auto px-6">

        <h1 className="text-3xl font-bold text-[#0B1736]">
          My Campaigns
        </h1>

        <p className="text-slate-500 mt-2">
          View and manage all your advertisement campaigns.
        </p>

        <div className="bg-white rounded-2xl shadow border border-slate-200 mt-8 overflow-hidden">

          <table className="w-full">

            <thead className="bg-slate-100">
              <tr>
                <th className="text-left p-4">Campaign</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Impressions</th>
                <th className="text-left p-4">Clicks</th>
                <th className="text-center p-4">Actions</th>
              </tr>
            </thead>

            <tbody>

              {campaigns.map((campaign) => (
                <tr
                  key={campaign.id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="p-4 font-medium">
                    {campaign.title}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        campaign.status === "Running"
                          ? "bg-green-100 text-green-700"
                          : campaign.status === "Paused"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {campaign.status}
                    </span>
                  </td>

                  <td className="p-4">
                    {campaign.impressions.toLocaleString()}
                  </td>

                  <td className="p-4">
                    {campaign.clicks.toLocaleString()}
                  </td>

                  <td className="p-4">
                    <div className="flex justify-center gap-4">

                      <button className="text-blue-600 hover:text-blue-800">
                        <Pencil size={18} />
                      </button>

                      <button className="text-yellow-600 hover:text-yellow-700">
                        <PauseCircle size={18} />
                      </button>

                      <button className="text-red-600 hover:text-red-700">
                        <Trash2 size={18} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </div>
    </div>
  );
}
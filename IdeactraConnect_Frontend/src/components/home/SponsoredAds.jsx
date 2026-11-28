import { useMemo } from "react";
import { Megaphone } from "lucide-react";

export default function SponsoredAds({ ads = [] }) {

  const sponsoredAds = useMemo(() => {
    return [...ads]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  }, [ads]);


  if (sponsoredAds.length === 0) {
    return null;
  }


  return (
    <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm p-5">
      <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
        <Megaphone className="h-5 w-5" />
        Sponsored
      </h3>

      <div className="space-y-2">
        {sponsoredAds.map((ad) => (
          <div
            key={ad.id}
            className="rounded-[12px] border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition p-2.5"
          >

            {ad.image_url && (
              <img
                src={ad.image_url}
                alt={ad.title}
                className="w-full h-24 object-cover rounded-lg mb-3"
              />
            )}

            <h4 className="font-medium text-slate-900 text-sm">
              {ad.title}
            </h4>

            <p className="text-xs text-slate-600 mt-1 line-clamp-2">
              {ad.description}
            </p>

            <a
              href={ad.destination_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-blue-600 text-sm font-semibold hover:underline"
            >
              Learn More →
            </a>

          </div>
        ))}
      </div>
    </div>
  );
}
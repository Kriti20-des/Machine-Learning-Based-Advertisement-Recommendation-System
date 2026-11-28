import React from "react";


export default function AdCard({ ad }) {
  if (!ad) return null;
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
      <div className="mb-2">
        <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wide">
          Sponsored
        </span>
      </div>

      {ad?.image_url && (
        <img
          src={ad?.image_url}
          alt={ad?.title}
          className="w-full h-56 object-cover rounded-xl mb-4"
        />
      )}

      <h2 className="text-lg font-semibold text-slate-900">
        {ad?.title}
      </h2>

      <p className="text-slate-600 mt-2">
        {ad?.description}
      </p>

      <a
        href={ad?.destination_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        Learn More
      </a>
    </div>
  );
}
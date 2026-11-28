import React, { useEffect, useState } from "react";
import AdvertisementTable from "../components/admin/AdvertisementTable";
import AdvertisementForm from "../components/admin/AdvertisementForm";
// 🌐 Import Global App Context safely
import { useApp } from "../context/AppContext";

import {
  getAdvertisements,
  createAdvertisement,
  deleteAdvertisement,
} from "../services/advertisementService";

const AdvertisementPage = () => {
  const [advertisements, setAdvertisements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Consume global app context
  const { isDark } = useApp();

  const fetchAdvertisements = async () => {
    try {
      const data = await getAdvertisements();
      setAdvertisements(data);
    } catch (error) {
      console.error("Failed to fetch advertisements:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdvertisement = async (formData) => {
      try {
           await createAdvertisement(formData);
           fetchAdvertisements(); // Refresh the table
        } catch (error) {
             console.error("Failed to create advertisement:", error);
            }
    };

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  const handleEdit = (ad) => {
    console.log("Edit:", ad);
  };

  const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this advertisement?"
        );

        if (!confirmDelete) return;

        try {
            await deleteAdvertisement(id);

            // Refresh the table
            fetchAdvertisements();
        } catch (error) {
              console.error("Failed to delete advertisement:", error);
            }
    };

  // Exact synchronized tokens matching JobsPage, QuickAccessSection and UserProfileCard standards
  const bgClass = isDark ? 'bg-[#121212] text-white' : 'bg-[#f5f5f7] text-slate-900';
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${bgClass}`}>
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        <div className={`rounded-[28px] border p-6 sm:p-8 shadow-sm transition-colors duration-200 ${cardBgClass}`}>
           <h1 className={`text-2xl sm:text-3xl font-extrabold mb-2 ${headingClass}`}>
             Advertisement Management
           </h1>
           <p className={`text-sm font-medium mb-6 ${subTextClass}`}>
             Create, monitor, and administer platform advertisements.
           </p>

           <AdvertisementForm
             onSubmit={handleCreateAdvertisement}
           />
        </div>

        <div className={`rounded-[28px] border p-6 sm:p-8 shadow-sm transition-colors duration-200 ${cardBgClass}`}>
          {loading ? (
            <p className={`text-xs font-semibold ${subTextClass}`}>Loading advertisements...</p>
          ) : (
                <AdvertisementTable
                   advertisements={advertisements}
                   onEdit={handleEdit}
                   onDelete={handleDelete}
                />
            )}
        </div>
      </div>
    </div>
  );
}

export default AdvertisementPage;
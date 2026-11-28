import React from "react";

const AdvertisementTable = ({ advertisements, onEdit, onDelete }) => {
  return (
    <div className="overflow-x-auto mt-6">
      <table className="min-w-full border border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Title</th>
            <th className="border px-4 py-2">Description</th>
            <th className="border px-4 py-2">Category</th>
            <th className="border px-4 py-2">Status</th>
            <th className="border px-4 py-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          {advertisements.length === 0 ? (
            <tr>
              <td
                colSpan="5"
                className="text-center py-4 text-gray-500"
              >
                No advertisements found.
              </td>
            </tr>
          ) : (
            advertisements.map((ad) => (
              <tr key={ad.id}>
                <td className="border px-4 py-2">{ad.title}</td>
                <td className="border px-4 py-2">{ad.description}</td>
                <td className="border px-4 py-2">{ad.category}</td>
                <td className="border px-4 py-2">
                  {ad.is_active ? "Active" : "Inactive"}
                </td>
                <td className="border px-4 py-2 space-x-2">
                  <button
                    onClick={() => onEdit(ad)}
                    className="bg-blue-500 text-white px-3 py-1 rounded"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => onDelete(ad.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AdvertisementTable;
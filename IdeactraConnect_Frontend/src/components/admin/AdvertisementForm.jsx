import React, { useState } from "react";

const AdvertisementForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    image_url: "",
    destination_url: "",
    is_active: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);

    setFormData({
      title: "",
      description: "",
      category: "",
      image_url: "",
      destination_url: "",
      is_active: true,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border rounded-lg p-6 mb-6 bg-white shadow"
    >
      <h2 className="text-xl font-semibold mb-4">Add Advertisement</h2>

      <div className="grid grid-cols-2 gap-4">
        <input
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        />

        <input
          name="category"
          placeholder="Category"
          value={formData.category}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        />

        <input
          name="image_url"
          placeholder="Image URL"
          value={formData.image_url}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <input
          name="destination_url"
          placeholder="Destination URL"
          value={formData.destination_url}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        />
      </div>

      <textarea
        name="description"
        placeholder="Description"
        value={formData.description}
        onChange={handleChange}
        className="border p-2 rounded w-full mt-4"
        rows={4}
        required
      />

      <label className="flex items-center gap-2 mt-4">
        <input
          type="checkbox"
          name="is_active"
          checked={formData.is_active}
          onChange={handleChange}
        />
        Active
      </label>

      <button
        type="submit"
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Save Advertisement
      </button>
    </form>
  );
};

export default AdvertisementForm;
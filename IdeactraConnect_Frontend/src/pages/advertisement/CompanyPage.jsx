import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const categories = [
  "Technology",
  "Education",
  "Business",
  "Healthcare",
  "Fashion",
  "Travel",
  "Food",
];

export default function CompanyPage() { 
    const navigate = useNavigate();
  const [formData, setFormData] = useState({
    companyName: "",
    title: "",
    description: "",
    destinationUrl: "",
    category: "",
    budget: "",
    startDate: "",
    endDate: "",
    imageFile: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        company_name: formData.companyName,
        title: formData.title,
        description: formData.description,
        destination_url: formData.destinationUrl,
        category: formData.category,
        budget: formData.budget ? Number(formData.budget) : null,
        start_date: formData.startDate,
        end_date: formData.endDate,
      };

      console.log("Sending Advertisement:", payload);

      await api.post("/ads", payload);

      alert("Advertisement created successfully!");
      navigate("/advertisements");

     
    } catch (err) {
      console.error(err);
      alert("Failed to create advertisement.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] py-10">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-8">

        <h1 className="text-3xl font-bold text-[#0B1736] mb-8">
          Create Advertisement
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="font-medium">Company Name</label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <label className="font-medium">Advertisement Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <label className="font-medium">Description</label>
            <textarea
              rows="4"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="font-medium">Destination URL</label>
            <input
              type="url"
              name="destinationUrl"
              value={formData.destinationUrl}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              placeholder="https://example.com"
              required
            />
          </div>

          <div>
            <label className="font-medium">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full mt-2 border rounded-lg p-3"
              required
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-6">

            <div>
              <label className="font-medium">Budget ($)</label>
              <input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                className="w-full mt-2 border rounded-lg p-3"
                min="0"
              />
            </div>

            <div>
              <label className="font-medium">Advertisement Image</label>
              <input
                type="file"
                name="imageFile"
                accept="image/*"
                onChange={handleChange}
                className="w-full mt-2"
              />
            </div>

          </div>

          <div className="grid md:grid-cols-2 gap-6">

            <div>
              <label className="font-medium">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full mt-2 border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="font-medium">End Date</label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full mt-2 border rounded-lg p-3"
              />
            </div>

          </div>

          <button
            type="submit"
            className="bg-[#0B1736] hover:bg-slate-800 text-white px-8 py-3 rounded-lg font-semibold"
          >
            Create Advertisement
          </button>

        </form>

      </div>
    </div>
  );
}
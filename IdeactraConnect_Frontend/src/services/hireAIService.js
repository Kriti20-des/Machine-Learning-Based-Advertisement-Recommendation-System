import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL}/hire-with-ai`;

export const generateAIInsights = async (jobData) => {
  try {
    const response = await axios.post(
      `${API_URL}/analyze`,
      jobData
    );

    return response.data;
  } catch (error) {
    console.error("Hire With AI Error:", error);

    throw (
      error.response?.data ||
      {
        detail: "Something went wrong while generating AI insights."
      }
    );
  }
};
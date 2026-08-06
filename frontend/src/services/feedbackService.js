import api from "./api";

export const createFeedback = async (feedback) => {
    try {
        const response = await api.post("api/feedbacks", feedback);
        return response.data;
    } catch (error) {
        console.error("Error creating feedback:", error);

        // Get backend error message if available
        const message =
            error.response?.data?.message ||
            error.response?.data ||
            "Failed to submit feedback.";

        throw new Error(message);
    }
};
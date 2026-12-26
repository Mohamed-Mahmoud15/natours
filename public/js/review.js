import axios from "axios";
import { showAlert } from "./alerts";

export const updateReview = async (id, data) => {
  try {
    await axios.patch(`/api/v1/reviews/${id}`, data);
    showAlert("success", "Review updated!");
  } catch (err) {
    showAlert("error", err.response ? err.response.data.message : err.message);
  }
};

export const createReview = async (tourId, data) => {
  try {
    await axios.post(`/api/v1/tours/${tourId}/reviews`, data);
    showAlert("success", "Review added!");
    window.setTimeout(() => location.reload(), 1500);
  } catch (err) {
    showAlert("error", err.response ? err.response.data.message : err.message);
  }
};

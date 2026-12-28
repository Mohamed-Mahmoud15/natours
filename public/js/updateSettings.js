import axios from "axios";
import { showAlert } from "./alerts";

export const updateSettings = async (data, type) => {
  try {
    const url =
      type === "password"
        ? "/api/v1/users/updateMyPassword"
        : "/api/v1/users/updateMe";

    const res = await axios({ method: "PATCH", url, data });

    if (res.data.status === "success") {
      const message =
        type === "password"
          ? "Password updated successfully!"
          : data.has("photo")
            ? "Photo updated successfully!"
            : "Data updated successfully!";

      showAlert("success", message);
      setTimeout(() => {
        window.location.reload();
      }, 1500);
      return res.data.data.user;
    }
  } catch (err) {
    showAlert("error", err.response.data.message || err.message);
  }
};

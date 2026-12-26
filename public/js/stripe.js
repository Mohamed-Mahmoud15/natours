import axios from "axios";
import { showAlert } from "./alerts";
import catchAsync from "../../utils/catchAsync";

export const bookTour = catchAsync(async (tourId) => {
  try {
    const res = await axios(`/api/v1/bookings/checkout-session/${tourId}`);
    window.location.assign(res.data.session.url);
  } catch (err) {
    console.error(err);
    showAlert("error", err.response ? err.response.data.message : err.message);
  }
});

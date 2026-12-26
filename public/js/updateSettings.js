/* eslint-disable  */
import axios from "axios";
import { showAlret } from "./alerts";
//type is either pw or data
export const updateSettings = async (data, type) => {
  try {
    const url =
      type === "password"
        ? "http://127.0.0.1:3000/api/v1/users/updateMyPassword"
        : "http://127.0.0.1:3000/api/v1/users/updateMe";

    const res = await axios({
      method: "PATCH",
      url,
      data,
    });

    if (res.data.status === "success") {
      showAlret("success", `${type.toUpperCase()} updated successfully!`);
      window.setTimeout(() => location.reload(), 1000);
    }
  } catch (err) {
    showAlret("error", err.response.data.message);
  }
};

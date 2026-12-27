import axios from "axios";
import { confirmDialog } from "./confirm";
import { showAlert } from "./alerts";

export const initAdmin = () => {
  document.querySelectorAll(".manage__table tbody tr").forEach((row) => {
    const url = `/api/v1/${row.dataset.resource}/${row.dataset.id}`;
    const fail = (err) =>
      showAlert(
        "error",
        err.response ? err.response.data.message : err.message,
      );

    row.querySelector(".js-save").addEventListener("click", async () => {
      const data = {};
      row.querySelectorAll("input").forEach((i) => (data[i.name] = i.value));
      try {
        await axios.patch(url, data);
        showAlert("success", "Saved!");
      } catch (err) {
        fail(err);
      }
    });

    row.querySelector(".js-delete").addEventListener("click", async () => {
      if (!(await confirmDialog("Delete this item?"))) return;
      try {
        await axios.delete(url);
        row.remove();
      } catch (err) {
        fail(err);
      }
    });
  });
};

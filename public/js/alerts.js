export const hideAlert = () => {
  const el = document.querySelector(".alert");
  if (el) el.remove();
};

export const showAlert = (type, msg) => {
  hideAlert();
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<div class="alert alert--${type}">${msg}</div>`,
  );
  window.setTimeout(hideAlert, 5000);
};

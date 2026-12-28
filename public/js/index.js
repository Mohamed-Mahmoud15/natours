/* eslint-disable */
import "@babel/polyfill";
import { signup } from "./signup";
import { bookTour } from "./stripe";
import { login, logout } from "./login";
import { updateSettings } from "./updateSettings";
import { displayMap } from "./mapbox";
import { updateReview, createReview } from "./review";
import { initAdmin } from "./admin";

//Dom Elements
const mapBox = document.getElementById("map");
const loginForm = document.querySelector(".form--login");
const userDataForm = document.querySelector(".form-user-data");
const userPwForm = document.querySelector(".form-user-settings");
const logoutBtn = document.querySelector(".nav__el--logout");
const bookBtn = document.getElementById("book-tour");
//delegation
if (mapBox) {
  const locations = JSON.parse(
    document.getElementById("map").dataset.locations,
  ); // No need to do a fetch request
  displayMap(locations);
}

if (loginForm) {
  document.querySelector(".form").addEventListener("submit", (e) => {
    e.preventDefault();
    //values
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    login(email, password);
  });
}

if (logoutBtn) logoutBtn.addEventListener("click", logout);

if (userDataForm) {
  const photoInput = document.getElementById("photo");
  const userPhoto = document.querySelector(".form__user-photo");
  const navPhoto = document.querySelector(".nav__user-img");

  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    if (file) userPhoto.src = URL.createObjectURL(file);
  });

  userDataForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append("name", document.getElementById("name").value);
    form.append("email", document.getElementById("email").value);
    if (photoInput.files[0]) form.append("photo", photoInput.files[0]);

    const user = await updateSettings(form, "data");

    if (user?.photo) {
      const src = `/img/users/${user.photo}`;
      userPhoto.src = src;
      if (navPhoto) navPhoto.src = src;
    }
  });
}
if (userPwForm) {
  userPwForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const passwordCurrent = document.getElementById("password-current").value;
    const password = document.getElementById("password").value;
    const passwordConfirm = document.getElementById("password-confirm").value;

    updateSettings({ passwordCurrent, password, passwordConfirm }, "password");
  });
}

if (bookBtn) {
  bookBtn.addEventListener("click", (e) => {
    e.target.textContent = "Processing...";
    const { tourId } = e.target.dataset;
    bookTour(tourId);
  });
}

const signupForm = document.querySelector(".form--signup");

if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    signup(
      document.getElementById("name").value,
      document.getElementById("email").value,
      document.getElementById("password").value,
      document.getElementById("passwordConfirm").value,
    );
  });
}

document.querySelectorAll(".form--review").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    updateReview(form.dataset.id, {
      rating: form.elements.rating.value,
      review: form.elements.review.value,
    });
  });
});

const newReviewForm = document.querySelector(".form--new-review");

if (newReviewForm) {
  newReviewForm.addEventListener("submit", (e) => {
    e.preventDefault();
    createReview(newReviewForm.dataset.tourId, {
      rating: newReviewForm.elements.rating.value,
      review: newReviewForm.elements.review.value,
    });
  });
}

import { showAlert } from "./alerts";

const alertMessage = document.body.dataset.alert;
if (alertMessage) showAlert("success", alertMessage);

//admin
initAdmin();

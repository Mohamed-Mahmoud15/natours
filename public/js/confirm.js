export const confirmDialog = (message) =>
  new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "confirm";
    dialog.innerHTML = `
      <form method="dialog">
        <p class="confirm__msg"></p>
        <div class="confirm__actions">
          <button class="btn btn--small btn--white" value="cancel" autofocus>Cancel</button>
          <button class="btn btn--small confirm__danger" value="ok">Delete</button>
        </div>
      </form>`;
    dialog.querySelector(".confirm__msg").textContent = message;

    dialog.addEventListener("close", () => {
      dialog.remove();
      resolve(dialog.returnValue === "ok");
    });

    document.body.appendChild(dialog);
    dialog.showModal();
  });

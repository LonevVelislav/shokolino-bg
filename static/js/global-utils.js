const globalPageData = JSON.parse(
  document.getElementById("globalPageData").textContent,
);
const base = globalPageData.base;
const page = globalPageData.page;
const isAdmin = globalPageData.isAdmin || null;

(function () {
  "use strict";

  window.renderSpinner = function () {
    const spinner = document.querySelector(".spinner");
    const body = document.querySelector("body");
    if (spinner.classList.contains("hidden")) {
      spinner.classList.remove("hidden");
      body.classList.add("unclick");
    } else {
      spinner.classList.add("hidden");
      body.classList.remove("unclick");
    }
  };

  window.showErrorMessage = function (msg) {
    const errorElement = document.querySelector(".error-notification");
    const errorMessageElement = document.querySelector(".error-message");

    errorMessageElement.textContent = msg;
    errorElement.classList.add("show-error");
    setTimeout(() => {
      errorElement.classList.remove("show-error");
    }, 5000);
  };

  window.renderConfirmWindow = function (name, id) {
    const cakeConfirmWindow = document.querySelector(".cake-confirm-window");
    cakeConfirmWindow.classList.toggle("open");
    cakeConfirmWindow.querySelector("span").textContent =
      `Внимание тази функция ще изтрие "${name}" и тагове и снимки свързани с елемента !!!`;
    cakeConfirmWindow.querySelector(".cake-confirm-window-delete").id = id;
    cakeConfirmWindow.querySelector(
      ".cake-confirm-window-delete",
    ).dataset.name = name;
  };
})();

// Delete cake
addDeleteBtnEventListener();

const cakeConfirmWindow = document.querySelector(".cake-confirm-window");
const deleteBtn = document.querySelector(".cake-confirm-window-delete");

cakeConfirmWindow.addEventListener("click", function (e) {
  if (e.target.closest(".cake-confirm-window-close")) {
    cakeConfirmWindow.classList.toggle("open");
    cakeConfirmWindow.querySelector("input").value = "";
    deleteBtn.classList.add("unclick-confirm");
  }
});
cakeConfirmWindow
  .querySelector("input")
  .addEventListener("input", function (e) {
    if (
      e.target.value === deleteBtn.dataset.name &&
      deleteBtn.classList.contains("unclick-confirm")
    ) {
      deleteBtn.classList.remove("unclick-confirm");
    }

    if (
      e.target.value !== deleteBtn.dataset.name &&
      !deleteBtn.classList.contains("unclick-confirm")
    ) {
      deleteBtn.classList.add("unclick-confirm");
    }
  });
deleteBtn.addEventListener("click", (e) => {
  const cakeId = e.target.id;
  deleteCake(cakeId);
  deleteBtn.parentElement.classList.remove("open");
});

function addDeleteBtnEventListener() {
  document.querySelectorAll(".preview-card").forEach((card) => {
    card.addEventListener("click", function (e) {
      if (e.target.closest(".delete")) {
        renderConfirmWindow(e.target.dataset.name, e.target.id);
      }
    });
  });
}

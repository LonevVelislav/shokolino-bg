export function renderSpinner() {
  console.log("spinner");
  const spinner = document.querySelector(".spinner");
  const body = document.querySelector("body");

  if (spinner.classList.contains("hidden")) {
    spinner.classList.remove("hidden");
    body.classList.add("unclick");
  } else {
    spinner.classList.add("hidden");
    body.classList.remove("unclick");
  }
}

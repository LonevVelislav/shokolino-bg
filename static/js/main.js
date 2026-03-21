document.addEventListener("DOMContentLoaded", () => {
  const errorContainer = document.querySelector(".error-notification");
  if (errorContainer !== null && errorContainer !== undefined) {
    document.querySelector(".error-close").addEventListener("click", () => {
      errorContainer.classList.remove("show-error");
    });
  }
});
//Home page navigation
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();

    const targetId = this.getAttribute("href");
    if (targetId === "#") return;

    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      // Calculate offset considering mobile header height
      const headerHeight = document.querySelector("header").offsetHeight;
      const extraOffset = window.innerWidth < 768 ? 20 : 40;
      const offsetPosition =
        targetElement.offsetTop - headerHeight - extraOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  });
});

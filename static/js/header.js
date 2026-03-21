document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("pageData")) {
    //render tags dropdown element logic

    const tagsDropDown = document.querySelectorAll(".tags-dropdown-btn");

    tagsDropDown.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const tagsElement = document.getElementById(e.target.dataset.tags);

        tagsElement.classList.remove("hidden");
        tagsElement.classList.toggle("active");
      });
    });
  }
});

document.querySelectorAll(".tags-dropdown-btn-close").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.parentElement.parentElement.classList.toggle("active");
  });
});

// Mobile navigation toggle
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navMenu = document.getElementById("navMenu");

mobileMenuBtn.addEventListener("click", () => {
  openMobileNav();
});

// Close mobile menu when clicking on links

document.querySelectorAll("#navMenu a").forEach((link) => {
  link.addEventListener("click", () => {
    closeMobileNav();
  });
});

// Close mobile menu when clicking outside
document.addEventListener("click", (e) => {
  const isClickInsideMenu = navMenu.contains(e.target);
  const isClickOnButton = mobileMenuBtn.contains(e.target);

  if (
    !isClickInsideMenu &&
    !isClickOnButton &&
    navMenu.classList.contains("show")
  ) {
    closeMobileNav();
  }
});

//Open mobile nav function
function openMobileNav() {
  const isExpanded = navMenu.getAttribute("data-expanded") === "true";
  navMenu.setAttribute("data-expanded", !isExpanded);

  // Toggle menu visibility
  navMenu.classList.toggle("show");

  // Toggle aria attributes for accessibility
  mobileMenuBtn.setAttribute("aria-expanded", !isExpanded);
}

// Close mobile nav function
function closeMobileNav() {
  navMenu.classList.remove("show");
  navMenu.setAttribute("data-expanded", "false");
  mobileMenuBtn.setAttribute("aria-expanded", "false");
}

//add category btn logic

const addCategoryBtn = document.getElementById("addCategory");
const categoryInput = document.getElementById("category-input");
const selectFilingCategory = document.getElementById("filing-category-select");
const selectFruitCategory = document.getElementById("fruit-category-select");
const selectTagCategory = document.getElementById("tag-category-select");

addCategoryBtn.addEventListener("click", async function (e) {
  const category = categoryInput.value;
  if (category) {
    postNewCategory(category);
    categoryInput.value = "";
  }
});

//add filing btn logic
let categoryFilingId =
  selectFilingCategory.options[selectFilingCategory.selectedIndex].dataset.id;

const addFilingBtn = document.getElementById("addFiling");
const filingImageInput = document.getElementById("filingImage");
addFilingBtn.addEventListener("click", function (e) {
  const name = document.getElementById("filing-name-input").value || null;
  const price =
    Number(document.getElementById("filing-price-input").value || null) || 0;
  const image = filingImageInput.files[0] || null;

  if (!name || !selectFilingCategory.value || price < 0) {
    return;
  }

  const formData = new FormData();
  formData.append("name", name);
  formData.append("price", price);
  formData.append("type", "filing");
  formData.append("image", image);
  formData.append("category", selectFilingCategory.value);

  postNewFiling(categoryFilingId, formData);
});

filingImageInput.addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();

    reader.onload = function (e) {
      const filingImageView = document.getElementById("filing-image-viewer");
      const imageElement = document.createElement("div");
      imageElement.innerHTML = `<img class="filing-image-preview" src="${e.target.result}" alt="Preview">`;
      filingImageView.appendChild(imageElement);
    };
    reader.readAsDataURL(file);
  }
});

//adding Fruits btn logic
let categoryFruitId =
  selectFruitCategory.options[selectFilingCategory.selectedIndex].dataset.id;

const addFruitBtn = document.getElementById("addFruit");
addFruitBtn.addEventListener("click", function (e) {
  const name = document.getElementById("fruit-name-input").value;
  const price = Number(document.getElementById("fruit-price-input").value) || 0;

  if (!name || !selectFruitCategory.value || price < 0) {
    return;
  }
  const formData = new FormData();
  formData.append("name", name);
  formData.append("price", price);
  formData.append("type", "fruit");
  formData.append("category", selectFruitCategory.value);

  postNewFiling(categoryFruitId, formData);
});

//render the coresponding filing per category
const outputsElements = [selectFilingCategory, selectFruitCategory];

outputsElements.forEach((el) => {
  const outputFilingsElement = document.querySelector(".filings-outputs");
  const outputFruitsElement = document.querySelector(".fruits-outputs");

  renderFilingArray(filterCategories(el.value, "filing"), outputFilingsElement);
  renderFilingArray(filterCategories(el.value, "fruit"), outputFruitsElement);

  el.addEventListener("change", (e) => {
    if (e.target.id === "filing-category-select") {
      categoryFilingId =
        selectFilingCategory.options[selectFilingCategory.selectedIndex].dataset
          .id;

      const filingSelect = e.target.value;
      const filteredArr = filterCategories(filingSelect, "filing");
      renderFilingArray(filteredArr, outputFilingsElement);
    }
    if (e.target.id === "fruit-category-select") {
      categoryFruitId =
        selectFruitCategory.options[selectFruitCategory.selectedIndex].dataset
          .id;

      const filingSelect = e.target.value;
      const filteredArr = filterCategories(filingSelect, "fruit");

      renderFilingArray(filteredArr, outputFruitsElement);
    }
  });
});

//helper rendering functions
function renderFilingArray(array, output) {
  output.innerHTML = "";
  if (array.length > 0) {
    array.forEach((filing) => {
      const div = document.createElement("div");
      div.className = "category-inline";
      div.innerHTML = `<span>${filing.name}</span>
    ${filing.price > 0 ? `<span>${filing.price.toFixed(2)} €.</span>` : ""}  
    <button id=${filing._id} type="button" data-name="${
      filing.name
    }" data-type="flavors-${
      filing.type
    }" class="btn minus" style="width: auto; padding: 10px 15px; margin: 0 0 0 10px">
      <i class="fas fa-minus"></i>
      </button>`;

      output.appendChild(div);
    });
  }
}

function filterCategories(category, type) {
  const filtered = categories
    .filter((el) => el.name === category)[0]
    .flavors.filter((el) => el.type === type);
  return filtered;
}

//delete category logic

const confirmWindowElement = document.querySelector(".confirm-window");
const confirmWindowBtn = document.querySelector(".confirm-window-delete");

confirmWindowElement.querySelector("input").addEventListener("input", (e) => {
  if (e.target.value === confirmWindowBtn.dataset.name) {
    confirmWindowBtn.classList.remove("unclick");
  }
  if (e.target.value !== confirmWindowBtn.dataset.name) {
    confirmWindowBtn.classList.add("unclick");
  }
});

document
  .querySelector(".confirm-window-close")
  .addEventListener("click", function (e) {
    e.preventDefault();
    confirmWindowElement.querySelector("input").value = "";
    confirmWindowElement.classList.remove("open");
    confirmWindowBtn.classList.add("unclick");
  });

confirmWindowBtn.addEventListener("click", function (e) {
  e.preventDefault();
  const type = e.target.dataset.type;
  if (type === "categories") {
    const id = e.target.id;
    deleteCategory(id);
  }
  if (type === "tags") {
    const index = e.target.id;
    deleteTag(categoryTagId, index);
  }

  if (type.includes("flavors")) {
    const flavorId = e.target.id;
    if (type.includes("filing")) {
      deleteFlavor(categoryFilingId, flavorId);
    }
    if (type.includes("fruit")) {
      deleteFlavor(categoryFruitId, flavorId);
    }
  }
});

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".minus");
  if (!btn) return;
  renderConfirmWindow(e);
});

function renderConfirmWindow(e) {
  confirmWindowElement.classList.add("open");
  confirmWindowElement.querySelector("span").innerHTML =
    `write down data named "<strong>${e.target.dataset.name}</strong>" to delete`;
  confirmWindowElement.querySelector("input").value = "";
  confirmWindowBtn.id = e.target.id;
  confirmWindowBtn.dataset.name = e.target.dataset.name;
  confirmWindowBtn.dataset.type = e.target.dataset.type;
}

let prices = [];
let currentGalleryFiles = [];
const categories = JSON.parse(
  document.getElementById("pageData").textContent,
).categories;

//Add main image
function initMainImageUpload() {
  const mainImageInput = document.getElementById("mainImage");
  const imagePreview = document.getElementById("mainImagePreview");
  mainImageInput.addEventListener("change", function () {
    imagePreview.innerHTML = "";

    const file = mainImageInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
      const previewFile = document.createElement("div");
      previewFile.classList.add("preview-item");
      previewFile.innerHTML = `
      <button class="remove-image">×</button>
      <img src="${e.target.result}" alt="image preview">`;
      imagePreview.appendChild(previewFile);
    };
    reader.readAsDataURL(file);
  });

  //Remove Image
  imagePreview.addEventListener("click", function (e) {
    if (e.target.classList.contains("remove-image")) {
      e.target.parentElement.remove();
      mainImageInput.value = "";
    }
  });
}
//Add gallery image

function initGalleryImageUpload() {
  const galleryImagesInput = document.getElementById("galleryImages");
  const galleryPreview = document.getElementById("galleryPreview");

  galleryImagesInput.addEventListener("change", function () {
    if (this.files) {
      const arrayFiles = Array.from(this.files);
      addSelectedArray(arrayFiles);

      arrayFiles.forEach((file, i) => {
        const reader = new FileReader();

        reader.onload = function (e) {
          const previewFile = document.createElement("div");
          previewFile.classList.add("preview-item");
          previewFile.innerHTML = `
        <button class="remove-image" data-index="${i}">×</button>
        <image src=${e.target.result} alt="image preview">`;
          galleryPreview.appendChild(previewFile);
        };
        reader.readAsDataURL(file);
      });
    }
  });

  function addSelectedArray(filesArr) {
    currentGalleryFiles = [...currentGalleryFiles, ...filesArr];
    updateInputFiles(currentGalleryFiles);
  }

  function updateInputFiles(filesArr) {
    const dt = new DataTransfer();
    filesArr.forEach((file) => dt.items.add(file));
    galleryImagesInput.files = dt.files;
  }

  //Remove gallery image
  galleryPreview.addEventListener("click", function (e) {
    const index = e.target.dataset.index;
    currentGalleryFiles.splice(index, 1);
    updateInputFiles(currentGalleryFiles);

    if (e.target.classList.contains("remove-image")) {
      e.target.parentElement.remove();
      console.log(galleryImagesInput.files);
    }
  });
}

//Render Tags
function initTags() {
  const addTag = document.getElementById("addTag");
  const newTag = document.getElementById("newTag");
  const tagsList = document.getElementById("tagsList");
  addTag.addEventListener("click", function () {
    const tag = newTag.value.trim().toLowerCase();
    if (tag) {
      const item = document.createElement("div");
      item.className = "tag-item";
      item.innerHTML = `
      <span>${tag}</span>
      <button type="button" class="remove-tag">×</button>
      <input type="hidden" name="tags[]" value="${tag}">
      `;
      tagsList.appendChild(item);
      newTag.value = "";
    }
  });

  tagsList.addEventListener("click", function (e) {
    if (e.target.classList.contains("remove-tag")) {
      e.target.parentElement.remove();
    }
  });
}

// Add ingredient
function initIngredients() {
  const ingredientsList = document.getElementById("ingredientsList");
  const newIngredient = document.getElementById("newIngredient");
  const addIngredient = document.getElementById("addIngredient");
  addIngredient.addEventListener("click", function () {
    const ingredient = newIngredient.value.trim().toLowerCase();
    if (ingredient) {
      const item = document.createElement("div");
      item.className = "ingredient-item";
      item.innerHTML = `
            <span>${ingredient}</span>
            <button type="button" class="remove-ingredient">×</button>
            <input type="hidden" name="ingredients[]" value="${ingredient}">
            `;
      ingredientsList.appendChild(item);
      newIngredient.value = "";
    }
  });

  // Remove ingredient
  ingredientsList.addEventListener("click", function (e) {
    if (e.target.classList.contains("remove-ingredient")) {
      e.target.parentElement.remove();
    }
  });
}
//Add prices
function initPrices() {
  const pricesList = document.getElementById("pricesList");
  const newCount = document.getElementById("newCount");
  const newPrice = document.getElementById("newPrice");
  const addPeacePrice = document.getElementById("addPiecePrice");

  addPeacePrice.addEventListener("click", function () {
    const priceJson = document.getElementById("pricesJson");

    const count = Math.floor(Number(document.getElementById("newCount").value));
    const bgPrice = Number(document.getElementById("newPrice").value);

    if (count > 0 && bgPrice > 0) {
      prices.push({
        count: count,
        price: bgPrice,
      });

      priceJson.value = JSON.stringify(prices);
    }
    renderPrices();

    newCount.value = "";
    newPrice.value = "";
  });

  function renderPrices() {
    pricesList.innerHTML = "";

    prices.forEach((price, i) => {
      const item = document.createElement("div");
      item.className = "price-item";

      item.innerHTML = `
    <span>${price.count} парчета : ${price.price} лв.</span>
    <button type="button" class="remove-price" data-index=${i}>×</button>
    
    `;
      pricesList.appendChild(item);
    });
    console.log(prices);
  }

  // Remove price
  pricesList.addEventListener("click", function (e) {
    const index = e.target.dataset.index;
    if (e.target.classList.contains("remove-price")) {
      e.target.parentElement.remove();
      prices.splice(index, 1);
      priceJson.value = JSON.stringify(prices);
      renderPrices();
    }
  });
}

//create / edit btn logic///////////////////
const cakeForm = document.getElementById("cakeForm");
const submitBtn = document.getElementById("submitBtn");

submitBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  const formData = new FormData(cakeForm);
  const name = formData.get("name")?.trim();

  const mainImage = document.getElementById("mainImage").files[0];
  if (mainImage) formData.set("mainImage", mainImage);

  if (page === "create" && !mainImage) {
    showErrorMessage("Please select a main image!");
    return;
  }

  if (!name) {
    showErrorMessage("Cake needs a name!");
    return;
  }

  if (page === "edit") {
    await editCake(submitBtn.dataset.id, formData);
    return;
  }

  const checkForName = await checkName(name);

  if (!checkForName.available) {
    showErrorMessage(checkForName.message);
    return;
  }

  await createNewCake(formData);
});

function initSharedFormHandlers() {
  initMainImageUpload();
  initGalleryImageUpload();
  initTags();
  initIngredients();
  initPrices();
}

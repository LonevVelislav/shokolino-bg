//Get cake data from server
const cake = JSON.parse(document.getElementById("pageData").textContent).cake;

const galleryPreview = document.getElementById("galleryPreview");
const priceJson = document.getElementById("pricesJson");

prices = cake.prices || [];
priceJson.value = JSON.stringify(prices);

initSharedFormHandlers();

let keptImages = [...(cake.images?.gallery || [])];

function renderExisitingGalleryImages() {
  keptImages.forEach((imgPath, i) => {
    const previewItem = document.createElement("div");
    previewItem.className = "preview-item existing";

    previewItem.dataset.path = imgPath;
    previewItem.innerHTML = `
      <button type="button" class="remove-existing-image">×</button>
      <img src="${base}${imgPath}" alt="Gallery image">
    `;
    galleryPreview.appendChild(previewItem);
  });

  updateKeptImages();
}

// Remove existing gallery image
galleryPreview.addEventListener("click", function (e) {
  if (e.target.classList.contains("remove-existing-image")) {
    const item = e.target.closest(".preview-item");
    const imgPath = item.dataset.path;
    keptImages = keptImages.filter((img) => img !== imgPath);
    item.remove();
    updateKeptImages();
  }
});

function updateKeptImages() {
  document.getElementById("keptImages").value = JSON.stringify(keptImages);
}

renderExisitingGalleryImages();

if (cake.images?.main) {
  const imagePreview = document.getElementById("mainImagePreview");
  imagePreview.innerHTML = `
    <div class="preview-item existing">
    <button type="button" class="remove-image">×</button>
      <img src="${base}${cake.images.main}" alt="Preview">
    </div>
  `;
}

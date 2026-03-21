const DB = JSON.parse(document.getElementById("pageData").textContent);
const cakeDB = DB.cake;
const filingsDB = DB.filings;
const fruitsDB = DB.fruits;

// Image Gallery Functionality
let imageIndex = 0;
let peacesIndex;
let filingIndex;
let fruitIndex;
document.querySelectorAll(".rotate-image-arrows span").forEach((span) => {
  span.addEventListener("click", (e) => {
    const images = [...document.querySelectorAll(".thumbnail img")].map(
      (img) => img.src,
    );
    const maxIndex = images.length;
    if (e.target.className === "arrow-right" && imageIndex < maxIndex - 1) {
      imageIndex++;
      document.getElementById("mainImage").src = images[imageIndex];
    }

    if (e.target.className === "arrow-left" && imageIndex > 0) {
      imageIndex--;
      document.getElementById("mainImage").src = images[imageIndex];
    }

    // Update active class
    document.querySelectorAll(".thumbnail").forEach((t) => {
      t.classList.remove("active");
    });
    document.querySelectorAll(".thumbnail")[imageIndex].classList.add("active");
  });
});

document.querySelectorAll(".thumbnail").forEach((thumb) => {
  thumb.addEventListener("click", function () {
    // Update main image
    const newImage = this.getAttribute("data-image");
    document.getElementById("mainImage").src = newImage;

    // Update active class
    document
      .querySelectorAll(".thumbnail")
      .forEach((t) => t.classList.remove("active"));
    this.classList.add("active");
  });
});

// Order button animation
document.querySelector(".btn").addEventListener("click", function (e) {
  this.innerHTML = '<i class="fas fa-check"></i> Added to Order!';
  this.style.backgroundColor = "var(--success)";

  setTimeout(() => {
    this.innerHTML = '<i class="fas fa-shopping-cart"></i> Add to Order';
    this.style.backgroundColor = "";
  }, 2000);
  //add to localstorage for cart logic
  const productId = this.id;

  const productName = cakeDB.name;
  const productImage = cakeDB.images.main;
  const productPeaces = cakeDB.prices[peacesIndex].count;
  const totalPrice =
    cakeDB.prices[peacesIndex].price +
    (filingsDB[filingIndex]?.price ?? 0) * productPeaces +
    (fruitsDB[fruitIndex]?.price ?? 0) * productPeaces;

  const item = {
    id: productId,
    name: productName,
    image: productImage,
    price: totalPrice,
    pieces: productPeaces,
  };

  cartOperations.addItem(item);
  cartRenderOperations.renderCart();
  cartRenderOperations.showCart();
  setTimeout(() => {
    cartRenderOperations.hideCart();
  }, 4000);
});

const priceSection = document.querySelector(".price-section");
const piecesCountSelect = document.querySelector(".pieces-count-select");

piecesCountSelect.addEventListener("change", function (e) {
  const option = e.target.options[e.target.selectedIndex];
  if (this.value) {
    document.getElementById(cakeDB._id).classList.remove("unclickable");

    const buttonId = option.id;
    peacesIndex = buttonId;

    renderPrice();
  }

  if (this.value === "") {
    priceSection.innerHTML = "";
    priceSection.innerHTML = "Изберете брой парчета.";
    document.getElementById(cakeDB._id).classList.add("unclickable");
    peacesIndex = null;
  }
});

//filing btn logic
const h2 = document.querySelector(".filing-section h2");
const filingButtons = document
  .querySelectorAll(".filing-image-preview")
  .forEach((btn) => {
    btn.addEventListener("click", function (e) {
      filingIndex = e.target.id;

      document
        .querySelectorAll(".filing-image-preview")
        .forEach((btn) => btn.classList.remove("active"));

      e.target.classList.add("active");
      if (peacesIndex) {
        renderPrice();
      }

      h2.textContent = `${e.target.dataset.name} - ${filingsDB[filingIndex].price.toFixed(2)} €`;
    });
  });

//render Price based on indexes
function renderPrice() {
  const productPeaces = cakeDB.prices[peacesIndex].count;
  const totalPrice =
    cakeDB.prices[peacesIndex].price +
    (filingsDB[filingIndex]
      ? filingsDB[filingIndex]?.price * productPeaces
      : 0) +
    (fruitsDB[fruitIndex]?.price
      ? fruitsDB[fruitIndex]?.price * productPeaces
      : 0);
  priceSection.style.transform = "scale(1.2)";

  priceSection.innerHTML = `<div>
          <span class="priceEUR">${totalPrice.toFixed(2)}</span> € /
          <span class="priceBGN">${(totalPrice * 1.95583).toFixed(2)}</span> лв.
          </div>`;

  setTimeout(() => {
    priceSection.style.transform = "scale(1)";
  }, 200);
}

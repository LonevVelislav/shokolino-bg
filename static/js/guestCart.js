window.cartStorage = {
  CART_KEY: "guest_cart",

  getCart: function () {
    const cartJson = localStorage.getItem(this.CART_KEY);
    return cartJson ? JSON.parse(cartJson) : null;
  },

  saveCart: function (cart) {
    cart.updated = new Date().toISOString();
    localStorage.setItem(this.CART_KEY, JSON.stringify(cart));

    return cart;
  },

  createCart: function () {
    const newCart = {
      id: "guest-cart-" + Date.now(),
      items: [],
      total: 0,
      itemCount: 0,
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    };

    return this.saveCart(newCart);
  },

  getOrCreateCart: function () {
    let cart = this.getCart();
    if (!cart) {
      cart = this.createCart();
    }

    return cart;
  },

  clearCart: function () {
    localStorage.removeItem(this.CART_KEY);
  },

  hasCart: function () {
    return localStorage.getItem(this.CART_KEY) !== null;
  },
};
window.cartOperations = {
  addItem: function (product, quantity = 1) {
    const cart = cartStorage.getOrCreateCart();

    const existingItemIndex = cart.items.findIndex(
      (item) => item.id === product.id && item.pieces === product.pieces,
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += quantity;
      cart.items[existingItemIndex].total =
        cart.items[existingItemIndex].price *
        cart.items[existingItemIndex].quantity;
    } else {
      const cartItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        pieces: product.pieces,
        quantity: quantity,
        total: product.price * quantity,
        image: product.image,
      };

      cart.items.push(cartItem);
    }

    this.updateCartTotals(cart);
    return cartStorage.saveCart(cart);
  },

  updateCartTotals: function (cart) {
    cart.itemCount = cart.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );
    cart.total = cart.items.reduce((total, item) => total + item.total, 0);
  },

  removeItem: function (id, pieces) {
    const cart = cartStorage.getOrCreateCart();
    cart.items = cart.items.filter(
      (item) => !(item.id === id && item.pieces === pieces * 1),
    );

    this.updateCartTotals(cart);
    return cartStorage.saveCart(cart);
  },

  updateQuantity: function (id, pieces, quantity) {
    const cart = cartStorage.getOrCreateCart();

    const item = cart.items.find(
      (item) => item.id === id && item.pieces === pieces * 1,
    );

    if (item) {
      item.quantity = quantity; // Prevent negative quantities
      item.total = item.price * item.quantity;
      if (item.quantity === 0) {
        return this.removeItem(id, pieces);
      }
    }
    this.updateCartTotals(cart);
    return cartStorage.saveCart(cart);
  },
};

//aside cart render logic

const cartButtons = document.querySelectorAll(".cart-info");
const cartSidebar = document.getElementById("cartSidebar");
const closeCartButton = document.getElementById("closeCart");
const overlay = document.getElementById("overlay");
const cartItems = document.querySelectorAll(".cart-items");
const totalEUR = document.querySelectorAll(".EUR");
const totalBGN = document.querySelectorAll(".BGN");
const subTotal = document.querySelectorAll(".subtotal");

window.cartRenderOperations = {
  showCart: function () {
    if (cartSidebar.classList.contains("active")) {
      this.hideCart();
    } else {
      cartSidebar.classList.add("active");
      overlay.classList.add("active");
    }
  },

  hideCart: function () {
    cartSidebar.classList.remove("active");
    overlay.classList.remove("active");
  },
  renderCart: function () {
    cartItems.forEach((el) => {
      el.innerHTML = "";
    });
    const cart = cartStorage.getOrCreateCart();

    subTotal.forEach((el) => (el.textContent = cart.itemCount));
    totalBGN.forEach(
      (el) =>
        (el.textContent = (cart.total * 1.95583).toFixed(2) + " " + "лв."),
    );
    totalEUR.forEach(
      (el) => (el.textContent = cart.total.toFixed(2) + " " + "€"),
    );

    cart.items.forEach((item) => {
      const div = document.createElement("div");
      div.classList.add("cart-item");
      div.innerHTML = ` <div class="item-image">
    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
  </div>
  
  
  <div class="item-info">
    <div class="item-name">${item.name}</div>
     <div class="item-name">${item.pieces} парчета</div>
    <div class="item-price">${(item.price * item.quantity).toFixed(2)} €</div>
  </div>
  
  
  <div class="item-quantity">
    <button class="quantity-btn minus" data-id="${item.id}" data-pieces="${
      item.pieces
    }" data-quantity="${item.quantity}">-</button>
    <span>${item.quantity}</span>
    
    <button class="quantity-btn plus" data-id="${item.id}" data-pieces="${
      item.pieces
    }"  data-quantity="${item.quantity}">+</button>
    <button class="remove-item" data-id="${item.id}" data-pieces="${
      item.pieces
    }" data-quantity="${item.quantity}">&times;</button>
  </div>`;

      cartItems.forEach((el) => el.appendChild(div));
    });
    //minus button listener
    document.querySelectorAll(".minus").forEach((button) =>
      button.addEventListener("click", () => {
        cartOperations.updateQuantity(
          button.dataset.id,
          button.dataset.pieces,
          button.dataset.quantity * 1 - 1,
        );
        cartRenderOperations.renderCart();
      }),
    );
    //plus button listener
    document.querySelectorAll(".plus").forEach((button) =>
      button.addEventListener("click", () => {
        cartOperations.updateQuantity(
          button.dataset.id,
          button.dataset.pieces,
          button.dataset.quantity * 1 + 1,
        );
        cartRenderOperations.renderCart();
      }),
    );

    //remove item button listener
    document.querySelectorAll(".remove-item").forEach((button) => {
      button.addEventListener("click", () => {
        cartOperations.removeItem(button.dataset.id, button.dataset.pieces);
        cartRenderOperations.renderCart();
      });
    });
  },
};

cartButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    cartRenderOperations.showCart();
  });
});
closeCartButton.addEventListener("click", () =>
  cartRenderOperations.hideCart(),
);

cartRenderOperations.renderCart();

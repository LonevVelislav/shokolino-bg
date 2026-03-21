const adminForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitLoginBtn = document.querySelector(".auth-button");

submitLoginBtn.addEventListener("click", async function (e) {
  const formData = new FormData(adminForm);
  const data = Object.fromEntries(formData);

  const { email, password } = data;

  if (!email || !password) {
    showErrorMessage("email or password field are empty!");
  }
  if (email && password) {
    loginAdmin(data);
  }
});

async function loginAdmin(object) {
  const { email, password } = object;

  renderSpinner();
  try {
    const response = await fetch(`${base}/user/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(object),
    });
    if (!response.ok) {
      throw new Error("Network error");
    }

    const result = await response.json();
    if (result.success && result.redirect) {
      window.location.href = result.redirect;
      return;
    }
    if (!result.success) {
      showErrorMessage(result.error);
    }
  } catch (error) {
    console.error("Failed to login", error);
  } finally {
    renderSpinner();
  }
}

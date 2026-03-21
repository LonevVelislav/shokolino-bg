////API calls///////////////////////
async function checkName(name) {
  renderSpinner();
  try {
    const response = await fetch(`${base}/cakes/check-name`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ name }),
    });

    return await response.json();
  } catch (error) {
    console.error("Error checking cake name:", error);
    return { available: false, error: "Server error" };
  } finally {
    renderSpinner();
  }
}

async function createNewCake(formData) {
  renderSpinner();
  try {
    const response = await fetch(`${base}/cakes`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Network error");

    const result = await response.json();

    if (result.success && result.redirect) {
      window.location.href = result.redirect;
      return;
    }

    if (!result.success) showErrorMessage(result.error);
  } catch (error) {
    console.error("Failed to create Cake", error);
  } finally {
    renderSpinner();
  }
}

async function editCake(cakeId, formData) {
  renderSpinner();

  try {
    const response = await fetch(`${base}/cakes/${cakeId}?_method=PUT`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Network error");

    const result = await response.json();

    if (result.success && result.redirect) {
      window.location.href = result.redirect;
      return;
    }

    if (!result.success) showErrorMessage(result.error);
  } catch (error) {
    console.error("Failed to edit Cake", error);
  } finally {
    renderSpinner();
  }
}

async function deleteCake(cakeId) {
  renderSpinner();

  try {
    const response = await fetch(`${base}/cakes/${cakeId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Failed to delete");
    }
    const result = await response.json();
    if (result.success) {
      //remove dom element of deleted cake
      document
        .querySelector(`[data-cake-id="${cakeId}"]`)
        ?.closest(".preview-card")
        ?.remove();
    }
  } catch (error) {
    console.error("Failed to delete Cake", error);
  } finally {
    renderSpinner();
  }
}

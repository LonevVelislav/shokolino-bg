const categories = JSON.parse(
  document.getElementById("pageData").textContent,
).categories;

//post new category on the server side
async function postNewCategory(category) {
  renderSpinner();
  console.log(category);
  try {
    const response = await fetch(`${base}/data`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: category }),
    });

    const result = await response.json();

    if (result.success && result.redirect) {
      window.location.href = result.redirect;
      return;
    }
    if (!result.success) {
      showErrorMessage(result.error);
      throw new Error(result.error || "Failed to add category");
    }
  } catch (error) {
    console.error("Failed to add category", error);
  } finally {
    renderSpinner();
  }
}

//post new tag on the server side
async function postNewTag(categoryId, tag) {
  renderSpinner();
  try {
    const response = await fetch(`${base}/data/${categoryId}/tags`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tag }),
    });

    const result = await response.json();

    if (result.success && result.redirect) {
      window.location.href = result.redirect;
      return;
    }
    if (!result.success) {
      showErrorMessage(result.error);
      throw new Error(result.error || "Failed to add tag");
    }
  } catch (error) {
    console.error("Failed to add tag", error);
  } finally {
    renderSpinner();
  }
}

//post new filing or fruit on the server side
async function postNewFiling(categoryId, formData) {
  renderSpinner();
  try {
    const response = await fetch(`${base}/data/${categoryId}/filings`, {
      method: "PATCH",
      body: formData,
    });

    const result = await response.json();

    if (result.success && result.redirect) {
      window.location.href = result.redirect;
    }

    if (!result.success) {
      showErrorMessage(result.error);
      throw new Error(result.error || "Failed to add filing");
    }
  } catch (err) {
    console.error("Failed to add filing", err);
  } finally {
    renderSpinner();
  }
}

//delete category
async function deleteCategory(id) {
  renderSpinner();
  try {
    const response = await fetch(`${base}/data/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();

    if (result.success && result.redirect) {
      window.location.href = result.redirect;
    }

    if (!result.success) {
      showErrorMessage(result.error);
      throw new Error(result.error || "Failed to delete category");
    }
  } catch (err) {
    console.error("Failed to delete category", err);
  } finally {
    renderSpinner();
  }
}

//delete tag
async function deleteTag(categoryId, tagIndex) {
  renderSpinner();
  try {
    const response = await fetch(
      `${base}/data/${categoryId}/tags/${tagIndex}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    const result = await response.json();
    if (result.success && result.redirect) {
      window.location.href = result.redirect;
    }

    if (!result.success) {
      showErrorMessage(result.error);
      throw new Error(result.error || "Failed to delete tag");
    }
  } catch (err) {
    console.error("Failed to delete filing", err);
  } finally {
    renderSpinner();
  }
}

//delete flavor
async function deleteFlavor(categoryId, flavorId) {
  renderSpinner();

  try {
    const response = await fetch(
      `${base}/data/${categoryId}/flavors/${flavorId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    const result = await response.json();

    if (result.success && result.redirect) {
      window.location.href = result.redirect;
    }

    if (!result.success) {
      showErrorMessage(result.error);
      throw new Error(result.error || "Failed to delete category");
    }
  } catch (err) {
    console.error("Failed to delete filing", err);
  } finally {
    renderSpinner();
  }
}

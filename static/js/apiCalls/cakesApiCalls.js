async function loadCakes(query) {
  renderSpinner();

  try {
    const response = await fetch(`${base}/cakes?${query}`, {
      headers: {
        Accept: "application/json", // REQUIRED HEADER
      },
    });
    if (!response.ok) {
      renderSpinner();
      throw new Error("Network error");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to load cakes", error);
  } finally {
    renderSpinner();
  }
}

const router = require("express").Router();
const Cake = require("../_models/Cake");

router.get("/", async (req, res) => {
  try {
    return res.render("cart", {
      page: "cart",
      base: req.app.locals.base,
    });
  } catch (err) {
    res.status(404).render("404", {
      error: "Failed to find orders",
      base: req.app.locals.base,
    });
  }
});

module.exports = router;

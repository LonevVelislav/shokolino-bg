const router = require("express").Router();
const Cake = require("../_models/Cake");
const dataStorage = require("../db/data");

const { isAdmin } = require("../middlewares/authMiddlewares");

router.get("/", async (req, res) => {
  let cakes = await Cake.find().lean();
  cakes = [...cakes].sort(() => 0.5 - Math.random()).slice(0, 6); //shuffle items
  const all = dataStorage.getAll();

  res.render("home", {
    page: "home",
    cakes,
    req,
    base: req.app.locals.base,
  });
});

router.get("/contacts", async (req, res) => {
  res.render("contacts", {
    page: "contacts",
    base: req.app.locals.base,
  });
});

router.get("/projects", async (req, res) => {
  res.render("projects", {
    page: "projects",
    base: req.app.locals.base,
  });
});

router.get("/404", (req, res) => {
  res.status(404).render("404", {
    page: "404",
    base: req.app.locals.base,
  });
});

router.post("/hero-frame", (req, res) => {
  const item = req.body;
  console.log(item);
});

module.exports = router;

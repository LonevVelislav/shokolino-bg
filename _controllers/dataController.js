const router = require("express").Router();
const Category = require("../_models/Category");
const Cake = require("../_models/Cake");
const fs = require("fs").promises;
const path = require("path");
const uploadFilings = require("../utils/multer").uploadFilings;
const processImage = require("../utils/sharp").processImage;

const { isAdmin } = require("../middlewares/authMiddlewares");
const { extractErrorMsg } = require("../utils/errorHandler");

router.get("/", isAdmin, async (req, res) => {
  try {
    const categories = await Category.find();

    res.render("data", {
      page: "data",
      categories,
      base: req.app.locals.base,
    });
  } catch (error) {
    res.status(500).render("404", {
      error: "Failed to find data",
      base: req.app.locals.base,
    });
  }
});

router.post("/", isAdmin, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Category name is required",
        redirect: false,
      });
    }
    await Category.create(req.body);

    res.json({
      success: true,
      message: "Category added",
      redirect: `${req.app.locals.base}/data`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: extractErrorMsg(error),
      redirect: false,
    });
  }
});

router.patch(
  "/:categoryId/filings",
  isAdmin,
  uploadFilings,
  async (req, res) => {
    const { name, price, type } = req.body;
    const categoryId = req.params.categoryId;
    let image = null;

    const categoryToPatch = await Category.findById(categoryId);
    if (!categoryToPatch) return;

    if (req.files && req.files["image"]) {
      const originalPath = req.files["image"][0].path;
      const processedPath = `${originalPath}-processed.jpg`; // Simple append

      await processImage(originalPath, processedPath, {
        maxWidth: 800, // Smaller since it's just a filing/flavor image
        quality: 85,
      });

      image = processedPath.replace("static", "");
    }

    categoryToPatch.flavors.push({ name, price, image, type });
    await categoryToPatch.save();

    try {
      res.json({
        success: true,
        message: "Filing added to category",
        redirect: `${req.app.locals.base}/data`,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: extractErrorMsg(error),
        redirect: false,
      });
    }
  },
);

router.delete("/:id", isAdmin, async (req, res) => {
  const { id } = req.params;

  const deletedCategory = await Category.findByIdAndDelete(id);
  if (!deletedCategory) return;
  //remove the category from cake db
  await Cake.updateMany(
    {
      categories: deletedCategory.name,
    },
    { $pull: { categories: deletedCategory.name } },
  );
  //remove all filings images
  if (deletedCategory.flavors && deletedCategory.flavors.length > 0) {
    deletedCategory.flavors.forEach(async function (flavor) {
      if (flavor.image) {
        const mainImagePath = path.join("static", flavor.image);
        try {
          await fs.unlink(mainImagePath);
        } catch (err) {}
      }
    });
  }

  try {
    res.json({
      success: true,
      message: "Category deleted",
      redirect: `${req.app.locals.base}/data`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: extractErrorMsg(error),
      redirect: false,
    });
  }
});

router.delete("/:categoryId/flavors/:flavorId", isAdmin, async (req, res) => {
  const { categoryId, flavorId } = req.params;
  const category = await Category.findById(categoryId);
  const flavor = category.flavors.id(flavorId);

  if (flavor.image) {
    const mainImagePath = path.join("static", flavor.image);
    try {
      await fs.unlink(mainImagePath);
    } catch (err) {}
  }

  await Category.findByIdAndUpdate(
    categoryId,
    { $pull: { flavors: { _id: flavorId } } },
    { new: true },
  );

  try {
    res.json({
      success: true,
      message: "Filing deleted",
      redirect: `${req.app.locals.base}/data`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: extractErrorMsg(error),
      redirect: false,
    });
  }
});

module.exports = router;

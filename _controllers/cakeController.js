const router = require("express").Router();
const Cake = require("../_models/Cake");
const Category = require("../_models/Category");
const upload = require("../utils/multer").upload;
const processImage = require("../utils/sharp").processImage;
const fs = require("fs").promises;
const path = require("path");

const { isAdmin } = require("../middlewares/authMiddlewares");
const { extractErrorMsg } = require("../utils/errorHandler");

async function renderCakesPage(req, res, activeFilter) {
  try {
    const queryObject = { ...req.query };

    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    // Check if user has actually searched/filtered
    const hasSearchParams =
      queryObject.search || queryObject.category || queryObject.tag;

    const categories = await Category.find();

    // No search params on initial load — render empty state (cakes only)
    if (!hasSearchParams && activeFilter) {
      const templateVars = {
        page: "cakes",
        req,
        cakes: [],
        categories,
        queryObject,
        totalPages: 0,
        base: req.app.locals.base,
        initialLoad: true,
      };

      return res.render("cakes", templateVars);
    }

    let query = {};

    if (queryObject.category && queryObject.category !== "all") {
      const categories = queryObject.category
        .split(",")
        .map((cat) => cat.trim())
        .filter(Boolean);
      query.categories = { $in: categories.map((cat) => new RegExp(cat, "i")) };
    }

    if (queryObject.tag) {
      const tags = queryObject.tag
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
      query.tags = { $in: tags.map((tag) => new RegExp(tag, "i")) };
    }

    if (queryObject.search) {
      const searchWords = queryObject.search
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0);
      const wordRegexes = searchWords.map((word) => new RegExp(word, "i"));
      query = {
        $and: wordRegexes.map((regex) => ({
          $or: [
            { name: { $regex: regex } },
            { categories: { $regex: regex } },
            { tags: { $regex: regex } },
            { description: { $regex: regex } },
            { allergens: { $regex: regex } },
          ],
        })),
      };
    }

    query.active = activeFilter; // 👈 true or false depending on route

    const [cakes, totalItems] = await Promise.all([
      Cake.find(query)
        .limit(limit + 1)
        .skip(skip)
        .lean(),
      Cake.countDocuments(query),
    ]);

    const hasMore = cakes.length > limit;
    const results = hasMore ? cakes.slice(0, limit) : cakes;
    const totalPages = Math.ceil(totalItems / limit);
    if (activeFilter) {
      if (req.accepts("html")) {
        return res.render("cakes", {
          page: "cakes",
          req,
          cakes: results,
          categories,
          queryObject,
          totalPages,
          base: req.app.locals.base,
        });
      } else {
        res.json({ cakes: results, totalPages });
      }
    } else {
      if (req.accepts("html")) {
        return res.render("seasonal", {
          page: "seasonal",
          req,
          cakes: results,
          categories,
          queryObject,
          totalPages,
          base: req.app.locals.base,
        });
      } else {
        res.json({ cakes: results, totalPages });
      }
    }
  } catch (err) {
    res.status(500).render("404", {
      error: "Failed to search cakes",
      base: req.app.locals.base,
    });
  }
}

router.get("/", async (req, res) => {
  renderCakesPage(req, res, true);
});
router.get("/seasonal", isAdmin, async (req, res) => {
  renderCakesPage(req, res, false);
});

router.get("/create", isAdmin, async (req, res) => {
  const categories = await Category.find();
  res.render("create", {
    page: "create",
    categories,
    base: req.app.locals.base,
  });
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const cake = await Cake.findById(id);
  const categories = await Category.find({
    name: { $in: cake.categories },
  });

  const flavors = categories.flatMap((cat) => cat.flavors);
  const filings = flavors.filter((el) => el.type === "filing");
  const fruits = flavors.filter((el) => el.type === "fruit");

  res.status(200).render("cake", {
    page: "cake",
    cake,
    filings,
    fruits,
    base: req.app.locals.base,
    originalUrl: req.originalUrl,
  });
});

router.get("/edit/:id", isAdmin, async (req, res) => {
  const categories = await Category.find();
  const { id } = req.params;
  const cake = await Cake.findById(id);

  res.status(201).render("edit", {
    page: "edit",
    cake,
    categories,
    base: req.app.locals.base,
    originalUrl: req.originalUrl,
  });
});

router.post("/check-name", isAdmin, async (req, res) => {
  const { name } = req.body;

  try {
    const existingCake = await Cake.findOne({ name });
    if (existingCake) {
      return res.json({
        available: false,
        message: "A cake with this name already exists",
      });
    }

    res.json({
      available: true,
      message: "Name is available",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: extractErrorMsg(error),
      redirect: false,
    });
  }
});

router.post("/", isAdmin, upload, async (req, res) => {
  const {
    name,
    description,
    categories,
    tags,
    ingredients,
    allergens,
    pricesJson,
  } = req.body;

  try {
    const prices = pricesJson
      ? JSON.parse(pricesJson).map((p) => ({
          count: Number(p.count),
          price: Number(p.price),
        }))
      : [];

    let mainImage = null;
    // Process main image with Sharp
    if (req.files["mainImage"]) {
      const originalPath = req.files["mainImage"][0].path;
      const processedPath = `${originalPath}-processed.jpg`; // Simple append
      await processImage(originalPath, processedPath, {
        maxWidth: 1920,
        quality: 85,
      });
      mainImage = processedPath.replace("static", "");
    }

    let galleryImages = [];
    // Process gallery images with Sharp
    if (req.files["galleryImages"]) {
      for (const file of req.files["galleryImages"]) {
        const originalPath = file.path;
        const processedPath = `${originalPath}-processed.jpg`; // Simple append
        await processImage(originalPath, processedPath, {
          maxWidth: 1920,
          quality: 85,
        });
        galleryImages.push(processedPath.replace("static", ""));
      }
    }

    const categoriesArray = Array.isArray(categories)
      ? categories
      : categories
        ? [categories]
        : [];

    const tagsArray = Array.isArray(tags) ? tags : tags ? [tags] : [];

    const ingredientsArray = Array.isArray(ingredients)
      ? ingredients
      : ingredients
        ? [ingredients]
        : [];

    const allergensArray = Array.isArray(allergens)
      ? allergens
      : allergens
        ? [allergens]
        : [];

    const newCake = {
      name,
      description,
      categories: categoriesArray,
      tags: tagsArray,
      ingredients: ingredientsArray,
      allergens: allergensArray,
      prices,
      images: {
        main: mainImage,
        gallery: galleryImages,
      },
      createdAt: new Date(),
    };

    await Cake.create(newCake);

    res.json({
      success: true,
      message: "Cake added",
      redirect: `${req.app.locals.base}/cakes`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: extractErrorMsg(error),
      redirect: false,
    });
  }
});

router.put("/:id", isAdmin, upload, async (req, res) => {
  const {
    name,
    description,
    categories,
    tags,
    ingredients,
    allergens,
    pricesJson,
    keptImages,
  } = req.body;

  try {
    const cake = await Cake.findById(req.params.id);

    if (!cake) {
      return res.status(404).json({
        success: false,
        error: "Cake not found",
        redirect: `${req.app.locals.base}/cakes`,
      });
    }

    const prices = pricesJson
      ? JSON.parse(pricesJson).map((p) => ({
          count: Number(p.count),
          price: Number(p.price),
        }))
      : cake.prices;

    // Process new main image with Sharp
    let mainImage = cake.images.main;

    if (req.files["mainImage"]) {
      try {
        const oldImagePath = path.join("static", cake.images.main);
        await fs.unlink(oldImagePath);
      } catch (err) {}

      const originalPath = req.files["mainImage"][0].path;
      const processedPath = `${originalPath}-processed.jpg`; // Simple append

      await processImage(originalPath, processedPath, {
        maxWidth: 1920,
        quality: 85,
      });

      mainImage = processedPath.replace("static", "");
    }

    let galleryImages = [];

    if (keptImages) {
      try {
        galleryImages = JSON.parse(keptImages);

        const removedImages = cake.images.gallery.filter(
          (img) => !galleryImages.includes(img),
        );

        for (const img of removedImages) {
          try {
            const imgPath = path.join("static", img);
            await fs.unlink(imgPath);
          } catch (err) {}
        }
      } catch (err) {
        galleryImages = cake.images.gallery;
      }
    }

    // Process new gallery images with Sharp
    if (req.files["galleryImages"]) {
      const newImages = [];

      for (const file of req.files["galleryImages"]) {
        const originalPath = file.path;
        const processedPath = `${originalPath}-processed.jpg`; // Simple append

        await processImage(originalPath, processedPath, {
          maxWidth: 1920,
          quality: 85,
        });

        newImages.push(processedPath.replace("static", ""));
      }

      galleryImages = [...galleryImages, ...newImages];
    }

    const categoriesArray = Array.isArray(categories)
      ? categories
      : categories
        ? [categories]
        : [];

    const tagsArray = Array.isArray(tags) ? tags : tags ? [tags] : [];

    const ingredientsArray = Array.isArray(ingredients)
      ? ingredients
      : ingredients
        ? [ingredients]
        : [];

    const allergensArray = Array.isArray(allergens)
      ? allergens
      : allergens
        ? [allergens]
        : [];

    const updatedCake = {
      name,
      description,
      categories: categoriesArray,
      tags: tagsArray,
      ingredients: ingredientsArray,
      allergens: allergensArray,
      prices,
      images: {
        main: mainImage,
        gallery: galleryImages,
      },
      updatedAt: new Date(),
    };

    await Cake.findByIdAndUpdate(req.params.id, updatedCake, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: "Cake edited",
      redirect: `${req.app.locals.base}/cakes`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: extractErrorMsg(error),
      redirect: false,
    });
  }
});

router.get("/:id/toggle", async (req, res) => {
  try {
    const cake = await Cake.findById(req.params.id);

    if (!cake) {
      return res.status(404).json({ error: "Cake not found" });
    }

    cake.active = !cake.active;
    await cake.save();

    res.redirect(`${req.app.locals.base}/cakes`);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const cake = await Cake.findById(req.params.id);

    if (!cake) {
      return res.status(404).json({ error: "Cake not found" });
    }

    if (cake.images.main) {
      const mainImagePath = path.join("static", cake.images.main);
      try {
        await fs.unlink(mainImagePath);
      } catch (err) {}
    }

    if (cake.images.gallery && cake.images.gallery.length > 0) {
      for (const imageUrl of cake.images.gallery) {
        const imagePath = path.join("static", imageUrl);
        try {
          await fs.unlink(imagePath);
        } catch (err) {}
      }
    }

    await Cake.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Cake deleted",
      redirect: `${req.app.locals.base}/cakes`,
    });
  } catch (error) {
    if (req.accepts("html")) {
      res.status(500).redirect(`${req.app.locals.base}/cakes`);
    } else {
      res.status(500).json({ error: "Failed to delete cake" });
    }
  }
});

module.exports = router;

const router = require("express").Router();
const Cake = require("../_models/Cake");
const fs = require("fs").promises;
const path = require("path");

router.get("/delete-test-data", async (req, res) => {
  await Cake.deleteMany({});
  const imagesPath = path.join("static", "uploads");
  try {
    const files = await fs.readdir(imagesPath);

    for (const file of files) {
      const filePath = path.join(imagesPath, file);
      const stat = await fs.stat(filePath);
      if (stat.isFile()) {
        await fs.unlink(filePath);
      }
    }
  } catch (err) {
    return err.message;
  }

  return res.send("All cakes deleted");
});

module.exports = router;

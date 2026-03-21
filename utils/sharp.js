const sharp = require("sharp");
const fs = require("fs").promises;

async function processImage(inputPath, outputPath, options = {}) {
  const { maxWidth = 1200, quality = 85 } = options;

  await sharp(inputPath)
    .resize(maxWidth, null, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality })
    .toFile(outputPath);

  await fs.unlink(inputPath);
}

module.exports = {
  processImage,
};

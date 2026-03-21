const mongoose = require("mongoose");

const flavorSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    maxlength: [30, "Name cannot exceed 30 characters"],
  },
  image: {
    type: String,
    match: /\.(jpg|jpeg|png|webp|avif)$/i,
  },
  price: {
    type: Number,
  },
  type: {
    type: String,
    enum: ["filing", "fruit"],
  },

  // Брауни с течен шоколад
  // Ванилов крем
  // Червено кадифе
  // Морковена
  // Чийзкрем с кексов блат
  // Шампанско с ягода
  // Лате
});

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Category name is required"],
    trim: true,
    maxlength: [30, "Name cannot exceed 30 characters"],
    unique: true,
  },

  flavors: [flavorSchema],
});

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;

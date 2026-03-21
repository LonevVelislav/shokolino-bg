const mongoose = require("mongoose");

const cakeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Cake name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
      unique: true,
    },
    description: {
      type: String,
      maxlength: 500,
    },
    prices: [{ count: Number, price: Number, _id: false }],
    categories: {
      type: [String],
    },
    tags: {
      type: [String],
    },
    ingredients: {
      type: [String],
    },
    allergens: {
      type: [String],
      default: [],
    },
    layers: {
      type: Number,
      min: 1,
      max: 10,
    },
    images: {
      main: {
        type: String,
        required: true,
        validate: {
          validator: function (v) {
            return /\.(jpg|jpeg|png|webp|avif)$/i.test(v);
          },
          message: (props) => `${props.value} is not a valid image format!`,
        },
      },
      gallery: [String], // Additional images
    },
    active: {
      type: Boolean,
      default: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true }, // Include virtuals when converted to JSON
    toObject: { virtuals: true },
  },
);

// Update timestamp on save
cakeSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Compound index for search optimization
cakeSchema.index({
  name: "text",
  description: "text",
  category: 1,
});

const Cake = mongoose.model("Cake", cakeSchema);

module.exports = Cake;

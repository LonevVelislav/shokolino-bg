const Category = require("../_models/Category");
const Cake = require("../_models/Cake");

async function attachGlobalData(req, res, next) {
  try {
    const categories = await Category.find().select("name -_id").lean();

    // Aggregate tags per category
    const tagsPerCategory = await Cake.aggregate([
      { $match: { active: true } },
      { $unwind: "$categories" }, // break category arrays
      { $unwind: "$tags" }, // break tags arrays
      {
        $group: {
          _id: "$categories", // group by category
          tags: { $addToSet: "$tags" }, // unique tags
        },
      },
    ]);

    // Convert aggregation result into easy lookup object
    const formatted = {};
    const allTagsSet = new Set();

    tagsPerCategory.forEach((item) => {
      const sortedTags = item.tags.sort((a, b) => a.localeCompare(b, "bg"));

      formatted[item._id] = sortedTags;

      sortedTags.forEach((tag) => {
        allTagsSet.add(tag);
      });
    });

    formatted.all = [];

    res.locals.categories = categories;
    res.locals.tagsObject = formatted;
    res.locals.queryObject = null;

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = attachGlobalData;

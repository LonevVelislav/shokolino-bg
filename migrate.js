const mongoose = require("mongoose");

require("dotenv").config();

const DB = process.env.DB;

async function migrate() {
  await mongoose.connect(DB);
  const result = await mongoose.connection
    .collection("cakes")
    .updateMany({ active: { $exists: false } }, { $set: { active: true } });

  console.log(`Updated ${result.modifiedCount} documents`);
  await mongoose.disconnect();
}

migrate();

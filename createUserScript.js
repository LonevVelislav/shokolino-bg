require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./_models/User");

async function createAdmin(userData) {
  try {
    await mongoose.connect(process.env.DB);

    const user = await User.create(userData);

    console.log("User created successfully:");
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);
    console.log(`Created At: ${user.createdAt}`);

    process.exit(0);
  } catch (err) {
    console.error("Error creating user:", err.message);
    if (err.code === 11000) {
      console.log("Email in use!");
    } else {
      console.log(err.message);
    }

    process.exit(1);
  }
}

createAdmin({
  email: "admin@gmail.com",
  password: "admin123456",
  role: "admin",
});

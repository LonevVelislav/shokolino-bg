require("dotenv").config();
const jwt = require("./jwt");
const SECRET = process.env.SECRET;

exports.signToken = async (res, payload) => {
  const token = await jwt.sign(payload, SECRET, { expiresIn: "1h" });
  res.cookie("token", token, { httpOnly: true });
};

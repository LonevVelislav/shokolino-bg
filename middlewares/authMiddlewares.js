require("dotenv").config();
const jwt = require("../utils/jwt");

exports.setAuth = async (req, res, next) => {
  const token = req.cookies["token"];
  if (token) {
    try {
      const decodedToken = await jwt.verify(token, process.env.SECRET);
      req.user = decodedToken;
      if (decodedToken.role === "admin") {
        res.locals.isAdmin = true;
      }
      next();
    } catch (err) {
      res.clearCookie("token");
      res.redirect("/");
    }
  } else {
    next();
  }
};

exports.isAdmin = async (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.redirect("/404");
    return;
  }
};

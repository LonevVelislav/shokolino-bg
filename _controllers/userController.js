const router = require("express").Router();
const User = require("../_models/User");

const { extractErrorMsg } = require("../utils/errorHandler");
const { signToken } = require("../utils/signToken");

router.get("/login", (req, res) => {
  res.render("login", {
    page: "login",
    errMessage: null,
    base: req.app.locals.base,
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      throw new Error("Proveide email and password !");
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.correctPassword(password, user.password))) {
      throw new Error("Email or password are invalid !");
    }

    user.lastLogin = Date.now();
    await user.save();

    const payload = {
      _id: user._id,
      role: user.role,
      email,
    };

    await signToken(res, payload);

    res.status(200).json({
      success: true,
      message: "logged in",
      redirect: `${req.app.locals.base}` || "/",
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: extractErrorMsg(error),
      redirect: false,
    });
  }
});

router.get("/logout", (req, res) => {
  res.clearCookie("token");
  req.app.locals.base ? res.redirect(req.app.locals.base) : res.redirect("/");
});

module.exports = router;

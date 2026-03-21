const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const expressLayouts = require("express-ejs-layouts");
const routes = require("./routes");
const methodOverride = require("method-override");

const { setAuth } = require("./middlewares/authMiddlewares");

const app = express();

app.set("trust proxy", 1);

require("dotenv").config();
const BASE = process.env.BASE; //locals for server hosting
const PORT = process.env.PORT || 4001;
const DB = process.env.DB;
app.locals.base = BASE;

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"], // everything else from your domain
        scriptSrc: ["'self'", "https://cdnjs.cloudflare.com"], // for Font Awesome JS (if any)
        styleSrc: [
          "'self'",
          "'unsafe-inline'", // allow inline styles
          "https://fonts.googleapis.com",
          "https://cdnjs.cloudflare.com",
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com",
          "https://cdnjs.cloudflare.com",
        ],
        imgSrc: ["'self'", "data:", "https://maps.gstatic.com"], // map tiles
        frameSrc: ["'self'", "https://www.google.com"], // maps iframe
        connectSrc: ["'self'", "https://maps.googleapis.com"], // if using Maps API
      },
    },
  }),
);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10000,
    standardHeaders: true, // Use modern standard
    legacyHeaders: false, // Disable old X-RateLimit-* headers
  }),
);
app.use(methodOverride("_method"));

//basic cofing for req.body jsons and cookieparser
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(setAuth);

// Static files (CSS/JS)
app.use(BASE, express.static(path.join(__dirname, "static")));

//EJS(SSR)
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(expressLayouts);
app.set("layout", "layouts/main");

mongoose
  .connect(DB)
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.use(BASE, routes);

app.use(BASE, (req, res) => {
  res.status(404).render("404", { page: "404", base: BASE });
});

app.use(BASE, (err, req, res, next) => {
  console.error(err.stack);
  res
    .status(500)
    .render("404", { page: "404", error: "Something went wrong!", base: BASE });
});

const server = app.listen(PORT, "0.0.0.0", () =>
  console.log(`\n🚀 Server running at: http://localhost:${PORT}`),
);

// Increase timeout for large file uploads
server.timeout = 300000; // 5 minutes (default is 120000 = 2 min)
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

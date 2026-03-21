const routes = require("express").Router();
const attachGlobalData = require("./middlewares/attachGlobalData");

const homeController = require("./_controllers/homeController");
const cakeController = require("./_controllers/cakeController");
const userController = require("./_controllers/userController");
const cartController = require("./_controllers/cartController");
const dataController = require("./_controllers/dataController");

routes.use(attachGlobalData);

routes.use(homeController);
routes.use("/cakes", cakeController);
routes.use("/user", userController);
routes.use("/cart", cartController);
routes.use("/data", dataController);
module.exports = routes;

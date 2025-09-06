import express from "express";
import OrderController from "./order.controller.js";

const orderRouter = express.Router();

const orderController = new OrderController();
console.log("orderController:=>", orderController);

orderRouter.post("/", (req, res, next) => {
  orderController.placeOrder(req,
     res, next); 
  chr;
});

export default orderRouter;

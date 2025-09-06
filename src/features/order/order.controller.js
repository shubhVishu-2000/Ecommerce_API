import OrderRepository from "./order.repository.js";

class OrderController {
  constructor() {
    this.orderRepository = new OrderRepository();
  }
 
  async placeOrder(req, res, next) {
    try {
      const userId = req.userID;
      this.orderRepository.placeOrder(userId);
      res.send(result);
    } catch (err) {
      console.log(err);
    }
  }
}

export default OrderController;

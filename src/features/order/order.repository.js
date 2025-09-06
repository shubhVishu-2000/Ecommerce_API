import { ObjectId } from "mongodb";
import { getDB } from "../../config/mongodb.js";
import { getClient } from "../../config/mongodb.js";
import { ApplicationError } from "../../error-handler/applicationError.js";
import OrderModel from "./order.model.js";

export default class OrderRepository {
  constructor() {
    this.orders = "orders"; 
  }

  async placeOrder(userID) {
    try {
      // 1:Get the cart item and calculate totalAmount.
      const items = this.getTotalAmount(userID);
      const finalTotalAmount = items.reduce(
        (acc, item) => acc + items.totalAmount
      );
      console.log(finalTotalAmount);
      // 2:Create an order records.
      const newOrder = new OrderModel(userID, finalTotalAmount, new Date());
      const db = getDB();
      const client = getClient();
      const session = client.startSession();
      session.startTransaction();
      // 2:Create an order records.
      const collection = db
        .collection("orders")
        .insertOne(newOrder, { session });
      // 3:Reduce the stock.
      for (let item of items) {
        await db
          .collection("products")
          .update(
            { _id: items.productID },
            { $inc: { stock: -items.quantity } },
            { session }
          );
      }
      //   throw new Error("Something went wrong in the placeholder.");
      // 4:Clear the cart items.
      await db
        .collection("cartItems")
        .deleteMany({ userID: new ObjectId(userID) }, { session });
    } catch (err) {
      console.log("getting error in placeholder:=>", err.message());
      throw new ApplicationError("Something went wrong:=>", 500);
    }
  }

  async getTotalAmount(userID, session) {
    const db = getDB();
    const collection = db.collection("cartItems");

    const items = await collection
      .aggregate([
        {
          $match: {
            userID: new ObjectId(userID),
          },
        },
        {
          $lookup: {
            from: "products",
            localField: "productID",
            foreignField: "_id",
            as: "productInfo",
          },
        },
        {
          $unwind: "$productInfo",
        },
        {
          $addFields: {
            totalAmount: {
              $multiply: ["$productInfo.price", "$quantity"],
            },
          },
        },
        { session },
      ])
      .toArray();
    return items;
  }
}

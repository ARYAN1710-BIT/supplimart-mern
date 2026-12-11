
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Sale from "../models/Sale.js";

const restoreStock = async (items) => {
  for (const item of items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } }
    );
  }
};

export const createOrder = async (req, res, next) => {
  const reservedItems = [];

  try {
    const {
      customerName,
      customerPhone,
      items,
      fulfilment = "pickup",
      deliveryAddress = ""
    } = req.body;

    if (
      !customerName?.trim() ||
      !customerPhone?.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer details and at least one item are required."
      });
    }

    if (!["pickup", "delivery"].includes(fulfilment)) {
      return res.status(400).json({
        success: false,
        message: "Invalid fulfilment method."
      });
    }

    if (fulfilment === "delivery" && !deliveryAddress.trim()) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required."
      });
    }

    // Aggregate duplicate product IDs to prevent duplicate reservations.
    const quantities = new Map();

    for (const item of items) {
      if (!mongoose.isValidObjectId(item.productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
      }

      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Each item must have a valid whole-number quantity."
        });
      }

      quantities.set(
        item.productId,
        (quantities.get(item.productId) || 0) + quantity
      );
    }

    const orderItems = [];
    let total = 0;

    for (const [productId, quantity] of quantities) {
      const product = await Product.findOneAndUpdate(
        {
          _id: productId,
          isActive: true,
          stock: { $gte: quantity }
        },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!product) {
        throw Object.assign(
          new Error("A product is unavailable or has insufficient stock."),
          { statusCode: 409 }
        );
      }

      reservedItems.push({ product: product._id, quantity });

      orderItems.push({
        product: product._id,
        name: product.name,
        brand: product.brand,
        quantity,
        sellingPrice: product.sellingPrice,
        costPrice: product.costPrice
      });

      total += product.sellingPrice * quantity;
    }

    const order = await Order.create({
      orderNumber: `SD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customer: {
        name: customerName.trim(),
        phone: customerPhone.trim()
      },
      items: orderItems,
      total,
      fulfilment,
      deliveryAddress: fulfilment === "delivery" ? deliveryAddress.trim() : "",
      inventoryReserved: true
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order
    });
  } catch (error) {
    // Compensate for any stock already reserved if order creation fails.
    if (reservedItems.length > 0) {
      try {
        await restoreStock(reservedItems);
      } catch (restoreError) {
        console.error("Stock restoration failed:", restoreError);
      }
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Accepted", "Preparing", "Ready", "Completed", "Rejected"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    if (["Completed", "Rejected"].includes(order.status)) {
      return res.status(409).json({
        success: false,
        message: "This order is already closed."
      });
    }

    if (status === "Rejected") {
      if (order.inventoryReserved) {
        await restoreStock(order.items);
        order.inventoryReserved = false;
      }

      order.status = "Rejected";
      await order.save();

      return res.json({
        success: true,
        message: "Order rejected and stock restored.",
        order
      });
    }

    const transitions = {
      Pending: ["Accepted"],
      Accepted: ["Preparing"],
      Preparing: ["Ready"],
      Ready: ["Completed"]
    };

    if (!transitions[order.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order from ${order.status} to ${status}.`
      });
    }

    if (status === "Completed") {
      if (!order.inventoryReserved) {
        return res.status(409).json({
          success: false,
          message: "Order inventory is not reserved."
        });
      }

      if (order.saleCreated) {
        return res.status(409).json({
          success: false,
          message: "Sale already recorded for this order."
        });
      }

      const revenue = order.items.reduce(
        (sum, item) => sum + item.sellingPrice * item.quantity, 0
      );

      const cost = order.items.reduce(
        (sum, item) => sum + item.costPrice * item.quantity, 0
      );

      // The unique order index on Sale prevents duplicate order sales.
      await Sale.create({
        order: order._id,
        channel: "online",
        items: order.items.map((item) => ({
          product: item.product,
          name: item.name,
          quantity: item.quantity,
          sellingPrice: item.sellingPrice,
          costPrice: item.costPrice
        })),
        revenue,
        cost,
        grossProfit: revenue - cost
      });

      order.saleCreated = true;
    }

    order.status = status;
    await order.save();

    res.json({
      success: true,
      message: `Order status updated to ${status}.`,
      order
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A sale has already been recorded for this order."
      });
    }

    next(error);
  }
};

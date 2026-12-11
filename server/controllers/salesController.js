
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Sale from "../models/Sale.js";

export const createSale = async (req, res, next) => {
  const reservedItems = [];

  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one sale item is required."
      });
    }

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
          message: "Quantity must be a positive whole number."
        });
      }

      quantities.set(
        item.productId,
        (quantities.get(item.productId) || 0) + quantity
      );
    }

    const saleItems = [];
    let revenue = 0;
    let cost = 0;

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
          new Error("Product unavailable or insufficient stock."),
          { statusCode: 409 }
        );
      }

      reservedItems.push({ product: product._id, quantity });

      saleItems.push({
        product: product._id,
        name: product.name,
        quantity,
        sellingPrice: product.sellingPrice,
        costPrice: product.costPrice
      });

      revenue += product.sellingPrice * quantity;
      cost += product.costPrice * quantity;
    }

    const sale = await Sale.create({
      channel: "walk-in",
      items: saleItems,
      revenue,
      cost,
      grossProfit: revenue - cost
    });

    res.status(201).json({
      success: true,
      message: "Walk-in sale recorded successfully.",
      sale
    });
  } catch (error) {
    // Restore stock if the sale record could not be created.
    if (reservedItems.length > 0) {
      try {
        for (const item of reservedItems) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } }
          );
        }
      } catch (restoreError) {
        console.error("Sale stock restoration failed:", restoreError);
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

export const getSales = async (req, res, next) => {
  try {
    const sales = await Sale.find()
      .populate("order", "orderNumber customer")
      .sort({ soldAt: -1 });

    res.json({
      success: true,
      count: sales.length,
      sales
    });
  } catch (error) {
    next(error);
  }
};

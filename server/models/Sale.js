import mongoose from "mongoose";

const saleSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null
    },
    channel: {
      type: String,
      enum: ["online", "walk-in"],
      required: true
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true
        },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        sellingPrice: { type: Number, required: true, min: 0 },
        costPrice: { type: Number, required: true, min: 0 }
      }
    ],
    revenue: {
      type: Number,
      required: true,
      min: 0
    },
    cost: {
      type: Number,
      required: true,
      min: 0
    },
    grossProfit: {
      type: Number,
      required: true
    },
    soldAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

saleSchema.index(
  { order: 1 },
  {
    unique: true,
    partialFilterExpression: { order: { $type: "objectId" } }
  }
);

const Sale = mongoose.model("Sale", saleSchema);

export default Sale;

import express from "express";

import {
  createOrder,
  getOrders,
  updateOrderStatus
} from "../controllers/orderController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

// Customer endpoint
router.post("/", createOrder);

// Owner-only endpoints
router.get("/", protect, getOrders);
router.patch("/:id/status", protect, updateOrderStatus);

export default router;

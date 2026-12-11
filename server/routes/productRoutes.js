
import express from "express";

import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createBulkProducts
} from "../controllers/productController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

// Public storefront endpoints
router.get("/", getProducts);
router.get("/:id", getProductById);

// Owner-only management endpoints
router.post("/", protect, createProduct);

// Bulk product insertion
router.post("/bulk", protect, createBulkProducts);

router.put("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);

export default router;

import express from "express";
import { createSale, getSales } from "../controllers/salesController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, createSale);
router.get("/", protect, getSales);

export default router;
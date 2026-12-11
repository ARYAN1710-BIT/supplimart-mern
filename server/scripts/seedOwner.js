import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const seedOwner = async () => {
  try {
    await connectDB();

    const { OWNER_NAME, OWNER_EMAIL, OWNER_PASSWORD } = process.env;

    if (!OWNER_NAME || !OWNER_EMAIL || !OWNER_PASSWORD) {
      throw new Error("Owner environment variables are missing.");
    }

    const email = OWNER_EMAIL.trim().toLowerCase();

    const existingOwner = await User.findOne({ email });

    if (existingOwner) {
      console.log("Owner account already exists.");
      return;
    }

    await User.create({
      name: OWNER_NAME,
      email,
      password: OWNER_PASSWORD,
      role: "owner"
    });

    console.log("Owner account created successfully.");
  } catch (error) {
    console.error("Owner seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedOwner();
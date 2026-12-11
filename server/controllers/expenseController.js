
import Expense from "../models/Expense.js";

const validCategories = [
  "Rent",
  "Electricity",
  "Salary",
  "Delivery",
  "Marketing",
  "Packaging",
  "Other"
];

export const createExpense = async (req, res, next) => {
  try {
    const { title, category = "Other", amount, date, notes = "" } = req.body;

    const numericAmount = Number(amount);

    if (!title?.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a title and a valid positive expense amount."
      });
    }

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense category."
      });
    }

    const expense = await Expense.create({
      title: title.trim(),
      category,
      amount: numericAmount,
      date: date || new Date(),
      notes
    });

    res.status(201).json({
      success: true,
      message: "Expense recorded successfully.",
      expense
    });
  } catch (error) {
    next(error);
  }
};

export const getExpenses = async (req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });

    res.json({
      success: true,
      count: expenses.length,
      expenses
    });
  } catch (error) {
    next(error);
  }
};

export const updateExpense = async (req, res, next) => {
  try {
    const updates = {};
    const allowed = ["title", "category", "amount", "date", "notes"];

    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.amount !== undefined) {
      updates.amount = Number(updates.amount);

      if (!Number.isFinite(updates.amount) || updates.amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Expense amount must be greater than zero."
        });
      }
    }

    if (updates.category && !validCategories.includes(updates.category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense category."
      });
    }

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found."
      });
    }

    res.json({
      success: true,
      message: "Expense updated successfully.",
      expense
    });
  } catch (error) {
    next(error);
  }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found."
      });
    }

    res.json({
      success: true,
      message: "Expense deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};

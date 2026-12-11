
import Sale from "../models/Sale.js";
import Expense from "../models/Expense.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

export const getDashboardSummary = async (req, res, next) => {
  try {
    const { from, to } = req.query;

    const now = new Date();

    const startDate = from ? new Date(from) : new Date(now);
    const endDate = to ? new Date(to) : new Date(now);

    if (!from) {
      startDate.setHours(0, 0, 0, 0);
    }

    if (!to || /^\d{4}-\d{2}-\d{2}$/.test(to)) {
      endDate.setHours(23, 59, 59, 999);
    }

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      startDate > endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid reporting date range."
      });
    }

    const [sales, expenses] = await Promise.all([
      Sale.find({
        soldAt: { $gte: startDate, $lte: endDate }
      }),
      Expense.find({
        date: { $gte: startDate, $lte: endDate }
      })
    ]);

    const revenue = sales.reduce(
      (sum, sale) => sum + sale.revenue, 0
    );

    const costOfGoods = sales.reduce(
      (sum, sale) => sum + sale.cost, 0
    );

    const grossProfit = revenue - costOfGoods;

    const totalExpenses = expenses.reduce(
      (sum, expense) => sum + expense.amount, 0
    );

    const netProfit = grossProfit - totalExpenses;

    const [
      totalProducts,
      lowStockProducts,
      pendingOrders,
      totalOrders
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.find({
        isActive: true,
        stock: { $lte: 5 }
      }).select("name brand stock").sort({ stock: 1 }),
      Order.countDocuments({ status: "Pending" }),
      Order.countDocuments({
        createdAt: { $gte: startDate, $lte: endDate }
      })
    ]);

    res.json({
      success: true,
      period: {
        from: startDate,
        to: endDate
      },
      summary: {
        revenue,
        costOfGoods,
        grossProfit,
        expenses: totalExpenses,
        netProfit,
        completedSales: sales.length,
        totalOrders,
        pendingOrders,
        totalProducts,
        lowStockCount: lowStockProducts.length
      },
      lowStockProducts,
      recentSales: sales.slice(0, 5)
    });
  } catch (error) {
    next(error);
  }
};

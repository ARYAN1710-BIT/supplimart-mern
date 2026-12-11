
import { useCallback, useEffect, useState } from "react";
import {
  IndianRupee,
  TrendingUp,
  ShoppingBag,
  Package,
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  })}`;

const getData = (response) =>
  response.data?.data ||
  response.data?.summary ||
  response.data;

const getCustomerName = (order) =>
  order.customerName || order.customer?.name || "Customer";

const getOrderTotal = (order) =>
  Number(order.total || 0);

export default function Dashboard() {
  const today = new Date().toISOString().slice(0, 10);

  const [selectedDate, setSelectedDate] = useState(today);
  const [summary, setSummary] = useState({});
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [summaryResponse, ordersResponse] = await Promise.all([
        api.get("/dashboard/summary", {
          params: {
            from: selectedDate,
            to: selectedDate
          }
        }),
        api.get("/orders")
      ]);

      const dashboardData =
        summaryResponse.data?.data || summaryResponse.data;
      const summaryData = dashboardData?.summary || dashboardData;
      const orderData = getData(ordersResponse);

      setSummary({
        ...summaryData,
        lowStockProducts:
          dashboardData?.lowStockProducts ??
          summaryData?.lowStockProducts ??
          []
      });
      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData.orders || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const revenue = Number(summary.revenue || 0);
  const grossProfit = Number(summary.grossProfit || 0);
  const netProfit = Number(summary.netProfit || 0);
  const pendingOrders = Number(
    summary.pendingOrders ??
    orders.filter((order) => order.status === "Pending").length
  );

  const lowStockProducts = summary.lowStockProducts;
  const lowStockCount = Number(
    summary.lowStockCount ?? lowStockProducts.length
  );

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const stats = [
    ["Revenue", money(revenue), IndianRupee],
    ["Gross profit", money(grossProfit), TrendingUp],
    ["Net profit", money(netProfit), TrendingUp],
    ["Pending orders", pendingOrders, ShoppingBag],
    ["Low-stock products", lowStockCount, AlertTriangle]
  ];

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <small className="eyebrow">OVERVIEW</small>
          <h1>Store overview</h1>
          <p>Monitor your shop's business performance.</p>
        </div>

        <div className="admin-heading-actions">
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            aria-label="Select dashboard reporting date"
          />

          <button
            type="button"
            className="admin-secondary"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <div className="admin-panel">
          Loading dashboard data...
        </div>
      ) : (
        <>
          <div className="admin-stat-grid">
            {stats.map(([label, value, Icon]) => (
              <div className="admin-stat-card" key={label}>
                <div className="stat-label">
                  {label}
                  <Icon size={18} />
                </div>
                <strong>{value}</strong>
              </div>
            ))}
          </div>

          <div className="admin-panels">
            <section className="admin-panel">
              <div className="panel-heading">
                <h2>Recent orders</h2>
                <Link to="/admin/orders">View all →</Link>
              </div>

              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <div
                    className="dashboard-order"
                    key={order._id}
                  >
                    <div>
                      <strong>{getCustomerName(order)}</strong>
                      <small>
                        {order.status} · {order.fulfilment}
                      </small>
                    </div>

                    <b>{money(getOrderTotal(order))}</b>
                  </div>
                ))
              ) : (
                <p>No orders recorded yet.</p>
              )}
            </section>

            <section className="admin-panel">
              <div className="panel-heading">
                <h2>Inventory watch</h2>
                <Package size={18} />
              </div>

              {lowStockProducts.length > 0 ? (
                lowStockProducts.map((product) => (
                  <div
                    className="inventory-alert"
                    key={product._id}
                  >
                    <AlertTriangle size={17} />
                    <span>
                      {product.name}
                      <small>
                        {product.stock} units remaining
                      </small>
                    </span>
                  </div>
                ))
              ) : lowStockCount > 0 ? (
                <p>
                  {lowStockCount} product(s) have low stock.
                  <Link to="/admin/products"> Manage products</Link>
                </p>
              ) : (
                <p>No low-stock products.</p>
              )}
            </section>
          </div>

          <div className="admin-note">
            Reporting date: {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN")}.
            Revenue and profit are calculated from completed sales
            and recorded expenses for the selected date.
          </div>
        </>
      )}
    </>
  );
}

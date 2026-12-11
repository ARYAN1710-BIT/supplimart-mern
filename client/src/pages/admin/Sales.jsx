
import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import api from "../../services/api";

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  })}`;

const getSaleItems = (sale) => sale.items || [];

const getProductNames = (sale) => {
  const names = getSaleItems(sale).map(
    (item) => item.name || item.productName || "Product"
  );
  return names.join(", ") || "—";
};

const getQuantity = (sale) =>
  getSaleItems(sale).reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

const getRevenue = (sale) =>
  Number(sale.revenue ?? sale.total ?? 0);

const getCost = (sale) =>
  Number(sale.cost ?? 0);

export default function Sales() {
  const { products, fetchProducts } = useStore();

  const [sales, setSales] = useState([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSales = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/sales");
      setSales(Array.isArray(response.data) ? response.data : response.data.sales || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load sales."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const recordSale = async (event) => {
    event.preventDefault();

    const qty = Number(quantity);
    const product = products.find((p) => p.id === productId);

    if (!product || !Number.isInteger(qty) || qty < 1) {
      setError("Select a valid product and quantity.");
      return;
    }

    if (qty > Number(product.stock)) {
      setError("Insufficient stock for this sale.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/sales", {
        items: [
          {
            productId,
            quantity: qty
          }
        ]
      });

      setProductId("");
      setQuantity(1);

      await Promise.all([loadSales(), fetchProducts()]);

      setSuccess("Walk-in sale recorded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to record sale."
      );
    } finally {
      setSaving(false);
    }
  };

  const revenue = sales.reduce(
    (sum, sale) => sum + getRevenue(sale),
    0
  );

  const costs = sales.reduce(
    (sum, sale) => sum + getCost(sale),
    0
  );

  const grossProfit = sales.reduce(
    (sum, sale) =>
      sum + Number(sale.grossProfit ?? getRevenue(sale) - getCost(sale)),
    0
  );

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <small className="eyebrow">REVENUE MANAGEMENT</small>
          <h1>Sales</h1>
          <p>Record walk-in transactions and review completed sales.</p>
        </div>

        <div className="admin-heading-actions">
          <button
            type="button"
            className="admin-secondary"
            onClick={loadSales}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-stat-grid two-columns">
        <div className="admin-stat-card">
          <span>Total revenue</span>
          <strong>{money(revenue)}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Gross profit</span>
          <strong>{money(grossProfit)}</strong>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      <form className="inline-sale-form" onSubmit={recordSale}>
        <h2>Record walk-in sale</h2>

        <select
          required
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
        >
          <option value="">Select product</option>

          {products
            .filter((product) => Number(product.stock) > 0)
            .map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} — {money(product.price)} (Stock: {product.stock})
              </option>
            ))}
        </select>

        <input
          type="number"
          min="1"
          step="1"
          required
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          placeholder="Quantity"
        />

        <button className="admin-primary" disabled={saving}>
          <Plus size={16} />
          {saving ? "Recording..." : "Record sale"}
        </button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Channel</th>
              <th>Revenue</th>
              <th>Gross profit</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading sales...</td>
              </tr>
            ) : sales.length === 0 ? (
              <tr>
                <td colSpan="6">No sales recorded yet.</td>
              </tr>
            ) : (
              sales.map((sale) => {
                const saleRevenue = getRevenue(sale);
                const saleCost = getCost(sale);
                const saleProfit = Number(
                  sale.grossProfit ?? saleRevenue - saleCost
                );

                return (
                  <tr key={sale._id}>
                    <td>
                      {sale.soldAt
                        ? new Date(sale.soldAt).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td>{getProductNames(sale)}</td>
                    <td>{getQuantity(sale)}</td>
                    <td>
                      {sale.channel === "walk-in" ? "Walk-in" : "Online"}
                    </td>
                    <td>{money(saleRevenue)}</td>
                    <td>{money(saleProfit)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

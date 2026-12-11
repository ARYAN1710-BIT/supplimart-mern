
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import api from "../../services/api";

const statuses = [
  "Pending",
  "Accepted",
  "Preparing",
  "Ready",
  "Completed",
  "Rejected"
];

const nextStatuses = {
  Pending: ["Accepted", "Rejected"],
  Accepted: ["Preparing", "Rejected"],
  Preparing: ["Ready", "Rejected"],
  Ready: ["Completed", "Rejected"],
  Completed: [],
  Rejected: []
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/orders");
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load customer orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(`/orders/${id}/status`, {
        status
      });

      setOrders((previous) =>
        previous.map((order) =>
          order._id === id ? response.data.order : order
        )
      );

      setSuccess(response.data.message || "Order updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update order status."
      );
    } finally {
      setUpdating("");
    }
  };

  const visible = orders.filter((order) =>
    filter === "All" || order.status === filter
  );

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <small className="eyebrow">CUSTOMER MANAGEMENT</small>
          <h1>Orders</h1>
          <p>Review customer orders and update fulfilment.</p>
        </div>

        <div className="admin-heading-actions">
          <span>{orders.length} total orders</span>
          <button
            className="table-action"
            onClick={loadOrders}
            disabled={loading}
            title="Refresh orders"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      <div className="order-filters">
        {["All", ...statuses].map((status) => (
          <button
            key={status}
            className={filter === status ? "selected" : ""}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="admin-order-list">
        {loading ? (
          <div className="admin-empty">Loading orders...</div>
        ) : (
          <>
            {visible.map((order) => {
              const availableStatuses = nextStatuses[order.status] || [];

              return (
                <article className="admin-order-card" key={order._id}>
                  <div className="order-heading">
                    <div>
                      <small>ORDER {order.orderNumber}</small>
                      <h3>{order.customer.name}</h3>
                      <p>{order.customer.phone}</p>
                    </div>

                    <span
                      className={`order-status ${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="order-products">
                    {order.items.map((item, index) => (
                      <span key={`${order._id}-${index}`}>
                        {item.name} × {item.quantity}
                      </span>
                    ))}
                  </div>

                  <div className="order-footer">
                    <div>
                      <small>
                        {order.fulfilment === "pickup"
                          ? "Store pickup"
                          : "Local delivery"}
                      </small>

                      <strong>
                        ₹{Number(order.total).toLocaleString("en-IN")}
                      </strong>

                      {order.fulfilment === "delivery" &&
                        order.deliveryAddress && (
                          <small>{order.deliveryAddress}</small>
                        )}
                    </div>

                    {availableStatuses.length > 0 ? (
                      <select
                        value=""
                        disabled={updating === order._id}
                        onChange={(event) => {
                          const nextStatus = event.target.value;
                          if (nextStatus) {
                            updateStatus(order._id, nextStatus);
                          }
                        }}
                      >
                        <option value="">
                          {updating === order._id
                            ? "Updating..."
                            : "Update status"}
                        </option>

                        {availableStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <small>
                        {order.status === "Completed"
                          ? "Order completed"
                          : "Order closed"}
                      </small>
                    )}
                  </div>
                </article>
              );
            })}

            {visible.length === 0 && (
              <div className="admin-empty">No orders found.</div>
            )}
          </>
        )}
      </div>
    </>
  );
}

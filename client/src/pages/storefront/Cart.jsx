
import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import api from "../../services/api";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function Cart() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    fetchProducts
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [fulfilment, setFulfilment] = useState("pickup");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

  const placeOrder = async (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (fulfilment === "delivery" && !address.trim()) {
      setError("Enter your delivery address.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post("/orders", {
        customerName: customerName.trim(),
        customerPhone: phone.trim(),
        fulfilment,
        deliveryAddress:
          fulfilment === "delivery" ? address.trim() : "",
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      });

      const order = response.data.order || response.data;

      setOrderNumber(order.orderNumber || order._id || "");
      setSuccess("Your order has been placed successfully!");

      clearCart();

      setCustomerName("");
      setPhone("");
      setAddress("");

      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <section className="cart-page">
        <div className="cart-success">
          <ShoppingBag size={42} />
          <h1>Order placed!</h1>
          <p>{success}</p>

          {orderNumber && (
            <p>
              Your order reference: <strong>{orderNumber}</strong>
            </p>
          )}

          <p>The store will process your order shortly.</p>

          <Link to="/" className="primary-button">
            Continue shopping <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-heading">
        <span className="eyebrow">YOUR SHOPPING BAG</span>
        <h1>Your cart</h1>
        <p>Review your items and place your order.</p>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {cart.length === 0 ? (
        <div className="cart-empty">
          <ShoppingBag size={42} />
          <h2>Your cart is empty</h2>
          <p>Explore our products and add your fitness essentials.</p>

          <Link to="/" className="primary-button">
            Browse products <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
              <article className="cart-item" key={item.id}>
                <div className="cart-item-image">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <ShoppingBag size={28} />
                  )}
                </div>

                <div className="cart-item-details">
                  <small>{item.brand}</small>
                  <h3>{item.name}</h3>
                  <p>{item.size}</p>
                  <strong>{money(item.price)}</strong>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>

                    <button
                      type="button"
                      className="cart-remove"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove product"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>

                <strong className="cart-item-total">
                  {money(item.price * item.quantity)}
                </strong>
              </article>
            ))}
          </div>

          <form className="cart-summary" onSubmit={placeOrder}>
            <h2>Order summary</h2>

            <div className="cart-summary-row">
              <span>Items ({cart.length})</span>
              <strong>{money(total)}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Delivery charges</span>
              <strong>Confirmed by store</strong>
            </div>

            <div className="cart-summary-total">
              <span>Subtotal</span>
              <strong>{money(total)}</strong>
            </div>

            <h3>Customer details</h3>

            <input
              type="text"
              placeholder="Your full name"
              value={customerName}
              onChange={(event) =>
                setCustomerName(event.target.value)
              }
              required
              maxLength="80"
            />

            <input
              type="tel"
              placeholder="10-digit phone number"
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value)
              }
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />

            <label htmlFor="fulfilment">Order fulfilment</label>

            <select
              id="fulfilment"
              value={fulfilment}
              onChange={(event) =>
                setFulfilment(event.target.value)
              }
            >
              <option value="pickup">Store pickup</option>
              <option value="delivery">Local delivery</option>
            </select>

            {fulfilment === "delivery" && (
              <textarea
                placeholder="Enter your delivery address"
                value={address}
                onChange={(event) =>
                  setAddress(event.target.value)
                }
                required
                rows="3"
              />
            )}

            <button
              type="submit"
              className="admin-primary cart-place-order"
              disabled={loading}
            >
              {loading ? "Placing order..." : "Place order"}
              <ArrowRight size={17} />
            </button>

            <p className="cart-payment-note">
              Payment: Cash at pickup or delivery.
            </p>
          </form>
        </div>
      )}
    </section>
  );
}

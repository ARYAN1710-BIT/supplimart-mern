
import { Link, Outlet } from "react-router-dom";
import { Dumbbell, ShoppingBag } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function StoreLayout() {
  const { cart } = useStore();

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <>
      <div className="announcement">
        YOUR LOCAL FITNESS STORE · SHOP ONLINE
      </div>

      <header className="store-header">
        <Link to="/" className="brand">
          <span className="brand-icon"><Dumbbell size={21} /></span>
          <span>SUPPLE<span className="brand-highlight">DESK</span></span>
        </Link>

        <nav className="store-nav">
          <Link to="/">Shop</Link>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <Link to="/cart" className="cart-link">
          <ShoppingBag size={19} />
          Cart
          <span className="cart-count">{cartCount}</span>
        </Link>
      </header>

      <Outlet />

      <footer className="store-footer" id="contact">
        <div>
          <h2>SUPPLE<span className="brand-highlight">DESK</span></h2>
          <p>Your neighbourhood fitness essentials store.</p>
        </div>
        <div>
          <h4>Contact the store</h4>
          <p>Add your shop address and phone number here.</p>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} SuppleDesk. All rights reserved.
        </div>
      </footer>
    </>
  );
}

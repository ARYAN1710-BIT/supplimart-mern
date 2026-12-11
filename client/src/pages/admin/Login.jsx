
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { useStore } from "../../context/StoreContext";

export default function Login() {
  const { login } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="admin-logo">
          SUPPLE<span>DESK</span>
        </div>

        <small className="eyebrow">OWNER ACCESS</small>
        <h1>Welcome back.</h1>
        <p>Sign in to manage your store and business operations.</p>

        <label>
          Email address
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter owner email"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
          />
        </label>

        {error && <div className="admin-error">{error}</div>}

        <button
          className="admin-primary full-width"
          type="submit"
          disabled={loading}
        >
          <LockKeyhole size={16} />
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <Link to="/" className="back-to-store">
          ← Return to storefront
        </Link>
      </form>
    </div>
  );
}

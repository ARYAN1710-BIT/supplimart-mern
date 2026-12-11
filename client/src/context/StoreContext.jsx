
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from "react";

import api from "../services/api";

const StoreContext = createContext(null);

const normalizeProduct = (product) => ({
  ...product,
  id: product._id || product.id,
  price: Number(product.sellingPrice ?? product.price ?? 0),
  costPrice: Number(product.costPrice ?? 0),
  stock: Number(product.stock ?? 0)
});

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("suppledesk_cart") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [owner, setOwner] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("suppledesk_owner") || "null"
      );
    } catch {
      return null;
    }
  });

  // PUBLIC: Customers can fetch products without logging in.
  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError("");

    try {
      const response = await api.get("/products");

      const data = response.data;
      const productList = Array.isArray(data)
        ? data
        : data.products || [];

      setProducts(productList.map(normalizeProduct));
    } catch (error) {
      setProductsError(
        error.response?.data?.message ||
        "Unable to load products."
      );
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    localStorage.setItem(
      "suppledesk_cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  // PUBLIC: No owner credentials required.
  const addToCart = (product) => {
    if (!product?.id || Number(product.stock) <= 0) return;

    setCart((previous) => {
      const existing = previous.find(
        (item) => item.id === product.id
      );

      if (existing) {
        if (existing.quantity >= product.stock) {
          return previous;
        }

        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previous,
        { ...product, quantity: 1 }
      ];
    });
  };

  const updateQuantity = (id, quantity) => {
    const qty = Number(quantity);

    if (qty <= 0) {
      setCart((previous) =>
        previous.filter((item) => item.id !== id)
      );
      return;
    }

    const product = products.find(
      (item) => item.id === id
    );

    const maximum = product?.stock ?? 0;

    setCart((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.min(qty, maximum)
            }
          : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const clearCart = () => setCart([]);

  // PRIVATE: Owner authentication.
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    const { token, owner: user } = response.data;

    localStorage.setItem("suppledesk_token", token);
    localStorage.setItem(
      "suppledesk_owner",
      JSON.stringify(user)
    );

    setOwner(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem("suppledesk_token");
    localStorage.removeItem("suppledesk_owner");
    setOwner(null);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        setProducts,
        fetchProducts,
        productsLoading,
        productsError,

        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,

        owner,
        login,
        logout
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error(
      "useStore must be inside StoreProvider"
    );
  }

  return context;
}

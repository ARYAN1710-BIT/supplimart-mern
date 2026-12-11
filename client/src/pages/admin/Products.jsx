
import { useState } from "react";
import { Plus, Pencil, Trash2, X, RefreshCw } from "lucide-react";
import { useStore } from "../../context/StoreContext";
import api from "../../services/api";

const blank = {
  name: "",
  brand: "",
  category: "Protein",
  costPrice: "",
  price: "",
  stock: "",
  size: "",
  description: "",
  image: ""
};

export default function Products() {
  const { products, fetchProducts, productsLoading } = useStore();

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const closeModal = () => {
    setModal(false);
    setForm(blank);
    setError("");
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const cost = Number(form.costPrice);
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (
      !form.name.trim() ||
      !form.brand.trim() ||
      !form.category.trim() ||
      !Number.isFinite(cost) || cost < 0 ||
      !Number.isFinite(price) || price < 0 ||
      !Number.isInteger(stock) || stock < 0
    ) {
      setError("Please enter valid product details, prices and stock.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category,
      description: form.description.trim(),
      size: form.size.trim(),
      image: form.image.trim(),
      costPrice: cost,
      sellingPrice: price,
      stock
    };

    setSaving(true);

    try {
      if (form.id) {
        await api.put(`/products/${form.id}`, payload);
        setSuccess("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setSuccess("Product added successfully.");
      }

      closeModal();
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const edit = (product) => {
    setError("");
    setSuccess("");

    setForm({
      id: product.id,
      name: product.name || "",
      brand: product.brand || "",
      category: product.category || "Protein",
      costPrice: product.costPrice ?? "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      size: product.size || "",
      description: product.description || "",
      image: product.image || ""
    });

    setModal(true);
  };

  const remove = async (id) => {
    if (!window.confirm("Remove this product from the storefront?")) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/products/${id}`);
      await fetchProducts();
      setSuccess("Product removed from storefront.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to remove product."
      );
    }
  };

  const visible = products.filter((product) =>
    `${product.name} ${product.brand} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <small className="eyebrow">INVENTORY</small>
          <h1>Products</h1>
          <p>Manage product details, cost, selling prices and stock.</p>
        </div>

        <button
          className="admin-primary"
          onClick={() => {
            setForm(blank);
            setError("");
            setModal(true);
          }}
        >
          <Plus size={17} /> Add product
        </button>
      </div>

      {success && <div className="admin-success">{success}</div>}
      {error && !modal && <div className="admin-error">{error}</div>}

      <div className="admin-toolbar">
        <input
          className="admin-search"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <button
          className="table-action"
          onClick={fetchProducts}
          title="Refresh products"
          disabled={productsLoading}
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Cost price</th>
              <th>Selling price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {productsLoading ? (
              <tr>
                <td colSpan="6">Loading products...</td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan="6">
                  No products found. Add your first product.
                </td>
              </tr>
            ) : (
              visible.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    <small>{product.brand}</small>
                  </td>

                  <td>{product.category}</td>

                  <td>
                    ₹{Number(product.costPrice || 0).toLocaleString("en-IN")}
                  </td>

                  <td>
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <span
                      className={
                        product.stock <= 5
                          ? "stock-low"
                          : "stock-normal"
                      }
                    >
                      {product.stock}
                    </span>
                  </td>

                  <td>
                    <button
                      className="table-action"
                      onClick={() => edit(product)}
                      title="Edit product"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      className="table-action"
                      onClick={() => remove(product.id)}
                      title="Remove product"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="admin-modal-backdrop">
          <form className="admin-modal" onSubmit={save}>
            <div className="modal-heading">
              <h2>{form.id ? "Edit product" : "Add product"}</h2>

              <button type="button" onClick={closeModal}>
                <X />
              </button>
            </div>

            <label>
              Product name
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
              />
            </label>

            <label>
              Brand
              <input
                required
                maxLength={80}
                value={form.brand}
                onChange={(event) => updateField("brand", event.target.value)}
              />
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
              >
                {[
                  "Protein",
                  "Performance",
                  "Pre-workout",
                  "Wellness",
                  "Accessories",
                  "Other"
                ].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Pack size
              <input
                value={form.size}
                onChange={(event) => updateField("size", event.target.value)}
                placeholder="Example: 2 kg"
              />
            </label>

            <label>
              Cost price (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.costPrice}
                onChange={(event) =>
                  updateField("costPrice", event.target.value)
                }
              />
            </label>

            <label>
              Selling price (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(event) => updateField("price", event.target.value)}
              />
            </label>

            <label>
              Stock quantity
              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.stock}
                onChange={(event) => updateField("stock", event.target.value)}
              />
            </label>

            <label>
              Image URL
              <input
                type="url"
                value={form.image}
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="https://example.com/product.jpg"
              />
            </label>

            <label>
              Description
              <textarea
                rows="3"
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
              />
            </label>

            {error && <div className="admin-error">{error}</div>}

            <button
              className="admin-primary full-width"
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : form.id
                  ? "Update product"
                  : "Save product"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}

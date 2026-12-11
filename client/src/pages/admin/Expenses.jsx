
import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Pencil, X, RefreshCw } from "lucide-react";
import api from "../../services/api";

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  })}`;

const categories = [
  "Rent",
  "Electricity",
  "Salary",
  "Delivery",
  "Marketing",
  "Packaging",
  "Other"
];

const emptyForm = () => ({
  title: "",
  category: "Other",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  notes: ""
});

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/expenses");
      setExpenses(
        Array.isArray(response.data)
          ? response.data
          : response.data.expenses || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load expenses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
  };

  const save = async (event) => {
    event.preventDefault();

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid expense amount greater than zero.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        category: form.category,
        amount,
        date: form.date,
        notes: form.notes.trim()
      };

      if (editingId) {
        await api.put(`/expenses/${editingId}`, payload);
        setSuccess("Expense updated successfully.");
      } else {
        await api.post("/expenses", payload);
        setSuccess("Expense recorded successfully.");
      }

      resetForm();
      await loadExpenses();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save expense."
      );
    } finally {
      setSaving(false);
    }
  };

  const editExpense = (expense) => {
    setEditingId(expense._id);
    setForm({
      title: expense.title || "",
      category: expense.category || "Other",
      amount: String(expense.amount ?? ""),
      date: expense.date
        ? new Date(expense.date).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      notes: expense.notes || ""
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/expenses/${id}`);
      await loadExpenses();

      setSuccess("Expense deleted successfully.");

      if (editingId === id) resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete expense."
      );
    }
  };

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <small className="eyebrow">BUSINESS COST CONTROL</small>
          <h1>Expenses</h1>
          <p>Track shop operating costs and other expenses.</p>
        </div>

        <div className="admin-heading-actions">
          <button
            type="button"
            className="admin-secondary"
            onClick={loadExpenses}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="admin-stat-card expense-total">
        <span>Total recorded expenses</span>
        <strong>{money(total)}</strong>
      </div>

      {error && <div className="admin-error">{error}</div>}
      {success && <div className="admin-success">{success}</div>}

      <form className="inline-sale-form" onSubmit={save}>
        <h2>{editingId ? "Edit expense" : "Add expense"}</h2>

        <input
          name="title"
          placeholder="Expense description"
          required
          maxLength="120"
          value={form.title}
          onChange={updateField}
        />

        <select
          name="category"
          value={form.category}
          onChange={updateField}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <input
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Amount"
          required
          value={form.amount}
          onChange={updateField}
        />

        <input
          name="date"
          type="date"
          required
          value={form.date}
          onChange={updateField}
        />

        <input
          name="notes"
          placeholder="Notes (optional)"
          value={form.notes}
          onChange={updateField}
        />

        <button className="admin-primary" disabled={saving}>
          {editingId ? <Pencil size={16} /> : <Plus size={16} />}
          {saving
            ? "Saving..."
            : editingId
              ? "Update expense"
              : "Add expense"}
        </button>

        {editingId && (
          <button
            type="button"
            className="admin-secondary"
            onClick={resetForm}
          >
            <X size={16} />
            Cancel
          </button>
        )}
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Loading expenses...</td>
              </tr>
            ) : expenses.length === 0 ? (
              <tr>
                <td colSpan="5">No expenses recorded yet.</td>
              </tr>
            ) : (
              expenses.map((expense) => (
                <tr key={expense._id}>
                  <td>
                    {expense.date
                      ? new Date(expense.date).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td>{expense.title}</td>
                  <td>{expense.category}</td>
                  <td>{money(expense.amount)}</td>
                  <td>
                    <div className="expense-actions">
                      <button
                        type="button"
                        className="table-action"
                        title="Edit expense"
                        onClick={() => editExpense(expense)}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        className="table-action"
                        title="Delete expense"
                        onClick={() => remove(expense._id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

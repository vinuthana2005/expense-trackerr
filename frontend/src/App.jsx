
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/expenses";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadExpenses = async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error();
      setExpenses(await response.json());
      setError("");
    } catch {
      setError("Backend connection failed. Check your server.");
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const clearForm = () => {
    setTitle("");
    setAmount("");
    setCategory("Food");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !amount || Number(amount) <= 0) {
      setError("Please enter a valid expense name and amount.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            amount: Number(amount),
            category
          })
        }
      );

      if (!response.ok) throw new Error();

      clearForm();
      await loadExpenses();
    } catch {
      setError("Unable to save expense. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (expense) => {
    setTitle(expense.title);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setEditingId(expense._id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error();

      if (editingId === id) clearForm();
      await loadExpenses();
    } catch {
      setError("Unable to delete expense.");
    }
  };

  const total = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const average = expenses.length ? total / expenses.length : 0;

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(value);

  const icons = {
    Food: "🍔",
    Travel: "🚕",
    Shopping: "🛍️",
    Education: "📚",
    Bills: "💡",
    Other: "📌"
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">₹</div>
          <span>Expense<span className="brand-light">Track</span></span>
        </div>
        <span className="today">
          {new Date().toLocaleDateString("en-IN")}
        </span>
      </header>

      <main className="container">
        <section className="hero">
          <p className="eyebrow">YOUR MONEY, YOUR CONTROL</p>
          <h1>Expense Dashboard</h1>
          <p className="hero-description">
            Track your spending and manage your money smarter.
          </p>
        </section>

        <section className="stats">
          <div className="stat-card purple">
            <div className="stat-top">
              <span>Total Expenses</span>
              <span className="stat-icon">₹</span>
            </div>
            <h2>{money(total)}</h2>
            <p>All recorded expenses</p>
          </div>

          <div className="stat-card blue">
            <div className="stat-top">
              <span>Total Transactions</span>
              <span className="stat-icon">↗</span>
            </div>
            <h2>{expenses.length}</h2>
            <p>Expenses recorded</p>
          </div>

          <div className="stat-card orange">
            <div className="stat-top">
              <span>Average Expense</span>
              <span className="stat-icon">◷</span>
            </div>
            <h2>{money(average)}</h2>
            <p>Per transaction</p>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">RECORD SPENDING</p>
                <h2>{editingId ? "Edit Expense" : "Add New Expense"}</h2>
              </div>
              <span className="heading-icon">＋</span>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Expense Name</label>
              <input
                type="text"
                placeholder="Enter expense name"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />

              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {["Food", "Travel", "Shopping", "Education", "Bills", "Other"].map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              {error && <p className="error">{error}</p>}

              <button className="add-button" type="submit" disabled={loading}>
                {loading ? "Saving..." : editingId ? "Save Changes" : "+ Add Expense"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={clearForm}
                >
                  Cancel
                </button>
              )}
            </form>
          </div>

          <div className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR RECORDS</p>
                <h2>Recent Transactions</h2>
              </div>
              <span className="record-count">{expenses.length} records</span>
            </div>

            {expenses.length === 0 ? (
              <div className="empty">
                <span>🧾</span>
                <h3>No expenses yet</h3>
                <p>Your expenses will appear here.</p>
              </div>
            ) : (
              <div className="transaction-list">
                {expenses.map((expense) => (
                  <div className="transaction" key={expense._id}>
                    <div className="expense-icon">
                      {icons[expense.category] || "📌"}
                    </div>

                    <div className="expense-details">
                      <h3>{expense.title}</h3>
                      <p>
                        {expense.category} ·{" "}
                        {new Date(expense.date).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <div className="expense-action">
                      <strong>−{money(expense.amount)}</strong>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => startEdit(expense)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-button"
                          onClick={() => deleteExpense(expense._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <footer>
          ExpenseTrack · Manage your money with confidence.
        </footer>
      </main>
    </div>
  );
}

export default App;

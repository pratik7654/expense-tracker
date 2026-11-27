import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Other"];
const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = { amount: "", category: "Food", date: today(), note: "" };

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ category: "", month: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Re-fetch whenever the filters change
  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.month) params.month = filters.month;
      const [list, sum] = await Promise.all([
        api.get("/expenses", { params }),
        api.get("/expenses/summary", { params: filters.month ? { month: filters.month } : {} }),
      ]);
      setExpenses(list.data);
      setSummary(sum.data);
    } catch (err) {
      setError(err.response?.data?.error || "Could not load expenses");
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editingId) await api.put(`/expenses/${editingId}`, payload);
      else await api.post("/expenses", payload);
      setForm(emptyForm);
      setEditingId(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save expense");
    }
  };

  const handleEdit = (exp) => {
    setEditingId(exp.id);
    setForm({ amount: exp.amount, category: exp.category, date: exp.date, note: exp.note || "" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    await api.delete(`/expenses/${id}`);
    loadData();
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const maxCategory = Math.max(1, ...summary.map((s) => Number(s.total)));

  return (
    <div className="container">
      <header>
        <h1>Hi, {localStorage.getItem("name")} 👋</h1>
        <button className="secondary" onClick={logout}>Logout</button>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="card">
        <h3>{editingId ? "Edit expense" : "Add expense"}</h3>
        <form className="row" onSubmit={handleSubmit}>
          <input name="amount" type="number" step="0.01" min="0.01" placeholder="Amount" value={form.amount} onChange={handleChange} required />
          <select name="category" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input name="date" type="date" value={form.date} onChange={handleChange} required />
          <input name="note" placeholder="Note (optional)" value={form.note} onChange={handleChange} />
          <button type="submit">{editingId ? "Update" : "Add"}</button>
          {editingId && (
            <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Cancel
            </button>
          )}
        </form>
      </section>

      <section className="card">
        <h3>Filters</h3>
        <div className="row">
          <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input type="month" value={filters.month} onChange={(e) => setFilters({ ...filters, month: e.target.value })} />
          <button className="secondary" onClick={() => setFilters({ category: "", month: "" })}>Clear</button>
        </div>
      </section>

      <section className="card">
        <h3>Summary by category</h3>
        {summary.length === 0 && <p className="muted">No data yet.</p>}
        {summary.map((s) => (
          <div className="bar-row" key={s.category}>
            <span className="bar-label">{s.category}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(Number(s.total) / maxCategory) * 100}%` }} />
            </div>
            <span className="bar-value">₹{Number(s.total).toFixed(2)}</span>
          </div>
        ))}
      </section>

      <section className="card">
        <h3>Expenses (Total: ₹{total.toFixed(2)})</h3>
        {expenses.length === 0 ? (
          <p className="muted">No expenses found.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Date</th><th>Category</th><th>Note</th><th>Amount</th><th></th></tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>{e.category}</td>
                  <td>{e.note}</td>
                  <td>₹{Number(e.amount).toFixed(2)}</td>
                  <td className="actions">
                    <button className="small" onClick={() => handleEdit(e)}>Edit</button>
                    <button className="small danger" onClick={() => handleDelete(e.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

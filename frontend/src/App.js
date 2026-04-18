import { useState, useEffect, useCallback, useRef } from 'react';
 
const API = 'http://127.0.0.1:8000/api/activities/';
 
const CATEGORIES = ['Academic', 'Technical', 'Cultural', 'Sports'];
 
const today = () => new Date().toISOString().split('T')[0];
 
// ── Utilities ──────────────────────────────────────────────────────────────
 
function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('en-US', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}
 
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
 
// ── Toast ──────────────────────────────────────────────────────────────────
 
function Toast({ message, onDone }) {
  useEffect(() => {
    const id = setTimeout(onDone, 3000);
    return () => clearTimeout(id);
  }, [onDone]);
  return <div className="toast">{message}</div>;
}
 
// ── Activity Form ──────────────────────────────────────────────────────────
 
function ActivityForm({ onCreated }) {
  const [form, setForm] = useState({ name: '', category: '', date: today() });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
 
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Activity name is required.';
    if (!form.category) e.category = 'Please select a category.';
    if (!form.date) e.date = 'Please pick a date.';
    return e;
  };
 
  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((err) => ({ ...err, [field]: '' }));
    setApiError('');
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
 
    setSubmitting(true);
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        const msg = Object.values(data).flat().join(' ');
        setApiError(msg || 'Something went wrong. Please try again.');
        return;
      }
      const activity = await res.json();
      onCreated(activity);
      setForm({ name: '', category: '', date: today() });
    } catch {
      setApiError('Could not reach the server. Is Django running?');
    } finally {
      setSubmitting(false);
    }
  };
 
  return (
    <div className="card">
      <div className="section-label">Log an Activity</div>
      {apiError && <div className="error-banner">{apiError}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field span-2">
            <label htmlFor="name">Activity Name</label>
            <input
              id="name"
              type="text"
              placeholder="e.g. Machine Learning Workshop"
              value={form.name}
              onChange={handleChange('name')}
              className={errors.name ? 'error' : ''}
              autoComplete="off"
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>
 
          <div className="field">
            <label htmlFor="category">Category</label>
            <div className="select-wrap">
              <select
                id="category"
                value={form.category}
                onChange={handleChange('category')}
                className={errors.category ? 'error' : ''}
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {errors.category && <span className="error-msg">{errors.category}</span>}
          </div>
 
          <div className="field">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={form.date}
              onChange={handleChange('date')}
              className={errors.date ? 'error' : ''}
              max={today()}
            />
            {errors.date && <span className="error-msg">{errors.date}</span>}
          </div>
 
          <div className="span-2" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : '+ Log Activity'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
 
// ── Filters ────────────────────────────────────────────────────────────────
 
function Filters({ filters, onChange, onClear }) {
  const hasFilter = filters.search || filters.category || filters.dateFrom || filters.dateTo;
 
  return (
    <div className="filters">
      <div className="search-wrap">
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
        </svg>
        <input
          className="search-input"
          type="text"
          placeholder="Search activities…"
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
        />
      </div>
 
      <select
        className="filter-select"
        value={filters.category}
        onChange={(e) => onChange('category', e.target.value)}
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
 
      <div className="date-filter-wrap">
        <input
          className="date-input"
          type="date"
          value={filters.dateFrom}
          max={filters.dateTo || today()}
          onChange={(e) => onChange('dateFrom', e.target.value)}
          title="From date"
        />
        <span>→</span>
        <input
          className="date-input"
          type="date"
          value={filters.dateTo}
          min={filters.dateFrom}
          max={today()}
          onChange={(e) => onChange('dateTo', e.target.value)}
          title="To date"
        />
      </div>
 
      {hasFilter && (
        <button className="btn-clear" onClick={onClear}>Clear</button>
      )}
    </div>
  );
}
 
// ── Activity Item ──────────────────────────────────────────────────────────
 
function ActivityItem({ activity, onDelete }) {
  return (
    <div className="activity-item">
      <span className={`activity-dot dot-${activity.category}`} />
      <div className="activity-body">
        <div className="activity-name">{activity.name}</div>
        <div className="activity-meta">{formatDate(activity.date)}</div>
      </div>
      <span className={`category-badge badge-${activity.category}`}>{activity.category}</span>
      <button
        className="btn-delete"
        onClick={() => onDelete(activity.id)}
        title="Delete activity"
        aria-label="Delete activity"
      >
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>
  );
}
 
// ── Activity Feed ──────────────────────────────────────────────────────────
 
function ActivityFeed({ activities, loading, onDelete }) {
  if (loading) {
    return (
      <div className="empty-state">
        <div className="empty-icon">⏳</div>
        <p>Loading activities…</p>
      </div>
    );
  }
 
  if (activities.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🌱</div>
        <p>No activities found.<br />Log your first one above.</p>
      </div>
    );
  }
 
  return (
    <div className="activity-list">
      {activities.map((a) => (
        <ActivityItem key={a.id} activity={a} onDelete={onDelete} />
      ))}
    </div>
  );
}
 
// ── App ────────────────────────────────────────────────────────────────────
 
export default function App() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);
 
  const [filters, setFilters] = useState({
    search: '', category: '', dateFrom: '', dateTo: '',
  });
  const debouncedSearch = useDebounce(filters.search);
 
  const pushToast = useCallback((msg) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg }]);
  }, []);
 
  const removeToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);
 
  // Fetch activities whenever filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (filters.category) params.set('category', filters.category);
    if (filters.dateFrom) params.set('date_from', filters.dateFrom);
    if (filters.dateTo) params.set('date_to', filters.dateTo);
 
    setLoading(true);
    setFetchError('');
 
    fetch(`${API}?${params}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setActivities)
      .catch(() => setFetchError('Could not load activities. Is the Django server running?'))
      .finally(() => setLoading(false));
  }, [debouncedSearch, filters.category, filters.dateFrom, filters.dateTo]);
 
  const handleCreated = useCallback((activity) => {
    setActivities((prev) => [activity, ...prev]);
    pushToast(`"${activity.name}" logged ✓`);
  }, [pushToast]);
 
  const handleDelete = useCallback(async (id) => {
    const activity = activities.find((a) => a.id === id);
    try {
      const res = await fetch(`${API}${id}/`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setActivities((prev) => prev.filter((a) => a.id !== id));
      pushToast(`"${activity?.name}" removed`);
    } catch {
      pushToast('Could not delete activity.');
    }
  }, [activities, pushToast]);
 
  const handleFilterChange = useCallback((field, value) => {
    setFilters((f) => ({ ...f, [field]: value }));
  }, []);
 
  const clearFilters = useCallback(() => {
    setFilters({ search: '', category: '', dateFrom: '', dateTo: '' });
  }, []);
 
  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-eyebrow">Studor</div>
        <h1>PathCredit <em>Logger</em></h1>
        <p className="header-sub">Track every milestone. Every credit counts.</p>
      </header>
 
      {/* Log form */}
      <ActivityForm onCreated={handleCreated} />
 
      <hr className="divider" />
 
      {/* Feed */}
      <div className="section-label">Activity Feed</div>
 
      <Filters
        filters={filters}
        onChange={handleFilterChange}
        onClear={clearFilters}
      />
 
      {fetchError && <div className="error-banner">{fetchError}</div>}
 
      <div className="feed-header">
        <span />
        {!loading && (
          <span className="feed-count">
            {activities.length} {activities.length === 1 ? 'activity' : 'activities'}
          </span>
        )}
      </div>
 
      <ActivityFeed
        activities={activities}
        loading={loading}
        onDelete={handleDelete}
      />
 
      {/* Toasts */}
      <div className="toast-wrap">
        {toasts.map(({ id, msg }) => (
          <Toast key={id} message={msg} onDone={() => removeToast(id)} />
        ))}
      </div>
    </div>
  );
}
import { useCallback, useEffect, useState, useRef } from 'react';
import {
  getApplications, getStats, createApplication, updateApplication,
  updateStatus, deleteApplication, getErrorMessage
} from '../api/applications';
import StatsBar from '../components/StatsBar';
import ApplicationCard from '../components/ApplicationCard';
import ApplicationForm from '../components/ApplicationForm';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    try {
      setError('');
      const [apps, statsData] = await Promise.all([
        getApplications({ status: statusFilter || undefined, search: search || undefined }),
        getStats()
      ]);
      if (requestId.current !== currentRequestId) return;
      setApplications(apps);
      setStats(statsData);
    } catch (err) {
      if (requestId.current !== currentRequestId) return;
      setError(getErrorMessage(err));
    } finally {
      if (requestId.current !== currentRequestId) return;
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (application) => {
    setEditing(application);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  // Throws a readable Error so the form can display it
  const handleSave = async (data) => {
    try {
      if (editing) {
        await updateApplication(editing._id, data);
      } else {
        await createApplication(data);
      }
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
    closeForm();
    load();
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateStatus(id, status);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await deleteApplication(id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <main className="container">
      <div className="page-header">
        <h1>Job Application Tracker</h1>
        <button className="btn-primary" onClick={openAdd}>+ Add application</button>
      </div>

      <StatsBar stats={stats} />

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search by company or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && !error && applications.length === 0 && (
        <p className="empty">No applications found. Click "Add application" to create one.</p>
      )}

      <div className="grid">
        {applications.map((app) => (
          <ApplicationCard
            key={app._id}
            application={app}
            onStatusChange={handleStatusChange}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {showForm && (
        <ApplicationForm application={editing} onSubmit={handleSave} onCancel={closeForm} />
      )}
    </main>
  );
}
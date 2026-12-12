const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export default function ApplicationCard({ application, onStatusChange, onEdit, onDelete }) {  const { _id, company, role, status, location, jobLink, salary, appliedDate, followUpDate, notes } = application;
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3>{role}</h3>
          <p className="company">{company}</p>
        </div>
        <span className={`badge status-${status.toLowerCase()}`}>{status}</span>
      </div>

      <ul className="details">
        {location && <li>Location: {location}</li>}
        {salary != null && <li>Salary: {Number(salary).toLocaleString('en-IN')}</li>}        <li>Applied: {formatDate(appliedDate)}</li>
        {followUpDate && <li>Follow up: {formatDate(followUpDate)}</li>}
        {jobLink && (
          <li>
            <a href={jobLink} target="_blank" rel="noreferrer">Job posting</a>
          </li>
        )}
      </ul>

      {notes && <p className="notes">{notes}</p>}

      <div className="card-actions">
        <select value={status} onChange={(e) => onStatusChange(_id, e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <div className="card-actions">
        <select value={status} onChange={(e) => onStatusChange(_id, e.target.value)}>
            {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
            ))}
        </select>
        <div className="button-group">
            <button className="btn-secondary" onClick={() => onEdit(application)}>Edit</button>
            <button className="btn-danger" onClick={() => onDelete(_id)}>Delete</button>
        </div>
        </div>      
        </div>
    </div>
  );
}
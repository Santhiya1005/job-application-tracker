const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export default function ApplicationCard({ application, onStatusChange, onEdit, onDelete }) {  const { _id, company, role, status, location, jobLink, salary, appliedDate, followUpDate, notes } = application;
  const followUp = followUpDate ? new Date(followUpDate) : null;
  const today = new Date();
  if (followUp) followUp.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const isOverdue = Boolean(
    followUp &&
    !Number.isNaN(followUp.getTime()) &&
    (status === 'Applied' || status === 'Interview') &&
    followUp < today
  );
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3>{role}</h3>
          <p className="company">{company}</p>
        </div>
        <div className="card-badges">
          <span className={`badge status-${status.toLowerCase()}`}>{status}</span>
          {isOverdue && <span className="badge badge-overdue">Overdue</span>}
        </div>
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
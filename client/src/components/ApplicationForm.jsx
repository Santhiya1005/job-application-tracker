import { useState } from 'react';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const today = () => new Date().toLocaleDateString('en-CA'); // yyyy-mm-dd in local time
const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const buildInitialValues = (application) => ({
  company: application?.company || '',
  role: application?.role || '',
  status: application?.status || 'Applied',
  location: application?.location || '',
  jobLink: application?.jobLink || '',
  salary: application?.salary ?? '',
  appliedDate: application ? toInputDate(application.appliedDate) : today(),
  followUpDate: application ? toInputDate(application.followUpDate) : '',
  notes: application?.notes || ''
});

const validate = (v) => {
  const errors = {};
  if (!v.company.trim()) errors.company = 'Company is required';
  if (!v.role.trim()) errors.role = 'Role is required';
  if (v.jobLink && !/^https?:\/\/.+/.test(v.jobLink)) errors.jobLink = 'Must start with http:// or https://';
  if (v.salary !== '' && Number(v.salary) < 0) errors.salary = 'Salary cannot be negative';
  if (!v.appliedDate) errors.appliedDate = 'Applied date is required';
  if (v.followUpDate && v.appliedDate && v.followUpDate < v.appliedDate) {
    errors.followUpDate = 'Follow-up cannot be before the applied date';
  }
  if (v.notes.length > 500) errors.notes = 'Notes cannot exceed 500 characters';
  return errors;
};

export default function ApplicationForm({ application, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => buildInitialValues(application));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload = {
      ...values,
      company: values.company.trim(),
      role: values.role.trim(),
      salary: values.salary === '' ? null : Number(values.salary),
      followUpDate: values.followUpDate || null
    };

    try {
      setSaving(true);
      setServerError('');
      await onSubmit(payload);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      <input name={name} value={values[name]} onChange={handleChange} {...props} />
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </label>
  );

  return (
    <div className="modal-backdrop">
      <form className="modal" onSubmit={handleSubmit} noValidate>
        <h2>{application ? 'Edit application' : 'Add application'}</h2>

        {field('company', 'Company *')}
        {field('role', 'Role *')}

        <label className="field">
          <span>Status</span>
          <select name="status" value={values.status} onChange={handleChange}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        {field('location', 'Location')}
        {field('jobLink', 'Job link', { placeholder: 'https://...' })}
        {field('salary', 'Salary', { type: 'number', min: 0 })}
        {field('appliedDate', 'Applied date *', { type: 'date' })}
        {field('followUpDate', 'Follow-up date', { type: 'date' })}

        <label className="field">
          <span>Notes ({values.notes.length}/500)</span>
          <textarea name="notes" rows="3" value={values.notes} onChange={handleChange} />
          {errors.notes && <small className="field-error">{errors.notes}</small>}
        </label>

        {serverError && <p className="error">{serverError}</p>}

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
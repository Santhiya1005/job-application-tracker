const mongoose = require('mongoose');
const Application = require('../models/Application');
const { STATUSES } = Application;

const FIELDS = ['company', 'role', 'status', 'location', 'jobLink', 'salary', 'appliedDate', 'followUpDate', 'notes'];

const httpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const pickFields = (body) =>
  FIELDS.reduce((obj, key) => {
    if (body[key] !== undefined) obj[key] = body[key];
    return obj;
  }, {});

const findOrFail = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid ID format');
  const application = await Application.findById(id);
  if (!application) throw httpError(404, 'Application not found');
  return application;
};

const createApplication = async (req, res) => {
  const application = await Application.create(pickFields(req.body));
  res.status(201).json(application);
};

const getApplications = async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) throw httpError(400, `Invalid status: ${status}`);
    filter.status = status;
  }
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { company: { $regex: escaped, $options: 'i' } },
      { role: { $regex: escaped, $options: 'i' } }
    ];
  }

  const applications = await Application.find(filter).sort({ createdAt: -1 });
  res.json(applications);
};

const getApplication = async (req, res) => {
  res.json(await findOrFail(req.params.id));
};

const updateApplication = async (req, res) => {
  const application = await findOrFail(req.params.id);
  application.set(pickFields(req.body));
  await application.save();
  res.json(application);
};

const updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) throw httpError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  const application = await findOrFail(req.params.id);
  application.status = status;
  await application.save();
  res.json(application);
};

const deleteApplication = async (req, res) => {
  const application = await findOrFail(req.params.id);
  await application.deleteOne();
  res.json({ message: 'Application deleted' });
};

const getStats = async (req, res) => {
  const counts = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const stats = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  counts.forEach(({ _id, count }) => { stats[_id] = count; });
  stats.total = Object.values(stats).reduce((a, b) => a + b, 0);
  res.json(stats);
};

module.exports = {
  createApplication, getApplications, getApplication,
  updateApplication, updateStatus, deleteApplication, getStats
};
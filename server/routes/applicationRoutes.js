const express = require('express');
const c = require('../controllers/applicationController');

const router = express.Router();

router.get('/stats', c.getStats); // must come before '/:id'
router.route('/').get(c.getApplications).post(c.createApplication);
router.route('/:id').get(c.getApplication).put(c.updateApplication).delete(c.deleteApplication);
router.patch('/:id/status', c.updateStatus);

module.exports = router;
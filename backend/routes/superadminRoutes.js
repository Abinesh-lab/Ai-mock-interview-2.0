const express = require('express');
const router = express.Router();
const superadminController = require('../controllers/superadminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('superadmin'));

router.get('/overview', superadminController.getOverview);
router.get('/companies', superadminController.getCompanies);
router.post('/companies', superadminController.createCompanyAndAdmin);
router.patch('/companies/:id/status', superadminController.updateCompanyStatus);
router.delete('/companies/:id', superadminController.deleteCompany);

router.get('/users', superadminController.getUsers);
router.patch('/users/:id/status', superadminController.updateUserStatus);
router.delete('/users/:id', superadminController.deleteUser);

router.get('/logs', superadminController.getInterviewLogs);
router.get('/settings', superadminController.getSettings);
router.put('/settings', superadminController.updateSettings);

module.exports = router;

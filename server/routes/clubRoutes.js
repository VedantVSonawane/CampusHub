const express = require('express');
const router = express.Router();
const clubController = require('../controllers/clubController');
const clubRequestController = require('../controllers/clubRequestController');
const { authenticateToken, authorizeAdmin } = require('../middleware/authMiddleware');

router.get('/', authenticateToken, clubController.getAllClubs);
router.get('/:id', authenticateToken, clubController.getClubById);
router.post('/', authenticateToken, authorizeAdmin, clubController.createClub);
router.delete('/:id', authenticateToken, authorizeAdmin, clubController.deleteClub);

// Club Management (President/Faculty)
router.put('/:id', authenticateToken, clubController.updateClubDetails);
router.put('/:id/assets', authenticateToken, clubController.updateClubAssets);
router.put('/:id/members/:userId', authenticateToken, clubController.updateMemberRole);
router.delete('/:id/members/:userId', authenticateToken, clubController.removeMember);
router.put('/:id/assign-president', authenticateToken, clubController.assignPresident);
router.put('/:id/promote', authenticateToken, clubController.promoteToPresident);
router.put('/:id/president/remove', authenticateToken, clubController.removePresident);
router.post('/:id/resign', authenticateToken, clubController.resignAsPresident);

// Membership Request Routes
router.post('/:id/join', authenticateToken, clubRequestController.submitRequest);
router.get('/:id/requests', authenticateToken, clubRequestController.getClubRequests);
router.put('/requests/:requestId', authenticateToken, clubRequestController.handleRequest);

module.exports = router;

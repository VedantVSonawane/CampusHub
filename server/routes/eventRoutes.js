const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authenticateToken, authorizeAdmin } = require('../middleware/authMiddleware');

// Public/Student Routes
router.get('/', authenticateToken, eventController.getAllEvents);
router.post('/:eventId/rsvp', authenticateToken, eventController.rsvpEvent);
router.delete('/:eventId/rsvp', authenticateToken, eventController.cancelRsvp);
router.get('/my-rsvps', authenticateToken, eventController.getMyEvents);

// Admin Routes
router.post('/', authenticateToken, authorizeAdmin, eventController.createEvent);
router.put('/:id', authenticateToken, authorizeAdmin, eventController.updateEvent);
router.delete('/:id', authenticateToken, authorizeAdmin, eventController.deleteEvent);

module.exports = router;

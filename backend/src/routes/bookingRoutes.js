const express = require('express');
const {
  createBooking,
  updateBookingStatus,
  getMyBookings,
} = require('../controllers/bookingController');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

router.use(requireAuth);

router.get('/mine', getMyBookings);
router.post('/', createBooking);
router.patch('/:id/status', updateBookingStatus);

module.exports = router;

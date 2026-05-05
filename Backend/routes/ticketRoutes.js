// routes/ticketRoutes.js
const express           = require('express');
const ticketController  = require('../Controllers/ticketController');
const router            = express.Router();

// … autres imports …

// 1) Historique
router.get('/history/:userId', ticketController.getUserHistory);

// 2) ACHAT → génération du QR
// On la déclare tout de suite, avant `/:id`
router.post('/buy', ticketController.buyTicket);

// 3) VALIDATION
router.post('/validate', ticketController.validateTicket);

// 4) CRUD “classique”
router.post('/',      ticketController.createTicket);
router.get('/',       ticketController.getAllTickets);
router.get('/:id',    ticketController.getTicketById);
router.put('/:id',    ticketController.updateTicket);
router.delete('/:id', ticketController.deleteTicket);

module.exports = router;

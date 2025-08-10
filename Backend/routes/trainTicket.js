const express = require('express');
const router = express.Router();
const { addTrainTicket, deleteTrainTicket, updateTrainTicket, getAllTrainTickets, getTrainTicketById } = require('../models/trainTicket');
const verifyUser = require('../middleware/verifyUser');

// Public route to get all available tickets
router.get('/', async (req, res) => {
    try {
        const tickets = await getAllTrainTickets();
        res.status(200).json({
            message: 'Available tickets retrieved successfully.',
            tickets: tickets
        });
    } catch (err) {
        res.status(500).json({
            message: 'Failed to retrieve tickets.',
            error: err.message
        });
    }
});

router.post('/add', verifyUser, async (req, res) => {
    const ticket = { ...req.body, user_id: req.user.id };
    try {
        const newTicket = await addTrainTicket(ticket);
        res.status(201).json({ message: 'Train ticket added successfully.', ticket: newTicket });
    } catch (err) {
        res.status(500).json({ message: 'Failed to add train ticket.', error: err.message });
    }
});

router.delete('/:id', verifyUser, async (req, res) => {
    try {
        const ticketId = req.params.id;
        const userId = req.user.id;

        const deletedTicket = await deleteTrainTicket(ticketId, userId);

        if (!deletedTicket) {
            return res.status(404).json({
                message: 'Ticket not found or you do not have permission to delete this ticket.'
            });
        }

        res.status(200).json({
            message: 'Train ticket deleted successfully.',
            ticket: deletedTicket
        });
    } catch (err) {
        res.status(500).json({
            message: 'Failed to delete train ticket.',
            error: err.message
        });
    }
});

router.put('/:id', verifyUser, async (req, res) => {
    try {
        const ticketId = req.params.id;
        const userId = req.user.id;
        const updates = req.body;

        const updatedTicket = await updateTrainTicket(ticketId, userId, updates);

        if (!updatedTicket) {
            return res.status(404).json({
                message: 'Ticket not found or you do not have permission to update this ticket.'
            });
        }

        res.status(200).json({
            message: 'Train ticket updated successfully.',
            ticket: updatedTicket
        });
    } catch (err) {
        res.status(500).json({
            message: 'Failed to update train ticket.',
            error: err.message
        });
    }
});

// Get ticket by ID
router.get('/:id', verifyUser, async (req, res) => {
    try {
        const ticketId = req.params.id;
        const ticket = await getTrainTicketById(ticketId);

        if (!ticket) {
            return res.status(404).json({
                message: 'Ticket not found'
            });
        }

        res.status(200).json({
            message: 'Ticket retrieved successfully',
            ticket: ticket
        });
    } catch (err) {
        res.status(500).json({
            message: 'Failed to retrieve ticket',
            error: err.message
        });
    }
});

module.exports = router;
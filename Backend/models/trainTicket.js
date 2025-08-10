const pool = require('./root_db');

async function addTrainTicket(ticket) {
    const {
        user_id, train_number, train_name, origin, destination,
        boarding_time, journey_date, seat_number, coach_type,
        ticket_class, pnr_number, price, is_booked, booked_by,
        note, contact_public
    } = ticket;

    const result = await pool.query(
        `INSERT INTO train_tickets (
            user_id, train_number, train_name, origin, destination,
            boarding_time, journey_date, seat_number, coach_type,
            ticket_class, pnr_number, price, is_booked, booked_by,
            note, contact_public
        ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16
        ) RETURNING *`,
        [
            user_id, train_number, train_name, origin, destination,
            boarding_time, journey_date, seat_number, coach_type,
            ticket_class, pnr_number, price, is_booked, booked_by,
            note, contact_public
        ]
    );
    return result.rows[0];
}

async function deleteTrainTicket(ticketId, userId) {
    const result = await pool.query(
        'DELETE FROM train_tickets WHERE id = $1 AND user_id = $2 RETURNING *',
        [ticketId, userId]
    );
    return result.rows[0];
}

async function updateTrainTicket(ticketId, userId, updates) {
    const allowedUpdates = [
        'train_number', 'train_name', 'origin', 'destination',
        'boarding_time', 'journey_date', 'seat_number', 'coach_type',
        'ticket_class', 'pnr_number', 'price', 'is_booked', 'booked_by',
        'note', 'contact_public'
    ];

    // Filter out any fields that aren't in allowedUpdates
    const validUpdates = Object.keys(updates)
        .filter(key => allowedUpdates.includes(key))
        .reduce((obj, key) => {
            obj[key] = updates[key];
            return obj;
        }, {});

    // Create the SET clause for the SQL query
    const setClause = Object.keys(validUpdates)
        .map((key, index) => `${key} = $${index + 3}`)
        .join(', ');

    const values = [ticketId, userId, ...Object.values(validUpdates)];

    const result = await pool.query(
        `UPDATE train_tickets 
         SET ${setClause}
         WHERE id = $1 AND user_id = $2 
         RETURNING *`,
        values
    );

    return result.rows[0];
}

async function getAllTrainTickets() {
    const result = await pool.query(
        `SELECT 
            id, train_number, train_name, origin, destination,
            boarding_time, journey_date, seat_number, coach_type,
            ticket_class, price, note, contact_public,
            user_id, is_booked
         FROM train_tickets 
         WHERE is_booked = false
         AND journey_date >= CURRENT_DATE
         ORDER BY journey_date ASC`,
    );
    return result.rows;
}

async function getTrainTicketById(ticketId) {
    const result = await pool.query(
        `SELECT 
            id, train_number, train_name, origin, destination,
            boarding_time, journey_date, seat_number, coach_type,
            ticket_class, price, note, contact_public,
            user_id, is_booked, booked_by
         FROM train_tickets 
         WHERE id = $1`,
        [ticketId]
    );
    return result.rows[0];
}

module.exports = { addTrainTicket, deleteTrainTicket, updateTrainTicket, getAllTrainTickets, getTrainTicketById };
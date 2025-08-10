import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button } from '../components/common';
import { ticketAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import '../styles/TicketList.css'; // ✅ CSS import

const TicketList = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const fetchTickets = useCallback(async () => {
        try {
            const response = await ticketAPI.getTickets();
            setTickets(response.data.tickets);
            setError('');
        } catch (err) {
            console.error('Failed to fetch tickets:', err);
            setError('Failed to load tickets. Please try again later.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    const formatDate = useCallback((dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }, []);

    const formatTime = useCallback((timeStr) => {
        return new Date(`2000-01-01T${timeStr}`).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }, []);

    const formatPrice = useCallback((price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(price);
    }, []);

    const sortedTickets = useMemo(() => {
        return [...tickets].sort((a, b) => {
            const dateA = new Date(a.journey_date);
            const dateB = new Date(b.journey_date);
            if (dateA > dateB) return 1;
            if (dateA < dateB) return -1;

            const timeA = new Date(`2000-01-01T${a.boarding_time}`);
            const timeB = new Date(`2000-01-01T${b.boarding_time}`);
            return timeA - timeB;
        });
    }, [tickets]);

    const handleViewDetails = useCallback((ticketId) => {
        navigate(`/tickets/${ticketId}`);
    }, [navigate]);

    if (loading) {
        return (
            <div className="ticketlist-loading">
                <p>Loading tickets...</p>
            </div>
        );
    }

    return (
        <div className="ticketlist-container">
            <div className="ticketlist-wrapper">
                <div className="ticketlist-header">
                    <h1>Available Train Tickets</h1>
                    {isAuthenticated && (
                        <Button onClick={() => navigate('/tickets/add')} className="add-button">
                            Add New Ticket
                        </Button>
                    )}
                </div>

                {error ? (
                    <p className="ticketlist-error">{error}</p>
                ) : sortedTickets.length === 0 ? (
                    <p className="ticketlist-empty">No tickets available at the moment.</p>
                ) : (
                    <div className="ticketlist-grid">
                        {sortedTickets.map((ticket) => (
                            <Card key={ticket.id} className="ticket-card">
                                <div className="ticket-content">
                                    <div className="ticket-header">
                                        <div>
                                            <h3>{ticket.train_name}</h3>
                                            <p className="ticket-number">Train No: {ticket.train_number}</p>
                                        </div>
                                        <span className="ticket-price">{formatPrice(ticket.price)}</span>
                                    </div>

                                    <div className="ticket-info">
                                        <div><strong>From:</strong> {ticket.origin}</div>
                                        <div><strong>To:</strong> {ticket.destination}</div>
                                        <div><strong>Date:</strong> {formatDate(ticket.journey_date)}</div>
                                        <div><strong>Time:</strong> {formatTime(ticket.boarding_time)}</div>
                                    </div>

                                    <div className="ticket-extra">
                                        <div><strong>Class:</strong> {ticket.ticket_class}</div>
                                        <div><strong>Seat:</strong> {ticket.seat_number || 'Not specified'}</div>
                                        {ticket.note && <p className="ticket-note">Note: {ticket.note}</p>}
                                    </div>

                                    <Button
                                        onClick={() => isAuthenticated ? handleViewDetails(ticket.id) : navigate('/login')}
                                        className="view-button"
                                    >
                                        {isAuthenticated ? 'View Details' : 'Login to Book'}
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TicketList;

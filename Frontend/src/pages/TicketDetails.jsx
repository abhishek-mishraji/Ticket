import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button } from '../components/common';
import { ticketAPI, authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import '../styles/TicketDetails.css'; // ✅ Add this line

const TicketDetails = () => {
    const [ticket, setTicket] = useState(null);
    const [owner, setOwner] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        fetchTicketDetails();
    }, [id, isAuthenticated, navigate]);

    const fetchTicketDetails = async () => {
        try {
            setLoading(true);
            const ticketResponse = await ticketAPI.getTicketById(id);
            const ticket = ticketResponse.data.ticket;
            setTicket(ticket);

            if (ticket.user_id) {
                try {
                    const ownerResponse = await authAPI.getUserById(ticket.user_id);
                    setOwner(ownerResponse.data.user);
                } catch (err) {
                    console.error('Failed to fetch owner details:', err);
                }
            }
            setError('');
        } catch (err) {
            setError('Failed to load ticket details. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (timeStr) => {
        return new Date(`2000-01-01T${timeStr}`).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(price);
    };

    if (loading) {
        return (
            <div className="ticketdetails-loading">
                <p>Loading ticket details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="ticketdetails-error">
                <p>{error}</p>
                <Button onClick={() => navigate('/tickets')} className="ticketdetails-back">
                    Back to Tickets
                </Button>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="ticketdetails-error">
                <p>Ticket not found.</p>
                <Button onClick={() => navigate('/tickets')} className="ticketdetails-back">
                    Back to Tickets
                </Button>
            </div>
        );
    }

    return (
        <div className="ticketdetails-container">
            <div className="ticketdetails-wrapper">
                <div className="ticketdetails-header">
                    <Button
                        onClick={() => navigate('/tickets')}
                        className="ticketdetails-back"
                    >
                        Back
                    </Button>
                    <h1>Ticket Details</h1>
                </div>

                <Card>
                    <div className="ticketdetails-card">
                        <div className="ticketdetails-top">
                            <div>
                                <h2>{ticket.train_name}</h2>
                                <p className="ticket-number">Train No: {ticket.train_number}</p>
                            </div>
                            <span className="ticket-price">{formatPrice(ticket.price)}</span>
                        </div>

                        <div className="ticketdetails-sections">
                            <div className="ticketdetails-section">
                                <h3>Journey Details</h3>
                                <p><strong>From:</strong> {ticket.origin}</p>
                                <p><strong>To:</strong> {ticket.destination}</p>
                                <p><strong>Date:</strong> {formatDate(ticket.journey_date)}</p>
                                <p><strong>Time:</strong> {formatTime(ticket.boarding_time)}</p>
                            </div>
                            <div className="ticketdetails-section">
                                <h3>Ticket Details</h3>
                                <p><strong>Class:</strong> {ticket.ticket_class}</p>
                                <p><strong>Seat:</strong> {ticket.seat_number || 'Not specified'}</p>
                                {ticket.note && <p><strong>Note:</strong> {ticket.note}</p>}
                            </div>
                        </div>

                        <div className="ticketdetails-owner">
                            <h3>Owner Details</h3>
                            {owner && isAuthenticated ? (
                                <div className="ticketdetails-owner-grid">
                                    <p><strong>Name:</strong> {owner.name}</p>
                                    <p><strong>Email:</strong> {owner.email}</p>
                                    <p><strong>Mobile:</strong> {owner.mobile_number}</p>
                                </div>
                            ) : !isAuthenticated ? (
                                <div className="ticketdetails-loginprompt">
                                    <p>Please login to view owner details</p>
                                    <Button
                                        onClick={() => navigate('/login')}
                                        className="ticketdetails-login"
                                    >
                                        Login Now
                                    </Button>
                                </div>
                            ) : (
                                <p>Owner details not available</p>
                            )}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default TicketDetails;

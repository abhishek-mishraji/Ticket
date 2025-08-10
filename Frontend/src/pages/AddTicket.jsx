import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Input, Button } from '../components/common';
import { ticketAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import '../styles/AddTicket.css'; // 🔗 Include the separate CSS file

const AddTicket = () => {
    const navigate = useNavigate();
    const { token, isAuthenticated, user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        train_number: '',
        train_name: '',
        origin: '',
        destination: '',
        boarding_time: '',
        journey_date: '',
        seat_number: '',
        coach_type: '',
        ticket_class: '',
        pnr_number: '',
        price: '',
        is_booked: false,
        note: '',
        contact_public: true
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            if (!token || !isAuthenticated) {
                setError('Please login to add a ticket');
                navigate('/login');
                return;
            }

            const ticketData = {
                ...formData,
                price: Number(formData.price)
            };

            const requiredFields = ['train_number', 'train_name', 'origin', 'destination', 'journey_date', 'price'];
            const missingFields = requiredFields.filter(field => !ticketData[field]);

            if (missingFields.length > 0) {
                throw new Error(`Please fill in all required fields: ${missingFields.join(', ')}`);
            }

            const response = await ticketAPI.addTicket(ticketData);
            if (response?.data) {
                navigate('/tickets');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                setError('Your session has expired. Please login again.');
                navigate('/login');
            } else {
                setError(err.message || 'Failed to add ticket');
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (!user?.is_verified) {
        return (
            <div className="addticket-container">
                <div className="addticket-wrapper">
                    <Card title="Email Verification Required">
                        <div className="verify-message">
                            <span>Please verify your email before adding a ticket</span>
                            {user?.email ? (
                                <button
                                    onClick={() => navigate('/verify-otp', {
                                        state: { email: user.email }
                                    })}
                                    className="verify-button"
                                >
                                    Verify Email Now
                                </button>
                            ) : (
                                <div className="verify-expired">
                                    <p>Session expired. Please login again.</p>
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="verify-button"
                                    >
                                        Go to Login
                                    </button>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="addticket-container">
            <div className="addticket-wrapper">
                <Card title="Add New Train Ticket">
                    <form onSubmit={handleSubmit} className="addticket-form">
                        <div className="form-grid-2">
                            <Input label="Train Number" name="train_number" value={formData.train_number} onChange={handleChange} required />
                            <Input label="Train Name" name="train_name" value={formData.train_name} onChange={handleChange} required />
                        </div>
                        <div className="form-grid-2">
                            <Input label="Origin" name="origin" value={formData.origin} onChange={handleChange} required />
                            <Input label="Destination" name="destination" value={formData.destination} onChange={handleChange} required />
                        </div>
                        <div className="form-grid-2">
                            <Input label="Journey Date" type="date" name="journey_date" value={formData.journey_date} onChange={handleChange} required />
                            <Input label="Boarding Time" type="time" name="boarding_time" value={formData.boarding_time} onChange={handleChange} required />
                        </div>
                        <div className="form-grid-3">
                            <Input label="Seat Number" name="seat_number" value={formData.seat_number} onChange={handleChange} />
                            <Input label="Coach Type" name="coach_type" value={formData.coach_type} onChange={handleChange} />
                            <Input label="Ticket Class" name="ticket_class" value={formData.ticket_class} onChange={handleChange} />
                        </div>
                        <div className="form-grid-2">
                            <Input label="PNR Number" name="pnr_number" value={formData.pnr_number} onChange={handleChange} />
                            <Input label="Price (₹)" type="number" name="price" value={formData.price} onChange={handleChange} required />
                        </div>
                        <div>
                            <div className="form-group">
                                <label htmlFor="note" className="form-label">Note</label>
                                <textarea
                                    id="note"
                                    name="note"
                                    value={formData.note}
                                    onChange={handleChange}
                                    placeholder="Any special requirements or notes"
                                    className="note-textarea"
                                ></textarea>
                            </div>


                        </div>
                        <div className="checkbox-row">
                            <input
                                type="checkbox"
                                id="contact_public"
                                name="contact_public"
                                checked={formData.contact_public}
                                onChange={handleChange}
                            />
                            <label htmlFor="contact_public">
                                Make contact details public
                            </label>
                        </div>
                        {error && (
                            <div className="form-error">{error}</div>
                        )}
                        <div className="form-actions">
                            <Button type="button" onClick={() => navigate('/tickets')} className="cancel-button">
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? 'Adding...' : 'Add Ticket'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default AddTicket;

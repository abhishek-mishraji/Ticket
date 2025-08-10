import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, Input, Button } from '../components/common';
import { authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import '../styles/VarifyOTP.css'; // ✅ New CSS file

const VerifyOTP = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const [email, setEmail] = useState(location.state?.email || '');
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [countdown, setCountdown] = useState(30);

    useEffect(() => {
        if (email && countdown === 30) {
            handleSendOTP();
        }
    }, [email]);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const handleSendOTP = async () => {
        try {
            await authAPI.sendOTP({ email });
            setCountdown(30);
        } catch (err) {
            setError('Failed to send OTP');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await authAPI.verifyOTP({ email, otp });
            const token = response.data.token || localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication required. Please log in again.');
            }

            const userData = {
                ...response.data.user,
                is_verified: true
            };

            localStorage.setItem('token', token);
            login(userData, token);
            navigate('/tickets');
        } catch (err) {
            if (err.response?.status === 401) {
                setError('Your session has expired. Please login again.');
                navigate('/login');
            } else {
                setError(err.response?.data?.message || err.message || 'Invalid OTP');
            }
        }
    };

    return (
        <div className="verify-container">
            <div className="verify-card">
                <Card title="Verify OTP">
                    <form onSubmit={handleSubmit} className="verify-form">
                        <Input
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <Input
                            label="OTP"
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            required
                            maxLength="6"
                        />
                        {error && <p className="verify-error">{error}</p>}
                        <Button type="submit" className="verify-button">Verify OTP</Button>
                        <div className="verify-resend">
                            {countdown > 0 ? (
                                <p>Resend OTP in {countdown} seconds</p>
                            ) : (
                                <button type="button" onClick={handleSendOTP} className="resend-link">
                                    Resend OTP
                                </button>
                            )}
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default VerifyOTP;

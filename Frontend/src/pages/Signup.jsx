import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaPhone } from 'react-icons/fa';
import { authAPI } from '../utils/api';
import { motion } from 'framer-motion';
import '../styles/Signup.css';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        mobile_number: '',
    });
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (formData.mobile_number && !/^\d{10}$/.test(formData.mobile_number)) {
            newErrors.mobile_number = 'Please enter a valid 10-digit mobile number';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            const response = await authAPI.signup(formData);
            navigate('/verify-otp', {
                state: {
                    email: formData.email,
                    message: response?.data?.message || 'Please verify your email',
                },
            });
        } catch (err) {
            const errorMessage =
                err.response?.data?.message || 'An error occurred during signup';
            setSubmitError(errorMessage);

            if (errorMessage.includes('already exists')) {
                setErrors((prev) => ({
                    ...prev,
                    email: 'This email is already registered',
                }));
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Motion Variants
    const fadeUp = {
        hidden: { opacity: 0, y: 30 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.1 },
        }),
    };

    return (
        <div className="signup-container">
            <motion.div
                className="signup-card"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
            >
                <div className="signup-header">
                    <motion.h1
                        className="signup-title"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        Create Account
                    </motion.h1>
                    <motion.p
                        className="signup-subtitle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        Join us to start booking and selling train tickets
                    </motion.p>
                </div>

                <form onSubmit={handleSubmit} className="signup-form">
                    {['name', 'email', 'password', 'mobile_number'].map((field, i) => {
                        const labels = {
                            name: 'Name',
                            email: 'Email',
                            password: 'Password',
                            mobile_number: 'Mobile Number',
                        };
                        const icons = {
                            name: <FaUser className="icon" />,
                            email: <FaEnvelope className="icon" />,
                            password: <FaLock className="icon" />,
                            mobile_number: <FaPhone className="icon" />,
                        };
                        const typeMap = {
                            name: 'text',
                            email: 'email',
                            password: 'password',
                            mobile_number: 'tel',
                        };
                        return (
                            <motion.div
                                className="form-group"
                                key={field}
                                custom={i}
                                initial="hidden"
                                animate="visible"
                                variants={fadeUp}
                            >
                                <label htmlFor={field}>{labels[field]}</label>
                                <div className="input-container">
                                    <input
                                        id={field}
                                        name={field}
                                        type={typeMap[field]}
                                        value={formData[field]}
                                        onChange={handleChange}
                                        placeholder={
                                            field === 'mobile_number'
                                                ? '10-digit mobile number'
                                                : undefined
                                        }
                                        required={field !== 'mobile_number'}
                                    />
                                    {icons[field]}
                                </div>
                                {errors[field] && (
                                    <motion.div
                                        className="error-message"
                                        initial={{ x: -10, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                    >
                                        {errors[field]}
                                    </motion.div>
                                )}
                            </motion.div>
                        );
                    })}

                    {submitError && (
                        <motion.div
                            className="error-message"
                            style={{ textAlign: 'center' }}
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                        >
                            {submitError}
                        </motion.div>
                    )}

                    <motion.button
                        type="submit"
                        className="submit-button"
                        whileTap={{ scale: 0.96 }}
                        disabled={isLoading}
                    >
                        {isLoading && <span className="loading-spinner" />}
                        {isLoading ? 'Creating Account...' : 'Sign Up'}
                    </motion.button>

                    <motion.div
                        className="login-link"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        Already have an account?
                        <a
                            href="/login"
                            onClick={(e) => {
                                e.preventDefault();
                                navigate('/login');
                            }}
                        >
                            Login
                        </a>
                    </motion.div>
                </form>
            </motion.div>
        </div>
    );
};

export default Signup;

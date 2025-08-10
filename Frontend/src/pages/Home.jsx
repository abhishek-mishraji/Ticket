import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common';
import trainImage from '../assets/img/train.png';

import '../styles/Home.css';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const Home = () => {
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAuth();
    const [showScrollTop, setShowScrollTop] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    useEffect(() => {
        const onScroll = () => {
            setShowScrollTop(window.scrollY > 300);
        };
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="home-container">
            {/* Hero Section */}
            <section className="hero-section bg-pattern">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        className="relative z-10 lg:max-w-2xl"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="hero-content">
                            <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                                <span className="block">Book Your Train</span>
                                <span className="block text-blue-600">Tickets Online</span>
                            </h1>
                            <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl md:mt-5 md:text-xl">
                                Quick, easy, and convenient way to book your train tickets.
                                Start your journey with us today!
                            </p>
                            <div className="mt-5 sm:mt-8 sm:flex sm:justify-start">
                                {isAuthenticated ? (
                                    <div className="space-x-4">
                                        <Button onClick={() => navigate('/tickets/add')} className="bg-blue-600 text-white hover:bg-blue-700">
                                            Add Ticket
                                        </Button>
                                        <Button onClick={() => navigate('/tickets')} className="bg-gray-100 text-gray-600 hover:bg-gray-200">
                                            View Tickets
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-x-4">
                                        <Button onClick={() => navigate('/login')}>Login</Button>
                                        <Button onClick={() => navigate('/signup')} className="bg-blue-100 text-blue-600 hover:bg-blue-200">
                                            Sign Up
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Hero Illustration */}
            <section className="hero-illustration">
                <img
                    src={trainImage}
                    alt="Train ticket booking illustration"
                    loading="lazy"
                />
            </section>

            {/* Features Section */}
            <section className="features-section">
                <motion.div
                    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="text-center">
                        <h2 className="text-base text-blue-600 font-semibold tracking-wide uppercase">Features</h2>
                        <p className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Why Choose Us?</p>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            { title: 'Easy Booking', desc: 'Book your tickets in just a few clicks. Simple and intuitive interface.' },
                            { title: 'Secure Payments', desc: 'Your transactions are protected with industry-standard security.' },
                            { title: '24/7 Support', desc: 'Our customer support team is always ready to help you.' },
                        ].map((feature, i) => (
                            <motion.div
                                className="feature-card"
                                key={i}
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <h3 className="text-lg font-medium text-gray-900">{feature.title}</h3>
                                <p className="mt-2 text-base text-gray-500">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Trusted By Section */}
            <section className="trusted-section">
                <div className="trusted-wrapper">
                    <h3>Trusted by 10,000+ travelers</h3>
                    <p>Our platform is used daily by students, professionals, and families across India.</p>
                </div>
            </section>

            {/* Testimonials */}
            <section className="testimonial-section">
                <div className="max-w-3xl mx-auto text-center">
                    <p className="italic text-gray-600 text-lg">
                        “I found a last-minute train ticket when everything else was full. Lifesaver!”
                    </p>
                    <span className="text-blue-600 mt-2 block font-semibold">– Priya, Delhi</span>
                </div>
            </section>

            {/* Links Section */}
            <section className="links-section">
                <div className="max-w-6xl mx-auto text-center">
                    <h4 className="text-xl font-semibold mb-2">Helpful Links</h4>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Button onClick={() => navigate('/faq')} className="bg-gray-100">FAQ</Button>
                        <Button onClick={() => navigate('/contact')} className="bg-gray-100">Contact</Button>
                        <Button onClick={() => navigate('/support')} className="bg-gray-100">Support</Button>
                    </div>
                </div>
            </section>

            {/* Scroll to top button */}
            {showScrollTop && (
                <button onClick={scrollToTop} className="scroll-to-top" aria-label="Scroll to top">
                    ↑ Top
                </button>
            )}
        </div>
    );
};

export default Home;

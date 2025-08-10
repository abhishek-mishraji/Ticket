import { Link } from 'react-router-dom';
import { BsFacebook, BsInstagram, BsTwitter, BsWhatsapp } from "react-icons/bs";
import { FaTrain } from 'react-icons/fa';
import '../styles/Footer.css';

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-grid">
                    <div className="footer-section" style={{ '--section-index': 0 }}>
                        <Link to="/" className="flex items-center mb-4">
                            <FaTrain className="h-6 w-6 text-blue-400" />
                            <span className="text-xl font-semibold text-white ml-2">Train Tickets</span>
                        </Link>
                        <p className="text-gray-300">
                            Your trusted platform for hassle-free train ticket booking and reselling.
                        </p>
                    </div>

                    <div className="footer-section" style={{ '--section-index': 1 }}>
                        <h3>Quick Links</h3>
                        <ul>
                            <li><Link to="/tickets">Available Tickets</Link></li>
                            <li><Link to="/tickets/add">Sell Ticket</Link></li>
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/signup">Sign Up</Link></li>
                        </ul>
                    </div>

                    <div className="footer-section" style={{ '--section-index': 2 }}>
                        <h3>Support</h3>
                        <ul>
                            <li><a href="tel:+1234567890">Help Center</a></li>
                            <li><a href="mailto:support@traintickets.com">Email Support</a></li>
                            <li><a href="#">FAQs</a></li>
                        </ul>
                    </div>

                    <div className="footer-section" style={{ '--section-index': 3 }}>
                        <h3>Legal</h3>
                        <ul>
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Terms &amp; Conditions</a></li>
                            <li><a href="#">Refund Policy</a></li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p className="mb-4">© {new Date().getFullYear()} Train Tickets™. All rights reserved.</p>
                    <div className="flex justify-center space-x-6">
                        <a href="#" className="text-gray-400 hover:text-blue-400">
                            <BsFacebook size={20} />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-pink-400">
                            <BsInstagram size={20} />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-blue-400">
                            <BsTwitter size={20} />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-green-400">
                            <BsWhatsapp size={20} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
export default Footer;

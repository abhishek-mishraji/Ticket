import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './common';
import '../styles/Header.css';

const Header = () => {
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <header className="header">
            <div className="header-container">
                <div className="logo-container" onClick={() => navigate('/')}>
                    <span className="logo-text">TrainTickets</span>
                </div>
                <nav className="nav-links">
                    {isAuthenticated ? (
                        <>
                            <Button
                                onClick={() => navigate('/tickets/add')}
                                className="nav-button primary">
                                Add Ticket
                            </Button>
                            <Button
                                onClick={() => navigate('/tickets')}
                                className="nav-button secondary">
                                View Tickets
                            </Button>
                            <Button
                                onClick={handleLogout}
                                className="nav-button danger">
                                Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                onClick={() => navigate('/tickets')}
                                className="nav-button secondary">
                                View Tickets
                            </Button>
                            <Button
                                onClick={() => navigate('/login')}
                                className="nav-button primary">
                                Login
                            </Button>
                            <Button
                                onClick={() => navigate('/signup')}
                                className="nav-button secondary">
                                Sign Up
                            </Button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;

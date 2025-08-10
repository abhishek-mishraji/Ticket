import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => {
        // Initialize token from localStorage
        const savedToken = localStorage.getItem('token');
        return savedToken || null;
    });
    const isAuthenticated = !!token;

    useEffect(() => {
        // Update localStorage when token changes
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }, [token]);

    const login = (userData, authToken) => {
        if (!authToken) {
            console.error('No token provided during login');
            return;
        }
        console.log('Setting token:', authToken); // Debug log
        // Store token without Bearer prefix
        setUser(userData);
        setToken(authToken);
        localStorage.setItem('token', authToken);
    };

    const logout = async () => {
        try {
            // Call the logout API endpoint
            await authAPI.logout();
            // Clear local state
            setUser(null);
            setToken(null);
            localStorage.removeItem('token');
        } catch (error) {
            console.error('Logout error:', error);
            // Still clear local state even if API call fails
            setUser(null);
            setToken(null);
            localStorage.removeItem('token');
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            isAuthenticated,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

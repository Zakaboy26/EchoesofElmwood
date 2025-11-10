import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
    const navigate = useNavigate();
    const [avatar, setAvatar] = useState(null);
    const [username, setUsername] = useState('');
    const token = localStorage.getItem('authToken');
    const decodedToken = token ? JSON.parse(atob(token.split('.')[1])) : null;
    const userRole = decodedToken?.role || null;

    const handleNavigation = (path) => {
        if (path === '/logout') {
            localStorage.removeItem('authToken'); // Remove token on logout
            localStorage.removeItem('username'); // Remove username on logout
            localStorage.removeItem('role');     // Remove role on logout
            navigate('/login'); // Redirect to the login page
        } else {
            navigate(path); // Navigate to other paths normally
        }
    };

    useEffect(() => {
        //created this function to fetch the user's profile data including their avatar and username
        const fetchProfile = async () => {
            try {
                const response = await fetch('/api/user/profile', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setAvatar(data.avatar);
                    setUsername(data.username);
                }
            } catch (error) {
                console.error('Error fetching profile:', error);
            }
        };

        //added this condition to only fetch the profile if a token exists
        if (token) {
            fetchProfile();
        }
    }, [token]);

    return (
        <nav className="navbar">
            <div className="navbar-links">
                <button
                    onClick={() => handleNavigation('/home')}
                    className="navbar-link"
                >
                    Home
                </button>
                <button
                    onClick={() => handleNavigation('/instructions')}
                    className="navbar-link"
                >
                    Instructions
                </button>
                <button
                    onClick={() => handleNavigation('/settings')}
                    className="navbar-link"
                >
                    Settings
                </button>
                {/* Render Admin Dashboard link if role is admin */}
                {userRole === 'admin' && (
                    <button
                        onClick={() => handleNavigation('/admin/dashboard')}
                        className="navbar-link"
                    >
                        Admin Dashboard
                    </button>
                )}
                {/* Render User Dashboard link */}
                <button
                    onClick={() => handleNavigation('/user/dashboard')}
                    className="navbar-link"
                >
                    User Dashboard
                </button>
                {/* Add Scoreboard Button */}
                <button
                    onClick={() => handleNavigation('/scoreboard')}
                    className="navbar-link scoreboard-link"
                >
                    Scoreboard
                </button>
            </div>
            <div className="navbar-logout">
                <button
                    onClick={() => handleNavigation('/profile')}
                    className="navbar-link profile-link"
                >
                    <div className="profile-button-content">
                        <div className="navbar-avatar">
                            {avatar ? (
                                <img 
                                    src={avatar} 
                                    alt="Profile" 
                                    className="navbar-avatar-image"
                                />
                            ) : (
                                <div className="navbar-avatar-placeholder">
                                    {username ? username[0].toUpperCase() : '?'}
                                </div>
                            )}
                        </div>
                        Profile
                    </div>
                </button>
                <button
                    onClick={() => handleNavigation('/logout')}
                    className="navbar-link"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;

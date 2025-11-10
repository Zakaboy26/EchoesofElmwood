import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CryptoJS from 'crypto-js'; // For encryption
import axios from 'axios';
import './Home.css';

const Home = () => {
    const [fontSize, setFontSize] = useState(16);
    const [username, setUsername] = useState("");
    const [role, setRole] = useState("");
    const [countdown, setCountdown] = useState(null); // For countdown timer
    const [avatar, setAvatar] = useState(null);
    const navigate = useNavigate();
    const [lastPlayedEpisode, setLastPlayedEpisode] = useState(1);

    const encryptionKey = 'your-secret-key';

    const decryptData = (cipherText) => {
        try {
            const bytes = CryptoJS.AES.decrypt(cipherText, encryptionKey);
            return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
        } catch (error) {
            console.error('Error decrypting data:', error);
            return null;
        }
    };

    const handleLogout = async () => {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const response = await fetch('/api/logout', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    console.log('Successfully logged out on the backend.');
                } else {
                    console.error('Failed to log out on the backend.');
                }
            } catch (err) {
                console.error('Error during logout:', err);
            }
        }

        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        localStorage.removeItem('role');
        setUsername("");
        setRole("");
        navigate('/login');
    };

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            console.log("No token found. Redirecting to login...");
            navigate('/login');
            return;
        }

        const fetchUsername = async () => {
            try {
                const response = await fetch('/api/user/profile', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setUsername(data.username || "Guest");
                    setUsername(data.username || "Guest"); // Set the username or default to "Guest"
                    setAvatar(data.avatar);
                } else {
                    console.error("Failed to fetch username");
                    setUsername("Guest");
                }
            } catch (error) {
                console.error("Error fetching username:", error);
                setUsername("Guest");
            }
        };

        fetchUsername();

        const savedRole = decryptData(localStorage.getItem('role'));
        if (savedRole) {
            setRole(savedRole);
        }

        document.documentElement.style.setProperty('--dynamic-font-size', `${fontSize}px`);

        let warnBeforeLogoutTimeout;
        let inactivityTimeout;
        let countdownInterval;

        const startCountdown = () => {
            let timeLeft = 60;
            setCountdown(timeLeft);

            countdownInterval = setInterval(() => {
                timeLeft -= 1;
                setCountdown(timeLeft);

                if (timeLeft <= 0) {
                    clearInterval(countdownInterval);
                }
            }, 1000);
        };

        const resetCountdown = () => {
            clearInterval(countdownInterval);
            setCountdown(null);
        };

        warnBeforeLogoutTimeout = setTimeout(() => {
            startCountdown();
        }, 4 * 60 * 1000);

        inactivityTimeout = setTimeout(async () => {
            alert('You have been logged out due to inactivity.');
            await handleLogout();
        }, 5 * 60 * 1000);

        const resetInactivityTimeout = () => {
            clearTimeout(warnBeforeLogoutTimeout);
            clearTimeout(inactivityTimeout);
            resetCountdown();

            warnBeforeLogoutTimeout = setTimeout(() => {
                startCountdown();
            }, 4 * 60 * 1000);

            inactivityTimeout = setTimeout(async () => {
                alert('You have been logged out due to inactivity.');
                await handleLogout();
            }, 5 * 60 * 1000);
        };

        window.addEventListener('mousemove', resetInactivityTimeout);
        window.addEventListener('keydown', resetInactivityTimeout);
        restartAudio();


        return () => {
            clearTimeout(warnBeforeLogoutTimeout);
            clearTimeout(inactivityTimeout);
            clearInterval(countdownInterval);

            // Stop TTS on component unmount
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }

            window.removeEventListener('mousemove', resetInactivityTimeout);
            window.removeEventListener('keydown', resetInactivityTimeout);
        };
    }, [fontSize, navigate]);

    useEffect(() => {
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
            recognition.lang = 'en-US';
            recognition.continuous = true;

            recognition.onresult = (event) => {
                const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
                console.log('Voice command received:', transcript);

                if (transcript.includes('settings')) {
                    handleButtonClick('settings');
                } else if (transcript.includes('play')) {
                    handleButtonClick('play');
                } else if (transcript.includes('instructions')) {
                    handleButtonClick('instructions');
                } else if (transcript.includes('logout')) {
                    handleButtonClick('logout');
                } else if (transcript.includes('user dashboard')) {
                    handleButtonClick('user-dashboard');
                } else if (transcript.includes('edit profile')) {
                    handleButtonClick('profile');
                } else {
                    console.log('Unrecognized command.');
                }
            };

            recognition.onerror = (error) => {
                console.error('Voice recognition error:', error);
            };

            recognition.start();

            return () => {
                recognition.stop();
                // Stop TTS when voice recognition stops
                if ('speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                }
            };
        } else {
            console.warn('SpeechRecognition is not supported in this environment.');
        }
    }, []);

    const restartAudio = () => {
        if ('speechSynthesis' in window) {
            const synth = window.speechSynthesis;
            synth.cancel();
            const welcomeMessage = `Welcome ${username}! Choose your options: Settings, Play, Instructions, Admin Dashboard, User Dashboard, or Logout.`;
            const utterance = new SpeechSynthesisUtterance(welcomeMessage);
            utterance.lang = 'en-US';
            synth.speak(utterance);
        }
    };

    const stopAudio = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    };

    const handleButtonClick = (pageName) => {
        console.log(`Navigating to ${pageName}`);
        switch (pageName.toLowerCase()) {
            case 'play':
                const userId = localStorage.getItem('userId');
                const token = localStorage.getItem('authToken');

                fetch(`/api/game/lastPlayed?userId=${userId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
                    .then(response => response.json())
                    .then(data => {
                        if (data && data.lastPlayedEpisode) {
                            console.log('Navigating to episode:', data.lastPlayedEpisode);
                            navigate(`/episodes/${data.lastPlayedEpisode}`);
                        } else {
                            console.log('No last played episode found, starting from episode 1');
                            navigate('/episodes/1');
                        }
                    })
                    .catch(error => {
                        console.error('Error fetching last played episode:', error);
                        navigate('/episodes/1'); // Fallback to episode 1
                    });
                break;
            case 'settings':
                navigate('/settings');
                break;
            case 'instructions':
                navigate('/instructions');
                break;
            case 'logout':
                handleLogout();
                break;
            case 'admin-dashboard':
                if (role === 'admin') {
                    navigate('/admin/dashboard');
                } else {
                    alert("You do not have permission to access the admin dashboard.");
                }
                break;
            case 'user-dashboard':
                navigate('/user/dashboard');
                break;
            case 'profile':
                navigate('/profile');
                break;
            default:
                console.error('Invalid page name!');
        }
    };

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        <div className="home">
            {/* Username Dropdown */}
            <div className="user-header">
                <div className="user-info">
                    <div className="avatar-container">
                        {avatar ? (
                            <img 
                                src={avatar} 
                                alt="Profile" 
                                className="header-avatar"
                            />
                        ) : (
                            <div className="avatar-placeholder">
                                {username ? username[0].toUpperCase() : '?'}
                            </div>
                        )}
                    </div>
                    <span className="welcome-text">{`Welcome, ${username || "Guest"}`}</span>
                    <button
                        onClick={() => navigate('/profile')}
                        className="edit-profile-btn"
                    >
                        Edit Profile
                    </button>
                </div>
            </div>

            <div className="navbar">
                <button className="nav-btn" onClick={() => handleButtonClick('logout')}>Logout</button>
            </div>

            <h1 className="page-title">Echoes of Elmwood</h1>

            <div className="controls">
                <button className="control-btn" onClick={() => setFontSize((prev) => prev + 2)}>+</button>
                <button className="control-btn" onClick={() => setFontSize((prev) => (prev > 12 ? prev - 2 : prev))}>-</button>
                <button className="control-btn" onClick={restartAudio}>🔄</button>
                <button className="control-btn" onClick={stopAudio}>⛔</button>
            </div>

            <div className="home-container">
                <button className="home-btn" onClick={() => handleButtonClick('Play')}>Play</button>
                <button className="home-btn" onClick={() => handleButtonClick('Settings')}>Settings</button>
                <button className="home-btn" onClick={() => handleButtonClick('instructions')}>Instructions</button>
                <button className="home-btn" onClick={() => handleButtonClick('Profile')}>Edit Profile</button>
                {role === 'admin' && (
                    <button className="home-btn" onClick={() => handleButtonClick('admin-dashboard')}>
                        Admin Dashboard
                    </button>
                )}
                <button className="home-btn" onClick={() => handleButtonClick('user-dashboard')}>
                    User Dashboard
                </button>
            </div>

            {countdown !== null && (
                <div className="countdown">Logging out in: {countdown} seconds</div>
            )}
        </div>
    );
};

export default Home;

import React, { useEffect, useState, useRef } from 'react';
import Navbar from './Navbar';
import './Profile.css';
import { MdAddPhotoAlternate, MdDelete } from 'react-icons/md';
import { BsEye } from 'react-icons/bs';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Profile = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [newUsername, setNewUsername] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [avatar, setAvatar] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTextToSpeechEnabled, setTextToSpeechEnabled] = useState(true);
    const [isMuted, setIsMuted] = useState(false);
    const [fontSize, setFontSize] = useState('normal');

    const speak = (text) => {
        if (isTextToSpeechEnabled && !isMuted && "speechSynthesis" in window) {
            window.speechSynthesis.cancel(); 
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = "en-US";
            utterance.volume = isMuted ? 0 : 1; 
            window.speechSynthesis.speak(utterance);
        }
    };

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem('authToken');
            if (!token) return;

            try {
                const response = await fetch('/api/user/profile', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    console.log('Profile data:', data); // Debug log
                    setUsername(data.username);
                    setEmail(data.email);
                    setAvatar(data.avatar); 
                } else {
                    console.error('Failed to fetch profile');
                }
            } catch (error) {
                console.error('Error fetching profile:', error);
            }
        };

        fetchProfile();
        speak("Welcome to your profile page.here you can update your avatar, username and email.");
    }, []);

    useEffect(() => {
        const handleKeyPress = (event) => {
            // Checking if any input or textarea is already focused
            if (document.activeElement.tagName === 'INPUT' || 
                document.activeElement.tagName === 'TEXTAREA') {
                return;
            }

            // Guarding against invalid event 
            if (!event || !event.key) {
                return;
            }

            const key = event.key.toLowerCase();

            // Handleing keyboard shortcuts for accessibility controls
            switch (key) {
                case 'escape':
                    window.speechSynthesis.cancel();
                    const stopMessage = new SpeechSynthesisUtterance("Audio stopped.");
                    window.speechSynthesis.speak(stopMessage);
                    break;
                case 'm':
                    setIsMuted(prevMuted => {
                        const newMuted = !prevMuted;
                        if (newMuted) {
                            window.speechSynthesis.pause();
                        } else {
                            window.speechSynthesis.resume();
                        }
                        return newMuted;
                    });
                    break;
                case 't':
                    setFontSize(prev => prev === 'normal' ? 'large' : 'normal');
                    document.documentElement.style.fontSize = fontSize === 'normal' ? '120%' : '100%';
                    break;
                case 'r':
                    speak("Welcome to your profile page. Here you can update your avatar, username and email.");
                    break;
                default:
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [fontSize]);

    const handleUsernameChange = async (e) => {
        const token = localStorage.getItem('authToken');
        if (!token) return;

        try {
            const response = await fetch('/api/user/edit-username', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ newUsername }),
            });

            const data = await response.json();
            
            if (response.ok) {
                speak("Username updated successfully");
                setUsername(data.username);
                setNewUsername('');
                return Promise.resolve();
            } else {
                speak("Failed to update username");
                switch (data.code) {
                    case 'USERNAME_EXISTS':
                        return Promise.reject("This username is already taken");
                    case 'INVALID_USERNAME':
                        return Promise.reject("Username must be 3-20 characters long");
                    default:
                        return Promise.reject(data.message || "Failed to update username");
                }
            }
        } catch (error) {
            return Promise.reject('Network error. Please try again later.');
        }
    };

    const handleEmailChange = async (e) => {
        const token = localStorage.getItem('authToken');
        if (!token) return;

        try {
            const response = await fetch('/api/user/edit-email', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ newEmail }),
            });

            const data = await response.json();

            if (response.ok) {
                speak("Email updated successfully");
                setEmail(data.email);
                setNewEmail('');
                return Promise.resolve();
            } else {
                speak("Failed to update email");
                switch (data.code) {
                    case 'EMAIL_EXISTS':
                        return Promise.reject("This email is already registered");
                    case 'INVALID_EMAIL':
                        return Promise.reject("Please enter a valid email address");
                    default:
                        return Promise.reject(data.message || "Failed to update email");
                }
            }
        } catch (error) {
            return Promise.reject('Network error. Please try again later.');
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Check file type
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
            toast.error('Please upload only JPG or PNG files', {
                icon: "🖼️"
            });
            return;
        }

        const formData = new FormData();
        formData.append('avatar', file);

        const token = localStorage.getItem('authToken');
        if (!token) return;

        toast.promise(
        
            fetch('/api/user/update-avatar', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            }).then(async response => {
                if (!response.ok) {
                    speak("failed to update avatar");
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to update avatar');
                }
                speak("Avatar updated successfully");
                const data = await response.json();
                setAvatar(data.avatar);
                return data;
            }),
            {
                pending: 'Uploading avatar...',
                success: 'Avatar updated successfully 🎉',
                error: {
                    render({data}) {
                        return data.message || 'Failed to update avatar';
                    }
                }
            }
        );
    };

    const handleDeleteAvatar = async () => {
        const token = localStorage.getItem('authToken');
        if (!token) return;

        toast.promise(
            fetch('/api/user/delete-avatar', {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            }).then(async response => {
                if (!response.ok) {
                    speak("Failed to delete avatar");
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to delete avatar');
                }
                speak("Avatar deleted successfully");
                setAvatar(null);
                return response.json();
            }),
            {
                pending: 'Deleting avatar...',
                success: 'Avatar deleted successfully',
                error: {
                    render({data}) {
                        return data.message || 'Failed to delete avatar';
                    }
                }
            }
        );
    };

    const AvatarModal = ({ isOpen, onClose, avatarUrl }) => {
        if (!isOpen) return null;
        
        return (
          <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <button className="modal-close" onClick={onClose}>×</button>
              <img src={avatarUrl} alt="Profile" className="modal-image" />
            </div>
          </div>
        );
    };

    const validateUsername = (username) => {
        if (!username) {
            return "Username cannot be empty";
        }
        if (username.length < 3) {
            return "Username must be at least 3 characters long";
        }
        if (username.length > 20) {
            return "Username cannot exceed 20 characters";
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return "Username can only contain letters, numbers and underscores";
        }
        return null;
    };

    const validateEmail = (email) => {
        if (!email) {
            return "Email cannot be empty";
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return "Please enter a valid email address";
        }
        return null;
    };

    return (
        <div>
            <Navbar />
            <div className="progress-bar-space"></div>
            <div className="profile-container">
                <div className="profile-content">
                    <div className="avatar-section">
                        <div className="profile-avatar">
                            {/* Displayed user avatar */}
                            {avatar ? (
                                <img 
                                    src={avatar} 
                                    alt="Profile" 
                                    className="avatar-image"
                                    onError={() => {
                                        toast.error('Failed to load avatar image');
                                        setAvatar(null);
                                    }}
                                />
                            ) : (
                                <div className="avatar-placeholder">
                                    {username ? username[0].toUpperCase() : '?'}
                                </div>
                            )}
                        </div>
                        <div className="avatar-buttons">
                            <label htmlFor="avatar-input" className="avatar-button">
                                <MdAddPhotoAlternate className="button-icon" />
                                Change Avatar
                            </label>
                            
                            {avatar && (
                                // Displayed button to view avatar in a modal
                                <button 
                                    onClick={() => setIsModalOpen(true)}
                                    className="avatar-button"
                                    type="button"
                                >
                                    <BsEye className="button-icon" />
                                    View Avatar
                                </button>
                            )}

                            {avatar && (
                                // Displayed button to delete avatar
                                <button 
                                    onClick={handleDeleteAvatar} 
                                    className="avatar-button"
                                    type="button"
                                >
                                    <MdDelete className="button-icon" />
                                    Delete Avatar
                                </button>
                            )}
                            <input
                                id="avatar-input"
                                type="file"
                                accept="image/jpeg,image/png"
                                onChange={handleAvatarUpload}
                                className="avatar-input"
                            />
                        </div>
                    </div>
                    <div className="profile-details">
                        <h2>User Details</h2>
                        <div className="profile-info">
                            <p>
                                <strong>Username: </strong>
                                <span className="value">{username}</span>
                            </p>
                            <p>
                                <strong>Email: </strong>
                                <span className="value">{email}</span>
                            </p>
                        </div>
                    </div>
                    <div className="profile-settings">
                        <h2>Profile Settings</h2>
                        <form className="edit-form" onSubmit={(e) => {
                            e.preventDefault();
                            
                            if (!newUsername.trim()) {
                                toast.warning("Please enter a username", {
                                    icon: "⚠️"
                                });
                                return;
                            }

                            // Check if unchanged
                            if (newUsername === username) {
                                toast.error("This is already your current username");
                                return;
                            }

                            // Validate format
                            const validationError = validateUsername(newUsername);
                            if (validationError) {
                                toast.error(validationError);
                                return;
                            }
                            
                            toast.promise(
                                handleUsernameChange(e),
                                {
                                    pending: 'Updating username...',
                                    success: 'Username updated successfully!',
                                    error: {
                                        render({data}) {
                                            return data;
                                        }
                                    }
                                }
                            );
                        }}>
                            <div className="form-group">
                                <label htmlFor="newUsername">New Username</label>
                                <input
                                    type="text"
                                    id="newUsername"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                />
                            </div>
                            <button type="submit">Update Username</button>
                        </form>

                        <form className="edit-form" onSubmit={(e) => {
                            e.preventDefault();
                            
                            if (!newEmail.trim()) {
                                toast.warning("Please enter an email address", {
                                    icon: "⚠️"
                                });
                                return;
                            }

                            //Checking if unchanged
                            if (newEmail === email) {
                                toast.error("This is already your current email");
                                return;
                            }

                            // Validate format
                            const validationError = validateEmail(newEmail);
                            if (validationError) {
                                toast.error(validationError);
                                return;
                            }
                            
                            toast.promise(
                                handleEmailChange(e),
                                {
                                    pending: 'Updating email...',
                                    success: 'Email updated successfully!',
                                    error: {
                                        render({data}) {
                                            return data;
                                        }
                                    }
                                }
                            );
                        }}>
                            <div className="form-group">
                                <label htmlFor="newEmail">New Email</label>
                                <input
                                    type="email"
                                    id="newEmail"
                                    value={newEmail}
                                    onChange={(e) => setNewEmail(e.target.value)}
                                />
                            </div>
                            <button type="submit">Update Email</button>
                        </form>
                        
                    </div>
                </div>
                <AvatarModal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)} 
                    avatarUrl={avatar} 
                />
                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop
                    closeOnClick
                    rtl={false}
                    pauseOnFocusLoss
                    draggable={false}
                    pauseOnHover
                    theme="dark"
                    style={{ marginTop: '60px' }} 
                />
                <div className="quick-reference" role="region" aria-labelledby="shortcuts-heading">
                    <h3 id="shortcuts-heading">Page Shortcuts</h3>
                    <div className="reference-grid" role="list" aria-label="Keyboard shortcuts">
                        <div className="reference-item" role="listitem">
                            <span className="key-command" role="button" aria-label="Press Escape key to stop audio">ESC</span>
                            <span className="key-desc">Stop Audio</span>
                        </div>
                        <div className="reference-item" role="listitem">
                            <span className="key-command" role="button" aria-label="Press M key to toggle mute">M</span>
                            <span className="key-desc">{isMuted ? "Unmute" : "Mute"}</span>
                        </div>
                        <div className="reference-item" role="listitem">
                            <span className="key-command" role="button" aria-label="Press T key to toggle text size">T</span>
                            <span className="key-desc">Toggle Text Size</span>
                        </div>
                        <div className="reference-item" role="listitem">
                            <span
                                className="key-command"
                                onClick={() => speak("Welcome to your profile page. Here you can update your avatar, username and email.")}
                                role="button"
                                aria-label="Press R key to restart audio"
                                style={{cursor: 'pointer'}}
                            >
                                R
                            </span>
                            <span className="key-desc">Restart Audio</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
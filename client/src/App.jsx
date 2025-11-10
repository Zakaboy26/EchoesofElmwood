import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import './App.css';

import SplashScreen from './components/SplashScreen';
import SettingsScreen from "./components/SettingsScreen/SettingsScreen";
import Dashboard from "./components/AdminDashboard/Dashboard";
import UserDashboard from "./components/UserDashboard";
import InstructionsPage from "./components/InstructionsPage";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import Home from "./components/Home";
import Episode1 from "./components/Episodes/Episode1";
import Episode2 from "./components/Episodes/Episode2";
import Episode3 from "./components/Episodes/Episode3";
import Episode4 from "./components/Episodes/Episode4";
import Episode5 from "./components/Episodes/Episode5";
import Episode6 from "./components/Episodes/Episode6";
import Episode7 from "./components/Episodes/Episode7";
import Episode8 from "./components/Episodes/Episode8";
import Episode9 from "./components/Episodes/Episode9";
import Episode10 from "./components/Episodes/Episode10";
import ScoreboardPage from "./components/Scoreboard";
import PrivateRoute from './components/PrivateRoute';
import Profile from './components/Profile';

const Navbar = () => {
    const location = useLocation();

    if (location.pathname !== '/') {
        return null;
    }

    return (
        <nav>
            <ul>
                <li><Link to="/settings">Settings</Link></li>
                <li><Link to="/admin/dashboard">Admin Dashboard</Link></li>
                <li><Link to="/user/dashboard">User Dashboard</Link></li>
                <li><Link to="/instructions">Instructions</Link></li>
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/register">Register</Link></li>
                <li><Link to="/home">Home</Link></li>
                <li><Link to="/episodes/1">Episode 1</Link></li>
                <li><Link to="/episodes/2">Episode 2</Link></li>
                <li><Link to="/episodes/3">Episode 3</Link></li>
                <li><Link to="/episodes/4">Episode 4</Link></li>
                <li><Link to="/episodes/5">Episode 5</Link></li>
                <li><Link to="/episodes/6">Episode 6</Link></li>
                <li><Link to="/episodes/7">Episode 7</Link></li>
                <li><Link to="/episodes/8">Episode 8</Link></li>
                <li><Link to="/episodes/9">Episode 9</Link></li>
                <li><Link to="/episodes/10">Episode 10</Link></li>
            </ul>
        </nav>
    );
};

const App = () => {
    const [showSplash, setShowSplash] = useState(false);

    useEffect(() => {
        const splashShown = sessionStorage.getItem('splashShown');
        if (!splashShown) {
            setShowSplash(true); // Show splash screen
            sessionStorage.setItem('splashShown', 'true');
        }
    }, []);

    useEffect(() => {
        let timer;
        if (showSplash) {
            timer = setTimeout(() => setShowSplash(false), 3900);
        }
        return () => clearTimeout(timer);
    }, [showSplash]);

    if (showSplash) {
        return <SplashScreen />;
    }

    return (
        <Router>
            <div className="App">
                <Navbar />
                <Routes>
                    {/* Protected Routes */}
                    <Route
                        path="/admin/dashboard"
                        element={
                            <PrivateRoute roles={['admin']}>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/user/dashboard"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <UserDashboard />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/home"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Home />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/1"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode1 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/2"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode2 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/3"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode3 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/4"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode4 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/5"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode5 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/6"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode6 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/7"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode7 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/8"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode8 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/9"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode9 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/episodes/10"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <Episode10 />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <SettingsScreen />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/instructions"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <InstructionsPage />
                            </PrivateRoute>
                        }
                    />

                    {/* Public Routes */}
                    <Route path="/login" element={<LoginForm />} />
                    <Route path="/register" element={<RegisterForm />} />
                    <Route
                        path="/profile"
                        element={
                            <PrivateRoute>
                                <Profile />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/scoreboard"
                        element={
                            <PrivateRoute roles={['user', 'admin']}>
                                <ScoreboardPage />
                            </PrivateRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            </div>
        </Router>
    );
};

export default App;
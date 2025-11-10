import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children, roles }) => {
    const token = localStorage.getItem('authToken');

    if (!token) {
        return <Navigate to="/login" />; // Redirect to login if not logged in
    }

    try {
        const decodedToken = JSON.parse(atob(token.split('.')[1])); // Decode JWT
        const userRole = decodedToken.role;

        // Check if the user's role is allowed
        if (roles && !roles.includes(userRole)) {
            return <Navigate to="/home" />; // Redirect unauthorized users
        }

        return children; // Render the protected component
    } catch (error) {
        console.error('Invalid token:', error);
        return <Navigate to="/login" />; // Redirect if token is invalid
    }
};

export default PrivateRoute;

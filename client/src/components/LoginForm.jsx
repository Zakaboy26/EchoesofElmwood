import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./AuthForm.css"; // Import the updated CSS

const LoginForm = () => {
    const [username, setUsername] = useState(""); // Using username instead of email
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [rememberMe, setRememberMe] = useState(false); // State for the checkbox

    const navigate = useNavigate();

    useEffect(() => {
        // Speak the title of the page when it loads
        const utterance = new SpeechSynthesisUtterance("Login page, please enter your username and password.");
        window.speechSynthesis.speak(utterance);

        // Cleanup to cancel TTS when leaving the page
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrorMessage("");

        try {
            const response = await fetch("/api/user/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }), // Send username and password to the backend
            });

            const data = await response.json();

            if (response.status === 200) {
                // Decode the JWT token to get userId
                const tokenPayload = JSON.parse(atob(data.token.split('.')[1]));

                // Clear any existing data in localStorage
                localStorage.removeItem("authToken");
                localStorage.removeItem("username");
                localStorage.removeItem("role");
                localStorage.removeItem("userId");


                // Save new token, username, and role to localStorage
                localStorage.setItem("authToken", data.token);
                localStorage.setItem("username", data.username);
                localStorage.setItem("role", data.role);
                localStorage.setItem("userId", tokenPayload.userId);

                // Navigate based on role
                if (data.role === "admin") {
                    navigate("/admin/dashboard");
                } else {
                    navigate("/home");
                }
            } else {
                setErrorMessage(data.message || "Invalid username or password.");
            }
        } catch (error) {
            setErrorMessage("An error occurred. Please try again later.");
        }

        setIsSubmitting(false); // End submitting state
    };

    const repeatMessage = () => {
        // Repeat the message aloud
        const utterance = new SpeechSynthesisUtterance("Login page, please enter your username and password.");
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="auth-container">
            <h1>Login</h1>
            <form onSubmit={handleSubmit}>
                {/* Username Input with Tooltip */}
                <div className="tooltip">
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)} // Use username instead of email
                        placeholder="Username"
                        required
                    />
                    <span className="tooltip-text">Please enter your username.</span>
                </div>

                {/* Password Input with Tooltip */}
                <div className="tooltip">
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        required
                    />
                    <span className="tooltip-text">
                        Password must be at least 8 characters long.
                    </span>
                </div>

                {/* Remember Me Checkbox */}
                <div className="remember-me-container">
                    <input
                        type="checkbox"
                        id="rememberMe"
                        checked={rememberMe}
                        onChange={() => setRememberMe(!rememberMe)}
                    />
                    <label htmlFor="rememberMe">Remember Me</label>
                </div>

                {/* Submit Button */}
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Logging in..." : "Login"}
                </button>

                {errorMessage && <div className="error-message">{errorMessage}</div>}
            </form>

            {/* Link to Register page */}
            <div className="auth-footer">
                Don't have an account? <a href="/register">Register here</a>
            </div>

            {/* Button to Repeat Message */}
            <button onClick={repeatMessage} className="repeat-message-btn">
                Repeat Instructions
            </button>
        </div>
    );
};

export default LoginForm;

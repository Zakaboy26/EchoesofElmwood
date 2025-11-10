import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AuthForm.css"; // Import the updated CSS

const RegisterForm = () => {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState(""); // Confirm password field
    const [role, setRole] = useState("user"); // Default role is "user"
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Password confirmation check
        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match");
            const errorUtterance = new SpeechSynthesisUtterance("Passwords do not match. Please try again.");
            window.speechSynthesis.speak(errorUtterance);
            return;
        }

        setIsSubmitting(true);
        setErrorMessage("");

        try {
            console.log("Selected Role:", role); // Debug log for role
            const response = await fetch("/api/user/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, email, password, role }),
            });

            const data = await response.json();

            if (response.status === 201) {
                const successUtterance = new SpeechSynthesisUtterance("Registration successful, you can now log in.");
                window.speechSynthesis.speak(successUtterance);
                navigate("/login");
            } else {
                setErrorMessage(data.message || "Registration failed. Please try again.");
                const errorUtterance = new SpeechSynthesisUtterance("Registration failed. Please try again.");
                window.speechSynthesis.speak(errorUtterance);
            }
        } catch (error) {
            setErrorMessage("An error occurred. Please try again later.");
            const errorUtterance = new SpeechSynthesisUtterance("An error occurred. Please try again later.");
            window.speechSynthesis.speak(errorUtterance);
        }

        setIsSubmitting(false);
    };

    const repeatMessage = () => {
        const utterance = new SpeechSynthesisUtterance("Registration page, please fill out the form to create an account.");
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="auth-container">
            <h1>Register</h1>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    required
                />
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    required
                />
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                />
                <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm Password"
                    required
                />
                <div className="role-selection">
                    <label>
                        <input
                            type="radio"
                            value="user"
                            checked={role === "user"}
                            onChange={() => setRole("user")}
                        />
                        User
                    </label>
                    <label>
                        <input
                            type="radio"
                            value="admin"
                            checked={role === "admin"}
                            onChange={() => setRole("admin")}
                        />
                        Admin
                    </label>
                </div>
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Registering..." : "Register"}
                </button>
                {errorMessage && <div className="error-message">{errorMessage}</div>}
            </form>
            <div className="auth-footer">
                Already have an account? <a href="/login">Login here</a>
            </div>
            <button onClick={repeatMessage} className="repeat-message-btn">
                Repeat Instructions
            </button>
        </div>
    );
};

export default RegisterForm;

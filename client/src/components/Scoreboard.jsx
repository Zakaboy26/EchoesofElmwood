import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar'; // Adjusted path to Navbar
import './Scoreboard.css';

const ScoreboardPage = () => {
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchScores = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/scoreboard');
                if (!response.ok) {
                    throw new Error(`Failed to fetch scoreboard data: ${response.statusText}`);
                }
                const data = await response.json();
                setScores(data);
            } catch (error) {
                console.error('Error fetching scoreboard data:', error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchScores();
    }, []);

    if (loading) {
        return (
            <div>
                <Navbar />
                <div className="scoreboard">Loading...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <Navbar />
                <div className="scoreboard" style={{ color: 'red' }}>Error: {error}</div>
            </div>
        );
    }

    return (
        <div>
            <Navbar />
            <div className="scoreboard">
                <h1>Scoreboard</h1>
                <table className="scoreboard-table">
                    <thead>
                    <tr>
                        <th>Player</th>
                        <th>Score</th>
                    </tr>
                    </thead>
                    <tbody>
                    {scores.map((score, index) => (
                        <tr key={index}>
                            <td>{score.player}</td>
                            <td>{score.score}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                <div className="scoreboard-footer">Keep up the great work, players!</div>
            </div>
        </div>
    );
};

export default ScoreboardPage;
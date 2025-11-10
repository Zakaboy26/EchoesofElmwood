import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import "./UserDashboard.css";
import { Bar, Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend
);

const UserDashboard = () => {
    const [analyticsData, setAnalyticsData] = useState({
        episodeTimes: [
            { episode: "Episode 1", timeSpent: 10 },
            { episode: "Episode 2", timeSpent: 30 },
            { episode: "Episode 3", timeSpent: 50 },
            { episode: "Episode 4", timeSpent: 25 },
            { episode: "Episode 5", timeSpent: 60 },
        ],
        episodePopularity: [
            { episode: "Episode 1", completionRate: 100 },
            { episode: "Episode 2", completionRate: 90 },
            { episode: "Episode 3", completionRate: 85 },
            { episode: "Episode 4", completionRate: 70 },
            { episode: "Episode 5", completionRate: 60 },
        ],
        interactionTrends: [
            { day: "Monday", interactions: 50 },
            { day: "Tuesday", interactions: 80 },
            { day: "Wednesday", interactions: 60 },
            { day: "Thursday", interactions: 90 },
            { day: "Friday", interactions: 100 },
            { day: "Saturday", interactions: 120 },
            { day: "Sunday", interactions: 110 },
        ],
        audioEngagement: [
            { audio: "Intro Music", count: 120 },
            { audio: "Battle Theme", count: 95 },
            { audio: "Victory Theme", count: 78 },
            { audio: "Loss Theme", count: 50 },
            { audio: "Ending Theme", count: 65 },
        ],
    });

    const episodeTimeData = {
        labels: analyticsData.episodeTimes.map((ep) => ep.episode),
        datasets: [
            {
                label: "Time Spent (Minutes)",
                data: analyticsData.episodeTimes.map((ep) => ep.timeSpent),
                backgroundColor: "rgba(75, 192, 192, 0.6)",
                borderColor: "rgba(75, 192, 192, 1)",
                borderWidth: 1,
            },
        ],
    };

    const episodePopularityData = {
        labels: analyticsData.episodePopularity.map((ep) => ep.episode),
        datasets: [
            {
                label: "Completion Rate (%)",
                data: analyticsData.episodePopularity.map((ep) => ep.completionRate),
                backgroundColor: "rgba(255, 99, 132, 0.6)",
                borderColor: "rgba(255, 99, 132, 1)",
                borderWidth: 1,
            },
        ],
    };

    const interactionTrendData = {
        labels: analyticsData.interactionTrends.map((trend) => trend.day),
        datasets: [
            {
                label: "User Interactions",
                data: analyticsData.interactionTrends.map((trend) => trend.interactions),
                fill: false,
                borderColor: "rgba(54, 162, 235, 1)",
                tension: 0.4,
            },
        ],
    };

    const audioEngagementData = {
        labels: analyticsData.audioEngagement.map((audio) => audio.audio),
        datasets: [
            {
                label: "Times Played",
                data: analyticsData.audioEngagement.map((audio) => audio.count),
                backgroundColor: "rgba(153, 102, 255, 0.6)",
                borderColor: "rgba(153, 102, 255, 1)",
                borderWidth: 1,
            },
        ],
    };

    useEffect(() => {
        if ("speechSynthesis" in window) {
            const synth = window.speechSynthesis;
            const welcomeMessage = `
                Welcome to the User Dashboard! 
                Here, you can view your game statistics, including time spent on episodes, 
                episode popularity, user interaction trends, and audio engagement.`;
            const utterance = new SpeechSynthesisUtterance(welcomeMessage);
            utterance.lang = "en-US";
            synth.cancel(); // Stop any ongoing TTS before starting a new one
            synth.speak(utterance);

            // Cleanup: Cancel TTS when navigating away
            return () => {
                synth.cancel();
            };
        }
    }, []);

    return (
        <div>
            <Navbar />
            <div className="dashboard-container">
                <h1 className="dashboard-title">Welcome to the User Dashboard</h1>
                <div className="dashboard-grid">
                    <div className="dashboard-card">
                        <h2>Time Spent on Each Episode</h2>
                        <Bar
                            data={episodeTimeData}
                            options={{
                                responsive: true,
                                plugins: {
                                    legend: {
                                        position: "top",
                                    },
                                },
                            }}
                        />
                    </div>

                    <div className="dashboard-card">
                        <h2>Episode Popularity</h2>
                        <Bar
                            data={episodePopularityData}
                            options={{
                                responsive: true,
                                plugins: {
                                    legend: {
                                        position: "top",
                                    },
                                },
                            }}
                        />
                    </div>

                    <div className="dashboard-card">
                        <h2>User Interaction Trends</h2>
                        <Line
                            data={interactionTrendData}
                            options={{
                                responsive: true,
                                plugins: {
                                    legend: {
                                        position: "top",
                                    },
                                },
                            }}
                        />
                    </div>

                    <div className="dashboard-card">
                        <h2>Audio Engagement</h2>
                        <Bar
                            data={audioEngagementData}
                            options={{
                                responsive: true,
                                plugins: {
                                    legend: {
                                        position: "top",
                                    },
                                },
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;

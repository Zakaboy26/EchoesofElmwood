import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Paper, IconButton, Tooltip } from '@mui/material';
import { VolumeUp, VolumeOff } from '@mui/icons-material';
import { ThemeProvider, createTheme, StyledEngineProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Heatmap from './visualisations/Heatmap';
import CommandChart from './visualisations/CommandChart';
import PlayTimeMetrics from './visualisations/PlayTimeMetrics';
import AudioPlayChart from './visualisations/AudioPlayChart';
import { socket } from '../../services/socket';
import { styles } from './DashboardStyles';
import suspenseMusic from "../../assets/sounds/suspense-pulse-tense-music-266060.mp3";
import Navbar from '../Navbar';

const dashboardTheme = createTheme({
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    margin: 0,
                    padding: 0,
                    height: '100vh',
                    width: '100vw',
                    overflow: 'hidden'
                }
            }
        }
    }
});

const Dashboard = () => {
    const [metrics, setMetrics] = useState({
        locationData: [],
        commandData: [],
        audioData: [],
        totalPlayTime: 0,
        activeUsers: 0,
        commandsIssued: 0,
        audioPlays: 0
    });
    const [isMuted, setIsMuted] = useState(false);
    const audioRef = useRef(null);
    const socketInitialized = useRef(false);
    const links = [
        { label: 'Home', path: '/home', position: 'left' },
        { label: 'Logout', path: '/logout', position: 'left' },
    ];

    useEffect(() => {
        if (socketInitialized.current) return;

        socket.connect();
        socketInitialized.current = true;

        const handleMetricsUpdate = (data) => {
            if (data && Object.keys(data).length > 0) {
                setMetrics(data);
            }
        };

        socket.on('metrics-update', handleMetricsUpdate);
        socket.emit('request-metrics-update');

        return () => {
            socket.off('metrics-update', handleMetricsUpdate);
            socket.disconnect();
            socketInitialized.current = false;
        };
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.volume = isMuted ? 0 : 0.3;
            audio.play().catch(err => console.log('Audio autoplay failed:', err));

        }
        return () => {
            if (audio) {
                audio.pause();
                audio.currentTime = 0;
            }
        };
    }, [isMuted]);

    const handleMuteToggle = () => {
        setIsMuted(!isMuted);
    };

    return (
        <StyledEngineProvider injectFirst>
            <Navbar links={links} theme="home-theme" />
            <ThemeProvider theme={dashboardTheme}>
                <CssBaseline />
                <Box
                    sx={{
                        ...styles.container,
                        isolation: 'isolate',
                        height: '100vh',
                        margin: 0,
                        padding: '2rem',
                        boxSizing: 'border-box',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                    data-testid="dashboard-container"
                >
                    <audio ref={audioRef} src={suspenseMusic} loop data-testid="audio" />

                    <Box sx={styles.headerContainer} data-testid="header-container">
                        <Typography variant="h2" sx={styles.title} data-testid="dashboard-title">
                            Echoes of Elmwood Analytics
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            ...styles.content,
                            flex: 1,
                            overflow: 'auto',
                            padding: '1rem',
                            gap: '2rem',
                        }}
                        data-testid="dashboard-content"
                    >
                        <Paper sx={styles.card} data-testid="location-activity-card">
                            <Typography variant="h5" sx={styles.cardTitle} data-testid="location-activity-title">
                                Location Activity
                            </Typography>
                            <Box sx={styles.chartContainer} data-testid="location-chart-container">
                                <Heatmap data={metrics.locationData || []} />
                            </Box>
                        </Paper>

                        <Paper sx={styles.card} data-testid="command-usage-card">
                            <Typography variant="h5" sx={styles.cardTitle} data-testid="command-usage-title">
                                Command Usage
                            </Typography>
                            <Box sx={styles.chartContainer} data-testid="command-chart-container">
                                <CommandChart data={metrics.commandData || []} />
                            </Box>
                        </Paper>

                        <Paper sx={styles.card} data-testid="playtime-analytics-card">
                            <Typography variant="h5" sx={styles.cardTitle} data-testid="playtime-analytics-title">
                                Play Time Analytics
                            </Typography>
                            <Box sx={styles.chartContainer} data-testid="playtime-chart-container">
                                <PlayTimeMetrics totalPlayTime={metrics.totalPlayTime} />
                            </Box>
                        </Paper>

                        <Paper sx={styles.card} data-testid="audio-engagement-card">
                            <Typography variant="h5" sx={styles.cardTitle} data-testid="audio-engagement-title">
                                Audio Engagement
                            </Typography>
                            <Box sx={styles.chartContainer} data-testid="audio-chart-container">
                                <AudioPlayChart data={metrics.audioData || []} />
                            </Box>
                        </Paper>

                        <Paper
                            sx={{ ...styles.card, gridColumn: '1 / -1' }}
                            data-testid="key-metrics-card"
                        >
                            <Typography variant="h5" sx={styles.cardTitle} data-testid="key-metrics-title">
                                Key Metrics
                            </Typography>
                            <Box sx={styles.metricsGrid} data-testid="metrics-grid">
                                <Box sx={styles.metricCard} data-testid="active-users-metric">
                                    <Typography sx={styles.metricValue} data-testid="active-users-value">
                                        {metrics.activeUsers}
                                    </Typography>
                                    <Typography sx={styles.metricLabel} data-testid="active-users-label">
                                        Active Users
                                    </Typography>
                                </Box>
                                <Box sx={styles.metricCard} data-testid="playtime-metric">
                                    <Typography sx={styles.metricValue} data-testid="playtime-value">
                                        {metrics.totalPlayTime ? Math.round(metrics.totalPlayTime / 3600) : 0}h
                                    </Typography>
                                    <Typography sx={styles.metricLabel} data-testid="playtime-label">
                                        Total Play Time
                                    </Typography>
                                </Box>
                                <Box sx={styles.metricCard} data-testid="commands-metric">
                                    <Typography sx={styles.metricValue} data-testid="commands-value">
                                        {metrics.commandsIssued}
                                    </Typography>
                                    <Typography sx={styles.metricLabel} data-testid="commands-label">
                                        Commands Issued
                                    </Typography>
                                </Box>
                                <Box sx={styles.metricCard} data-testid="audio-plays-metric">
                                    <Typography sx={styles.metricValue} data-testid="audio-plays-value">
                                        {metrics.audioPlays}
                                    </Typography>
                                    <Typography sx={styles.metricLabel} data-testid="audio-plays-label">
                                        Audio Plays
                                    </Typography>
                                </Box>
                            </Box>
                        </Paper>
                    </Box>

                    <Box sx={styles.muteButtonContainer} data-testid="mute-button-container">
                        <Tooltip title={isMuted ? "Unmute Music" : "Mute Music"}>
                            <IconButton
                                onClick={handleMuteToggle}
                                sx={styles.muteButton}
                                data-testid="mute-button"
                            >
                                {isMuted ?
                                    <VolumeOff data-testid="VolumeOffIcon" /> :
                                    <VolumeUp data-testid="VolumeUpIcon" />
                                }
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>
            </ThemeProvider>
        </StyledEngineProvider>
    );
};

export default Dashboard;
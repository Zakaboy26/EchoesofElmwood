import React, { useState, useEffect, useRef } from "react";
import Navbar from '../Navbar';
import { useNavigate } from 'react-router-dom';
import styles from './SettingsScreenStyles';
import { VolumeOff as VolumeOffIcon, VolumeUp as VolumeUpIcon, PlayArrow as PlayArrowIcon} from '@mui/icons-material';
import { IconButton } from '@mui/material';
import axios from 'axios';

import {
    Switch,
    Box,
    Card,
    Typography,
    Slider,
    Button,
    Divider
} from "@mui/material";
import suspenseMusic from "../../assets/sounds/suspense-pulse-tense-music-266060.mp3";


const SettingsScreen = () => {
    const navigate = useNavigate();
    // State management
    const [mainVolume, setMainVolume] = useState(50);
    const [narrationVolume, setNarrationVolume] = useState(50);
    const [narrationSpeed, setNarrationSpeed] = useState(1);
    const [isTextToSpeechEnabled, setTextToSpeechEnabled] = useState(true);
    const [isMicMuted, setMicMuted] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [recognition, setRecognition] = useState(null);
    const [awaitingResetConfirmation, setAwaitingResetConfirmation] = useState(false);
    const audioRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const links = [
        { label: "Home", path: "/home", position: "left" },
        { label: "Instructions", path: "/instructions", position: "left" },

    ];

    const speak = (text) => {
        if (isTextToSpeechEnabled && "speechSynthesis" in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = "en-US";
            utterance.rate = narrationSpeed;
            utterance.volume = narrationVolume / 100;
            window.speechSynthesis.speak(utterance);
        }
    };
    // Initialize speech recognition
    useEffect(() => {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new window.webkitSpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = false;

            recognition.onresult = (event) => {
                const command = event.results[event.results.length - 1][0].transcript.toLowerCase();

                // Volume controls
                if (command.includes('increase volume')) {
                    const newVolume = Math.min(mainVolume + 20, 100);
                    setMainVolume(newVolume);
                    saveSettings();
                    speak("Main volume increased by 20%");
                } else if (command.includes('decrease volume')) {
                    const newVolume = Math.max(mainVolume - 20, 0);
                    setMainVolume(newVolume);
                    saveSettings();
                    speak("Main volume decreased by 20%");
                } else if (command.includes('increase narration volume')) {
                    const newVolume = Math.min(narrationVolume + 20, 100);
                    setNarrationVolume(newVolume);
                    saveSettings();
                    speak("Narration volume increased by 20%");
                } else if (command.includes('decrease narration volume')) {
                    const newVolume = Math.max(narrationVolume - 20, 0);
                    setNarrationVolume(newVolume);
                    saveSettings();
                    speak("Narration volume decreased by 20%");
                } else if (command.includes('speed up')) {
                    const newSpeed = Math.min(narrationSpeed + 0.4, 2);
                    setNarrationSpeed(newSpeed);
                    saveSettings();
                    speak("Narration speed increased by 20%");
                } else if (command.includes('slow down')) {
                    const newSpeed = Math.max(narrationSpeed - 0.4, 0.5);
                    setNarrationSpeed(newSpeed);
                    saveSettings();
                    speak("Narration speed decreased by 20%");
                }
                // Control commands
                else if (command.includes('mute')) {
                    if (command.includes('mic')) {
                        setMicMuted(true);
                        saveSettings();
                        speak("Microphone muted");
                    } else {
                        setIsMuted(true);
                        saveSettings();
                        speak("Audio muted");
                    }
                } else if (command.includes('audio on')) {
                    setIsMuted(false);
                    saveSettings();
                    speak("Audio unmuted");
                } else if (command.includes('test narration')) {
                    speak("Welcome to Echoes of Elmwood.");
                } else if (command.includes('full screen')) {
                    toggleFullscreen();
                } else if (command.includes('restore settings')) {
                    resetSettings();
                } else if (command.includes('reset game')) {
                    setAwaitingResetConfirmation(true);
                    speak("Are you sure you want to reset?");
                } else if (awaitingResetConfirmation && command.includes('yes')) {
                    resetGame();
                    setAwaitingResetConfirmation(false);
                }
            };

            setRecognition(recognition);
        }
    }, [mainVolume, narrationVolume, narrationSpeed, awaitingResetConfirmation]);

    // Add keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.target.tagName === 'INPUT') return;

            switch(event.key.toLowerCase()) {
                case 'm':
                    toggleMute();
                    break;
                case 'v':
                    setMicMuted(prev => !prev);
                    saveSettings();
                    speak(isMicMuted ? "Microphone unmuted" : "Microphone muted");
                    break;
                case 'f':
                    toggleFullscreen();
                    break;
                default:
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [isMuted, isMicMuted]);

    useEffect(() => {
        speak(
            "Welcome to the settings screen. Here, you can adjust the main volume, narration volume, and narration speed. Use toggles to enable text-to-speech, mute the microphone, or enter fullscreen mode. Reset your settings or game progress below."
        );

        const audio = audioRef.current;
        if (audio) {
            audio.volume = mainVolume / 100;
            audio.play();
        }

        return () => {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            audio.volume = isMuted ? 0 : mainVolume / 100;
        }
    }, [mainVolume, isMuted]);

    useEffect(() => {
        if (recognition) {
            if (isMicMuted) {
                recognition.stop();
            } else {
                try {
                    recognition.start();
                } catch (e) {
                }
            }
        }
    }, [isMicMuted, recognition]);

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const userId = localStorage.getItem('userId');
                if (!userId) return;

                const response = await axios.get('/api/game/settings', {
                    params: { userId }
                });

                if (response.data.success && response.data.settings) {
                    const settings = response.data.settings;
                    setMainVolume(settings.mainVolume || 50);
                    setNarrationVolume(settings.narrationVolume || 50);
                    setNarrationSpeed(settings.speechSpeed || 1);
                    setTextToSpeechEnabled(settings.isTextToSpeechEnabled !== false);
                    setMicMuted(settings.isMicMuted || false);
                    setIsMuted(settings.isMuted || false);
                }
            } catch (error) {
                console.error('Error loading settings:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadSettings();
    }, []);

    const toggleVoiceRecognition = () => {
        if (!recognition) {
            speak("Voice recognition not supported in this browser");
            return;
        }

        if (isMicMuted) {
            recognition.stop();
            speak("Voice commands disabled");
        } else {
            if (recognition && recognition.continuous) {
                try {
                    recognition.start();
                    speak("Voice commands enabled");
                } catch (e) {
                    if (e.name === 'InvalidStateError') {
                        console.log('Recognition already started');
                    } else {
                        console.error('Error starting recognition:', e);
                    }
                }
            }
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            speak("Fullscreen enabled.");
        } else {
            document.exitFullscreen();
            speak("Fullscreen disabled.");
        }
    };

    const toggleMute = async () => {
        const newMuteState = !isMuted;
        setIsMuted(newMuteState);

        if (audioRef.current) {
            audioRef.current.muted = newMuteState;
        }

        localStorage.setItem('isMuted', newMuteState);
        await saveSettings();

        speak(newMuteState ? "Audio muted" : "Audio unmuted");
    };

    const resetSettings = () => {
        setMainVolume(50);
        setNarrationVolume(50);
        setNarrationSpeed(1);
        setTextToSpeechEnabled(true);
        setMicMuted(false);
        setIsMuted(false);
        saveSettings();
        speak("Settings restored to default.");
    };

    const resetGame = () => {
        if (window.confirm("Are you sure you want to reset the game? All progress will be lost.")) {
            speak("Game reset.");
            setAwaitingResetConfirmation(false);
        }
    };

    const handleMicMute = (e) => {
        setMicMuted(e.target.checked);
        toggleVoiceRecognition();
    };

    //Acts as the play/resume button so the user can continue their game straight away
    const handlePlayClick = async () => {
        try {
            const userId = localStorage.getItem("userId");
            if (!userId) {
                navigate("/episodes/1"); // Default to episode 1 if no user saved data
                return;
            }
            const response = await axios.get("/api/game/progress", {
                params: { userId }
            });

            if (response.data && response.data.episodeNumber) {
                navigate(`/episodes/${response.data.episodeNumber}`);
            } else {
                navigate("/episodes/1");
            }
        } catch (error) {
            console.error("Error navigating to saved episode:", error);
            navigate("/episodes/1");
        }
    };

    // Voice commands list component
    const VoiceCommandsList = () => (
        <Card sx={styles.section}>
            <Typography variant="h5" sx={styles.sectionTitle}>
                Voice Commands
            </Typography>
            <Box sx={styles.commandsContainer}>
                <Typography variant="h6" sx={styles.commandCategory}>
                    Audio Controls
                </Typography>
                <Typography>"Increase/decrease volume"</Typography>
                <Typography>"Increase/decrease narration volume"</Typography>
                <Typography>"Speed up"</Typography>
                <Typography>"Slow down"</Typography>
                <Typography>"Test narration"</Typography>

                <Typography variant="h6" sx={styles.commandCategory}>
                    System Controls
                </Typography>
                <Typography>"Mute" - Toggles all audio off</Typography>
                <Typography>"Audio on" - Toggles all audio on</Typography>
                <Typography>"Mute mic" - Toggles microphone off</Typography>
                <Typography>"Full screen" - Toggle fullscreen</Typography>

                <Typography variant="h6" sx={styles.commandCategory}>
                    Reset Commands
                </Typography>
                <Typography>"Restore settings" - Restores settings to defaults</Typography>
                <Typography>"Reset game" - Resets the game progress</Typography>
            </Box>
        </Card>
    );

    const saveSettings = async () => {
        try {
            const userId = localStorage.getItem('userId');
            if (!userId) {
                console.log('No userId found, settings not saved');
                return;
            }

            const settings = {
                volume: narrationVolume / 100,
                speechSpeed: narrationSpeed,
                subtitles: true,
                mainVolume: mainVolume,
                isTextToSpeechEnabled,
                isMicMuted,
                isMuted
            };

            console.log('Attempting to save settings:', settings);

            const response = await axios.post('/api/game/settings/save', {
                userId,
                settings
            });

            console.log('Settings saved:', response.data);

            Object.entries(settings).forEach(([key, value]) => {
                localStorage.setItem(key, value.toString());
            });

        } catch (error) {
            console.error('Error saving settings:', error);
            speak("Error saving settings");
        }
    };

    return (
        <Box sx={styles.container}>
            <Navbar links={links} theme="home-theme" />
            <audio ref={audioRef} src={suspenseMusic} loop autoPlay />
            <Typography variant="h2" sx={styles.title}>
                Settings
            </Typography>

            <Box sx={styles.content}>
                <Box sx={styles.leftColumn}>
                    <VoiceCommandsList />
                </Box>

                <Box sx={styles.rightColumn}>
                    {/* Toggle Section */}
                    <Card sx={styles.section}>
                        <Typography variant="h5" sx={styles.sectionTitle}>
                            Toggles
                        </Typography>
                        <Box sx={styles.togglesContainer}>
                            <Box sx={styles.toggleItem}>
                                <Typography>Enable Text-to-Speech</Typography>
                                <Switch
                                    checked={isTextToSpeechEnabled}
                                    onChange={(e) => {
                                        setTextToSpeechEnabled(e.target.checked);
                                        saveSettings();
                                    }}
                                    inputProps={{
                                        'aria-label': 'Enable text-to-speech'
                                    }}
                                />
                            </Box>
                            <Box sx={styles.toggleItem}>
                                <Typography>Mute Microphone</Typography>
                                <Switch
                                    checked={isMicMuted}
                                    onChange={(e) => {
                                        setMicMuted(e.target.checked);
                                        toggleVoiceRecognition();
                                        saveSettings();
                                    }}
                                    inputProps={{
                                        'aria-label': 'Mute microphone'
                                    }}
                                />
                            </Box>
                            <Box sx={styles.toggleItem}>
                                <Typography>Fullscreen</Typography>
                                <Switch
                                    onChange={toggleFullscreen}
                                    inputProps={{
                                        'aria-label': 'Toggle fullscreen'
                                    }}
                                />
                            </Box>
                        </Box>
                    </Card>

                    {/* Audio Controls Section */}
                    <Card sx={styles.section}>
                        <Typography variant="h5" sx={styles.sectionTitle}>
                            Audio Controls
                        </Typography>
                        <Box sx={styles.slidersContainer}>
                            <Box sx={styles.sliderItem}>
                                <Typography>Main Volume</Typography>
                                <Slider
                                    value={mainVolume}
                                    onChange={(_, value) => {
                                        setMainVolume(value);
                                        saveSettings();
                                    }}
                                    min={0}
                                    max={100}
                                    size="large"
                                    aria-label="Main volume"
                                />
                            </Box>
                            <Box sx={styles.sliderItem}>
                                <Typography>Narration Volume</Typography>
                                <Slider
                                    value={narrationVolume}
                                    onChange={(_, value) => {
                                        setNarrationVolume(value);
                                        saveSettings();
                                    }}
                                    min={0}
                                    max={100}
                                    size="large"
                                    aria-label="Narration volume"
                                />
                            </Box>
                            <Box sx={styles.sliderItem}>
                                <Typography>Narration Speed</Typography>
                                <Slider
                                    value={narrationSpeed}
                                    onChange={(_, value) => {
                                        setNarrationSpeed(value);
                                        saveSettings();
                                    }}
                                    min={0.5}
                                    max={2}
                                    step={0.1}
                                    size="large"
                                    aria-label="Narration speed"
                                />
                            </Box>
                            <Button
                                variant="contained"
                                sx={styles.testButton}
                                onClick={() => speak("Welcome to Echoes of Elmwood")}
                                size="large"
                            >
                                Test Narration
                            </Button>
                        </Box>
                    </Card>

                    {/* Reset Section */}
                    <Card sx={styles.section}>
                        <Typography variant="h5" sx={styles.sectionTitle}>
                            Reset Options
                        </Typography>
                        <Box sx={styles.resetContainer}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={resetSettings}
                                sx={styles.resetButton}
                                size="large"
                            >
                                Restore Settings
                            </Button>
                            <Button
                                variant="contained"
                                color="error"
                                onClick={resetGame}
                                sx={styles.resetButton}
                                size="large"
                            >
                                Reset Game
                            </Button>
                        </Box>
                    </Card>

                    {/* Shortcuts Section */}
                    <Card sx={styles.section}>
                        <Typography variant="h5" sx={styles.sectionTitle}>
                            Shortcuts & Status
                        </Typography>
                        <Box sx={styles.shortcutsContainer}>
                            <Typography sx={styles.shortcuts}>
                                <strong>Shortcuts:</strong> <strong>M</strong> = Mute | <strong>V</strong> = Mic Mute | <strong>F</strong> = Fullscreen
                            </Typography>
                            <Divider sx={styles.divider} />
                            <Typography>
                                Mic: {isMicMuted ? "Muted" : "Active"}
                            </Typography>
                        </Box>
                    </Card>
                </Box>
            </Box>
            <Box sx={styles.controlButtons}>
                <IconButton
                    onClick={toggleMute}
                    sx={styles.muteButton}
                >
                    {isMuted ? <VolumeOffIcon /> : <VolumeUpIcon />}
                </IconButton>
                <IconButton
                    onClick={handlePlayClick}
                    sx={styles.playButton}
                >
                    <PlayArrowIcon />
                </IconButton>
            </Box>
        </Box>
    );
};

export default SettingsScreen;
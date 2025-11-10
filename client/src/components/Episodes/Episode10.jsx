import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Card, IconButton, Divider } from '@mui/material';
import { Settings as SettingsIcon, VolumeOff as VolumeOffIcon, VolumeUp as VolumeUpIcon } from '@mui/icons-material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import axios from 'axios';
import { episodeStyles } from './EpisodeStyles';
import finalConfrontSound from '../../assets/sounds/ep10_confront.mp3';
import joinSound from '../../assets/sounds/ep10_join.mp3';
import exposeSound from '../../assets/sounds/ep10_expose.mp3';
import Navbar from '../Navbar';

const Episode10 = () => {
    // Navigation hook for routing
    const navigate = useNavigate();
    // Refs and State Management
    const sceneAudioRef = useRef(null);
    const [sceneStartTime, setSceneStartTime] = useState(new Date());
    const [currentScene, setCurrentScene] = useState('initial');
    const [previousScene, setPreviousScene] = useState(null);
    // Audio and Voice Control States
    const [isMuted, setIsMuted] = useState(localStorage.getItem('isMuted') === 'true');
    const [isMicMuted, setIsMicMuted] = useState(localStorage.getItem('isMicMuted') === 'true');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [recognition, setRecognition] = useState(null);
    const [narrationSpeed, setNarrationSpeed] = useState(1);
    const [narrationVolume, setNarrationVolume] = useState(100);
    const [backgroundVolume, setBackgroundVolume] = useState(50);
    // Game Session Tracking
    const [isTextToSpeechEnabled, setIsTextToSpeechEnabled] = useState(true);
    const [lastAudioPlayed, setLastAudioPlayed] = useState(null);
    const [sessionStartTime] = useState(new Date());
    const [choiceCount, setChoiceCount] = useState(0);

    // Navigation links configuration
    const links = [
        { label: "Home", path: "/home", position: "left" },
        { label: "Instructions", path: "/instructions", position: "left" },
        { label: "Settings", path: "/settings", position: "left" },
        { label: "Logout", path: "/logout", position: "left" }
    ];

    // Audio file mapping for different scenes
    const sceneAudios = {
        initial: finalConfrontSound,
        joinOrder: joinSound,
        exposeOrder: exposeSound
    };

    // Game scenes configuration with narration, dialog, and choices
    const scenes = {
        initial: {
            narration: "The final confrontation has arrived. The Order's true purpose stands revealed, and Mia's fate hangs in the balance.",
            choices: [
                {
                    text: "Join The Order to save Mia",
                    nextScene: "joinOrder",
                    voiceCommand: "join order"
                },
                {
                    text: "Expose The Order and end their rituals",
                    nextScene: "exposeOrder",
                    voiceCommand: "expose order"
                }
            ]
        },
        joinOrder: {
            narration: "You choose to join The Order, saving Mia but becoming part of their dark legacy. The music of Elmwood Academy will continue to hide its secrets.",
            choices: [
                {
                    text: "Return to Main Menu",
                    nextScene: "endGame",
                    voiceCommand: "return menu"
                }
            ]
        },
        exposeOrder: {
            narration: "You expose The Order's centuries of manipulation. Though Mia is lost to another dimension, your actions ensure no other students will share her fate.",
            choices: [
                {
                    text: "Return to Main Menu",
                    nextScene: "endGame",
                    voiceCommand: "return menu"
                }
            ]
        },
        endGame: {  // Added this scene to prevent the undefined narration error
            narration: "Thank you for playing Echoes of Elmwood. Returning to main menu...",
            choices: []
        }
    };

    useEffect(() => {
        // Ensure we have a valid initial scene
        if (!currentScene || !scenes[currentScene]) {
            setCurrentScene('initial');
        }
    }, []);

    //Saves game progress and metrics to the backend
    const saveMetrics = async () => {
        try {
            const userId = localStorage.getItem('userId');
            if (!userId) return;

            const progressData = {
                userId,
                episodeNumber: 10,
                currentScene: currentScene || 'initial',
                choices: previousScene ? [{
                    sceneId: previousScene,
                    choiceMade: currentScene,
                    timestamp: new Date()
                }] : [],
                settings: {
                    volume: narrationVolume / 100,
                    speechSpeed: narrationSpeed,
                    subtitles: true
                },
                sessionMetrics: {
                    totalPlayTime: (new Date() - sessionStartTime) / 1000
                },
                audioMetrics: lastAudioPlayed && sceneAudioRef.current ? {
                    audioId: lastAudioPlayed,
                    duration: sceneAudioRef.current.duration || 0
                } : null,
                locationMetrics: currentScene ? [{
                    scene: currentScene,
                    timeSpent: (new Date() - sceneStartTime) / 1000,
                    lastVisited: new Date()
                }] : []
            };

            console.log('Saving progress and metrics:', progressData);
            await axios.post('/api/game/progress/save', progressData);
        } catch (error) {
            console.error('Error saving progress and metrics:', error);
        }
    };

    // Initialize the game when the component mounts
    useEffect(() => {
        const initializeGame = async () => {
            try {
                const userId = localStorage.getItem('userId');
                if (!userId) {
                    setCurrentScene('initial');
                    return;
                }

                // This loads the preferences from the Settings Screen
                const loadSettings = async () => {
                    try {
                        const token = localStorage.getItem('token');
                        if (token) {
                            const response = await axios.get('/api/user/settings', {
                                headers: { Authorization: `Bearer ${token}` }
                            });

                            if (response.data) {
                                setNarrationSpeed(response.data.narrationSpeed || 1);
                                setNarrationVolume(response.data.narrationVolume || 50);
                                setIsMuted(response.data.isMuted || false);
                                setMicMuted(response.data.isMicMuted || false);
                                setIsTextToSpeechEnabled(response.data.isTextToSpeechEnabled !== false);
                                return;
                            }
                        }

                        // Fallback to localStorage incase backend fails
                        setNarrationSpeed(Number(localStorage.getItem('narrationSpeed')) || 1);
                        setNarrationVolume(Number(localStorage.getItem('narrationVolume')) || 50);
                        setBackgroundVolume(response.data.mainVolume || 50);
                        setIsMuted(localStorage.getItem('isMuted') === 'true');
                        setMicMuted(localStorage.getItem('isMicMuted') === 'true');
                        setIsTextToSpeechEnabled(localStorage.getItem('isTextToSpeechEnabled') !== 'false');
                    } catch (error) {
                        console.error('Error loading settings:', error);
                    }
                };

                await loadSettings();

                const response = await axios.get('/api/game/progress', {
                    params: {
                        userId,
                        episodeNumber: 10
                    }
                });

                if (response.data && response.data.currentScene) {
                    setCurrentScene(response.data.currentScene);
                    setPreviousScene(response.data.choices?.[response.data.choices.length - 1]?.choiceMade || null);

                    if (response.data.settings) {
                        setNarrationSpeed(response.data.settings.speechSpeed || 1);
                        setNarrationVolume((response.data.settings.volume || 1) * 100);
                        setIsMuted(localStorage.getItem('isMuted') === 'true');
                    }

                    setSceneStartTime(new Date());
                } else {
                    setCurrentScene('initial');
                }

                initializeAudio();
                initializeVoiceRecognition();
            } catch (error) {
                console.error('Error in initial load:', error);
                setCurrentScene('initial');
            }
        };
        initializeGame();
    }, []);

    // Set up global hotkeys for shortcuts like mute and fullscreen
    useEffect(() => {
        const cleanupHotkeys = initializeHotkeys();
        return () => {
            cleanupHotkeys();
        };
    }, []);

    // Update narration and audio playback whenever the scene changes
    useEffect(() => {
        if (currentScene && scenes[currentScene]) {
            window.speechSynthesis.cancel();

            if (sceneAudios[currentScene]) {
                playSceneAudio(sceneAudios[currentScene]);
            }

            const narrationUtterance = new SpeechSynthesisUtterance(scenes[currentScene].narration);
            narrationUtterance.lang = "en-US";
            narrationUtterance.rate = narrationSpeed;
            narrationUtterance.volume = narrationVolume / 100;

            if (scenes[currentScene].dialog) {
                narrationUtterance.onend = () => {
                    const dialogUtterance = new SpeechSynthesisUtterance(scenes[currentScene].dialog);
                    dialogUtterance.lang = "en-US";
                    dialogUtterance.rate = narrationSpeed;
                    dialogUtterance.volume = narrationVolume / 100;
                    window.speechSynthesis.speak(dialogUtterance);
                };
            }

            window.speechSynthesis.speak(narrationUtterance);

            saveMetrics();
        }
    }, [currentScene, narrationSpeed, narrationVolume]);

    // Update audio volume and mute state when narration settings change
    useEffect(() => {
        if (sceneAudioRef.current) {
            sceneAudioRef.current.volume = (narrationVolume / 100) * 0.7;
            sceneAudioRef.current.muted = isMuted;
        }
    }, [narrationVolume, isMuted]);

    // Reset the scene start time whenever the scene changes
    useEffect(() => {
        if (currentScene) {
            setSceneStartTime(new Date());
        }
    }, [currentScene]);

    // Listen for voice commands when recognition is active
    useEffect(() => {
        if (recognition) {
            recognition.onresult = (event) => {
                const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
                handleVoiceCommand(transcript);
            };
        }
    }, [currentScene]);

    // Converts text into speech using Web Speech API
    const speak = (text) => {
        if (isTextToSpeechEnabled && "speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = "en-US";
            utterance.rate = narrationSpeed;
            utterance.volume = narrationVolume / 100;
            window.speechSynthesis.speak(utterance);
        }
    };

    // Handles playback of the background music for the current scene
    const playSceneAudio = (audioSource) => {
        if (sceneAudioRef.current) {
            sceneAudioRef.current.pause();
            sceneAudioRef.current.currentTime = 0;

            sceneAudioRef.current.src = audioSource;
            sceneAudioRef.current.loop = true;
            sceneAudioRef.current.volume = backgroundVolume / 100;
            sceneAudioRef.current.muted = isMuted;

            sceneAudioRef.current.play().catch(error => {
                console.error('Error playing audio:', error);
            });

            setLastAudioPlayed(audioSource);
        }
    };

    // Sets up the audio element with the current scene's background music
    const initializeAudio = () => {
        if (sceneAudioRef.current && sceneAudios[currentScene]) {
            playSceneAudio(sceneAudios[currentScene]);
        }
    };

    // Sets up webkitSpeechRecognition for processing voice commands
    const initializeVoiceRecognition = () => {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new window.webkitSpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = false;

            recognition.onresult = (event) => {
                const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
                handleVoiceCommand(transcript);
            };

            setRecognition(recognition);
            if (!isMicMuted) {
                recognition.start();
            }
        }
    };

    // Defines keyboard shortcuts for common actions like mute and fullscreen
    const initializeHotkeys = () => {
        const handleKeyPress = (event) => {
            if (event.target.tagName === 'INPUT') return;

            switch (event.key.toLowerCase()) {
                case 'm':
                    toggleMute();
                    break;
                case 'v':
                    toggleMicMute();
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
    };

    // Processes voice input to trigger corresponding actions or choices
    const handleVoiceCommand = (transcript) => {
        console.log('%c Voice Command Received ', 'background: #333; color: #00ff00; font-size: 12px; padding: 5px;');
        console.log('%c Transcript: ', 'color: #00ff00; font-weight: bold;', transcript);

        if (transcript.includes('microphone off') || transcript.includes('microphone of')) {
            toggleMicMute();
            return;
        } else if (transcript.includes('full screen')) {
            toggleFullscreen();
            return;
        } else if (transcript.includes('main menu')) {
            navigate('/home');
            return;
        } else if (transcript.includes('settings')) {
            navigate('/settings');
            return;
        } else if (transcript.includes('go faster')) {
            setNarrationSpeed((prev) => Math.min(prev + 0.25, 2));
            return;
        } else if (transcript.includes('go slower')) {
            setNarrationSpeed((prev) => Math.max(prev - 0.25, 0.5));
            return;
        } else if (transcript.includes('mute')) {
            toggleMute();
            return;
        } else if (transcript.includes('restart game')) {
            if (window.confirm('Are you sure? All progress will be lost.')) {
                restartGame();
            }
            return;
        } else if (transcript.includes('quit game')) {
            navigate('/user/dashboard');
            return;
        }

        if (currentScene && scenes[currentScene]) {
            const currentChoices = scenes[currentScene].choices;
            const matchedChoice = currentChoices.find((choice) =>
                transcript.includes(choice.voiceCommand)
            );

            if (matchedChoice) {
                console.log('%c Action: ', 'color: #0099ff; font-weight: bold;', `Selected choice: ${matchedChoice.text}`);
                handleChoice(matchedChoice);
                return;
            }
        }

        console.log('%c No matching command found for: ', 'color: #ff0000; font-weight: bold;', transcript);
    };

    // Toggles the muted state of the audio and persists it in localStorage
    const toggleMute = () => {
        setIsMuted(prev => {
            const newState = !prev;
            localStorage.setItem('isMuted', newState);

            if (sceneAudioRef.current) {
                sceneAudioRef.current.muted = newState;
            }

            return newState;
        });
    };

    // Toggles the muted state of the microphone for voice commands
    const toggleMicMute = () => {
        setIsMicMuted(prev => {
            const newState = !prev;
            localStorage.setItem('isMicMuted', newState);

            if (newState) {
                if (recognition) {
                    setTimeout(() => {
                        recognition.stop();
                    }, 100);
                }
            } else {
                if ('webkitSpeechRecognition' in window) {
                    const newRecognition = new window.webkitSpeechRecognition();
                    newRecognition.continuous = true;
                    newRecognition.interimResults = false;

                    newRecognition.onresult = (event) => {
                        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
                        handleVoiceCommand(transcript);
                    };

                    setRecognition(newRecognition);
                    newRecognition.start();
                }
            }

            return newState;
        });
    };

    // Enables or disables fullscreen mode for the game
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log("Error attempting to enable fullscreen:", err.message);
            });
            setIsFullscreen(true);
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
        }
    };

    // Navigates to the previous scene if available
    const handleBackButton = () => {
        if (currentScene === 'initial') {
            navigate('/episodes/9');
            return;
        }

        const sceneKeys = Object.keys(scenes);
        const currentIndex = sceneKeys.indexOf(currentScene);

        if (currentIndex > 0) {
            const previousScene = sceneKeys[currentIndex - 1];
            setCurrentScene(previousScene);

            window.speechSynthesis.cancel();
            if (sceneAudioRef.current) {
                sceneAudioRef.current.pause();
            }
        }
    };

    // Handles the endgame
    const handleChoice = async (choice) => {
        if (choice.nextScene === 'endGame') {
            try {
                // Clear user progress
                const userId = localStorage.getItem('userId');
                if (userId) {
                    await axios.delete('/api/game/progress', {
                        data: { userId, episodeNumber: 10 }
                    });
                }

                // Save final metrics before clearing
                await saveMetrics();

                setCurrentScene('initial');
                setPreviousScene(null);
                setChoiceCount(0);

                // Stop any ongoing audio or speech
                if (sceneAudioRef.current) {
                    sceneAudioRef.current.pause();
                    sceneAudioRef.current.currentTime = 0;
                }
                window.speechSynthesis.cancel();

                setTimeout(() => {
                    navigate('/home');
                }, 2000);

            } catch (error) {
                console.error('Error returning to main menu:', error);
                // Fallback navigation if error occurs
                navigate('/home');
            }
            return;
        }

        setCurrentScene(choice.nextScene);
        setPreviousScene(currentScene);
        setChoiceCount(prev => prev + 1);
    };

    // Resets the game state and clears saved progress from the server
    const restartGame = async () => {
        try {
            const userId = localStorage.getItem('userId');
            if (userId) {
                await axios.delete('/api/game/progress', { data: { userId } });
            }

            setCurrentScene('initial');
            setPreviousScene(null);
            setChoiceCount(0);
            navigate('/episodes/1');
        } catch (error) {
            console.error('Error restarting game:', error);
        }
    };

    return (
        <>
            <Navbar links={links} theme="dark" />
            <Box className="episode-container" sx={episodeStyles.container}>
                <Box sx={episodeStyles.content}>
                    <Card sx={episodeStyles.leftColumn}>
                        <Typography sx={episodeStyles.sectionTitle}>
                            Voice Commands
                        </Typography>

                        <Box sx={episodeStyles.commandsContainer}>
                            <Typography sx={episodeStyles.commandCategory}>
                                Current Choices
                            </Typography>
                            {currentScene && scenes[currentScene] && scenes[currentScene].choices &&
                                scenes[currentScene].choices.map((choice, index) => (
                                    <Typography key={index} sx={episodeStyles.commandItem}>
                                        "{choice.voiceCommand}"
                                    </Typography>
                                ))
                            }

                            <Typography sx={episodeStyles.commandCategory}>
                                Navigation
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Settings"
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Main menu"
                            </Typography>

                            <Typography sx={episodeStyles.commandCategory}>
                                Audio Controls
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Go faster"
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Go slower"
                            </Typography>

                            <Typography sx={episodeStyles.commandCategory}>
                                System
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Mute/Unmute"
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Microphone off"
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Fullscreen"
                            </Typography>

                            <Typography sx={episodeStyles.commandCategory}>
                                Game Controls
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Restart game"
                            </Typography>
                            <Typography sx={episodeStyles.commandItem}>
                                "Quit game"
                            </Typography>
                        </Box>
                    </Card>

                    <Card sx={episodeStyles.episodeContent}>
                        <Typography variant="h4" sx={episodeStyles.title}>
                            Episode 10: The Final Choice
                        </Typography>

                        <Typography sx={episodeStyles.narration}>
                            {currentScene ? scenes[currentScene].narration : 'Loading...'}
                        </Typography>

                        {currentScene && scenes[currentScene].dialog && (
                            <Typography sx={episodeStyles.dialog}>
                                {scenes[currentScene].dialog}
                            </Typography>
                        )}

                        <Box sx={episodeStyles.choices}>
                            {currentScene && scenes[currentScene].choices.map((choice, index) => (
                                <Button
                                    key={index}
                                    onClick={() => handleChoice(choice)}
                                    sx={episodeStyles.choiceButton}
                                >
                                    {choice.text}
                                </Button>
                            ))}
                        </Box>
                    </Card>

                    <Card sx={episodeStyles.hotkeysCard}>
                        <Box sx={episodeStyles.shortcutsContainer}>
                            <Typography variant="h5" sx={episodeStyles.sectionTitle}>
                                Shortcuts & Status
                            </Typography>
                            <Typography sx={episodeStyles.shortcuts}>
                                <strong>M</strong> = Mute/Unmute | <strong>V</strong> = Microphone off |
                                <strong>F</strong> = Fullscreen
                            </Typography>
                            <Divider sx={episodeStyles.divider} />
                            <Typography>
                                Mic: {isMicMuted ? "Off" : "Active"} | Speed: {narrationSpeed.toFixed(2)}x
                            </Typography>
                        </Box>
                    </Card>
                </Box>

                <Box sx={episodeStyles.controlButtons}>
                    <IconButton
                        onClick={handleBackButton}
                        sx={episodeStyles.goBackButton}
                    >
                        <ArrowBackIcon />
                    </IconButton>

                    <IconButton onClick={toggleMute} sx={episodeStyles.muteButton}>
                        {isMuted ? <VolumeOffIcon /> : <VolumeUpIcon />}
                    </IconButton>
                    <IconButton onClick={() => navigate('/settings')} sx={episodeStyles.settingsButton}>
                        <SettingsIcon />
                    </IconButton>
                </Box>

                <audio ref={sceneAudioRef} />
            </Box>
        </>
    );
};

export default Episode10;
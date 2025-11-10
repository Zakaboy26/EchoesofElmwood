import React, { useEffect, useState } from 'react';
import './InstructionsPage.css';
import Navbar from './Navbar';

const InstructionsPage = () => {
    const [currentSpeakingSection, setCurrentSpeakingSection] = useState(null);
    const [audioEnabled, setAudioEnabled] = useState(false);
    const [isListening, setIsListening] = useState(true);
    const [isMuted, setIsMuted] = useState(false);
    const [textSize, setTextSize] = useState('normal');
    const [highContrast, setHighContrast] = useState(false);
    const links = [
        { path: '/home', label: 'Home', position: 'left' },
        { path: '/logout', label: 'Logout', position: 'left' },
    ];

    useEffect(() => {
        return () => {
            // Cleanup when component unmounts
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            setCurrentSpeakingSection(null);
        };
    }, []);

    useEffect(() => {
        askForAudioGuidance();
    }, []);

    // Establishes state for speaking status, audio toggle, and user text preferences
    const [isSpeaking, setIsSpeaking] = useState(false);

    const askForAudioGuidance = () => {
        // Uses speech synthesis to ask for audio preference, then initiates listening
        const utterance = new SpeechSynthesisUtterance(
            "Would you like audio guidance? Please say yes or no."
        );
        utterance.onend = startListening;
        window.speechSynthesis.speak(utterance);
    };

    const startListening = () => {
        // Sets up recognition only if we're still meant to be listening
        if (!isListening) return;

        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
            // Interprets the user's spoken response to enable or disable audio guidance
            const response = event.results[0][0].transcript.toLowerCase();
            if (response.includes('yes')) {
                setAudioEnabled(true);
                const introUtterance = new SpeechSynthesisUtterance(
                    "Audio guidance enabled. Press the Escape key at any time to stop the audio. Now reading all instructions."
                );
                introUtterance.onend = () => {
                    playAllInstructions();
                };
                window.speechSynthesis.speak(introUtterance);
            } else if (response.includes('no')) {
                setAudioEnabled(false);
                const utterance = new SpeechSynthesisUtterance(
                    "Audio guidance disabled. You can enable it using the restart button in shortcuts."
                );
                window.speechSynthesis.speak(utterance);
            } else {
                const utterance = new SpeechSynthesisUtterance(
                    "I didn't catch that. Please say yes or no clearly, or press R to restart the audio setup."
                );
                utterance.onend = startListening;
                window.speechSynthesis.speak(utterance);
                return;
            }
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            // Notifies the user of speech recognition errors
            console.error('Speech recognition error:', event.error);
            const utterance = new SpeechSynthesisUtterance(
                "Sorry, there was an error with speech recognition. You can press R to try again."
            );
            window.speechSynthesis.speak(utterance);
            setIsListening(false);
        };

        recognition.start();
    };

    useEffect(() => {
        // Handles scroll updates for the progress bar 
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.body.scrollHeight - window.innerHeight;
            const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            const bar = document.querySelector('.scroll-progress-bar');
            if (bar) {
                bar.style.width = `${scrollPercent}%`;
            }
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('resize', handleScroll);
        handleScroll();

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, []);

    const speakInstructions = (text, sectionId) => {
        // Speaks the provided text, adjusting volume based on mute status
        if (!audioEnabled) return;
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 0.9;
        utterance.volume = isMuted ? 0 : 0.8;

        const voices = window.speechSynthesis.getVoices();
        const englishVoice = voices.find(voice => voice.lang.startsWith('en-'));
        if (englishVoice) {
            utterance.voice = englishVoice;
        }

        utterance.onstart = () => {
            setIsSpeaking(true);
            setCurrentSpeakingSection(sectionId);
        };
        utterance.onend = () => {
            setIsSpeaking(false);
            setCurrentSpeakingSection(null);
        };

        window.speechSynthesis.speak(utterance);
    };

    const ReadButton = ({ text, sectionId }) => (
        // Renders a button for TTS on a particular section
        <button 
            className={`read-button ${currentSpeakingSection === sectionId ? 'speaking' : ''} ${isMuted ? 'disabled' : ''}`}
            onClick={() => {
                if (!audioEnabled) {
                    setAudioEnabled(true);
                }
                speakInstructions(text, sectionId);
            }}
            aria-label="Read instructions aloud"
            disabled={isMuted}
        >
            {isMuted ? '🔈' : currentSpeakingSection === sectionId ? '🔊' : '🔈'}
        </button>
    );

    const playAllInstructions = () => {
        // Reads several instructions in sequence if audio guidance is turned on
        const instructions = [
            { text: "Echoes of Elmwood Playbook. Welcome to the game instructions.", id: "title" },
            { text: "Before you begin: Find a quiet, dark environment. Use headphones for the best experience. Keep your microphone ready for voice commands.", id: "begin" },
        ];

        let currentIndex = 0;

        const speakNext = () => {
            if (currentIndex < instructions.length) {
                const current = instructions[currentIndex];
                const utterance = new SpeechSynthesisUtterance(current.text);
                utterance.rate = 0.9;
                utterance.pitch = 0.9;
                utterance.volume = 0.8;
                utterance.onstart = () => {
                    setIsSpeaking(true);
                    setCurrentSpeakingSection(current.id);
                };
                utterance.onend = () => {
                    currentIndex++;
                    if (currentIndex >= instructions.length) {
                        setIsSpeaking(false);
                        setCurrentSpeakingSection(null);
                    } else {
                        speakNext();
                    }
                };
                window.speechSynthesis.speak(utterance);
            }
        };

        speakNext();
    };

    useEffect(() => {
        // Watches for key presses to handle various interactions
        const handleKeyPress = (e) => {
            if (e.key === 'Escape') {
                window.speechSynthesis.cancel();
                const stopMessage = new SpeechSynthesisUtterance("Audio stopped. Click any speaker icon to hear specific sections.");
                window.speechSynthesis.speak(stopMessage);
            }
            else if (e.key.toLowerCase() === 'm') {
                setIsMuted(prevMuted => {
                    const newMuted = !prevMuted;
                    if (newMuted) {
                        window.speechSynthesis.pause();
                    } else {
                        window.speechSynthesis.resume();
                    }
                    return newMuted;
                });
            }
            else if (e.key.toLowerCase() === 't') {
                setTextSize(current => {
                    switch(current) {
                        case 'normal':
                            return 'large';
                        case 'large':
                            return 'larger';
                        default:
                            return 'normal';
                    }
                });
            }
            else if (e.key.toLowerCase() === 'r') {
                restartAudioGuidance();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    const restartAudioGuidance = () => {
        // Cancels any speech and resets settings so the user can opt in or out again
        window.speechSynthesis.cancel();
        setAudioEnabled(false);
        setIsSpeaking(false);
        setCurrentSpeakingSection(null);
        setIsMuted(false);
        setIsListening(true);
        askForAudioGuidance();
    };

    const toggleHighContrast = () => {
        setHighContrast(prev => !prev);
    };

    return (
        <>
            <Navbar links={links} theme="home-theme" />
            // Main container with the scrolling progress bar and instructions and contrast toggle
            <div className={`instructions-main ${highContrast ? 'high-contrast' : ''}`}
                 data-text-size={textSize}
                 role="main"
                 aria-label="Game Instructions"
                 lang="en"
            >
                <button
                    className="contrast-toggle"
                    onClick={toggleHighContrast}
                    aria-label={`${highContrast ? 'Disable' : 'Enable'} high contrast mode`}
                    role="switch"
                    aria-checked={highContrast}
                >
                    {highContrast ? 'Contrast Mode: On' : 'Contrast Mode: Off'}
                </button>

                {isListening && (
                    <div className="listening-indicator">
                        <span role="img" aria-label="microphone">🎤</span> Listening...
                    </div>
                )}
                <div className="scroll-progress" role="progressbar" aria-label="Page scroll progress" aria-valuemin="0" aria-valuemax="100">
                    <div className="scroll-progress-bar"></div>
                </div>
                <div className="content-wrapper">
                    <div className="title-container">
                        <h1 className="game-title" aria-label="Echoes of Elmwood Playbook">
                            Echoes of Elmwood Playbook
                        </h1>
                        <ReadButton
                            text="Welcome to Echoes of Elmwood. Let me guide you through the game instructions."
                            sectionId="title"
                        />
                    </div>

                    <div className="scroll-section">
                        <div className="instruction-section" role="region" aria-label="Main instruction chapters">

                            {/* Chapter for pregame preparation */}
                            <div className="chapter" role="article" aria-labelledby="chapter-begin">
                                <div className="chapter-header">
                                    <span className="chapter-number">I</span>
                                    <h2 id="chapter-begin">Before You Begin</h2>
                                    <ReadButton
                                        text="Before starting your journey, make sure you're in a quiet space with headphones on, and your microphone is ready. This will give you the best horror experience."
                                        sectionId="begin"
                                    />
                                </div>
                                <ul className="gothic-list">
                                    <li>Find a quiet, dark environment</li>
                                    <li>Use headphones for the best experience</li>
                                    <li>Keep your microphone ready for voice commands</li>
                                </ul>
                            </div>

                            {/* Chapter detailing the available voice commands */}
                            <div className="chapter">
                                <div className="chapter-header">
                                    <span className="chapter-number">II</span>
                                    <h2>Voice Commands</h2>
                                    <ReadButton
                                        text="Voice commands are simple to use. You can say things like Start Game to begin, Pause to take a break, or Menu to access options. These and more commands will help you navigate the game smoothly."
                                        sectionId="voice-commands"
                                    />
                                </div>
                                <div className="command-box">
                                    <div className="command-item">
                                        <span className="command">"Start Game"</span>
                                        <span className="command">"Pause"</span>
                                        <span className="command">"Continue"</span>
                                    </div>
                                    <div className="command-item">
                                        <span className="command">"Choose Option One"</span>
                                        <span className="command">"Choose Option Two"</span>
                                    </div>
                                    <div className="command-item">
                                        <span className="command">"Settings"</span>
                                        <span className="command">"Help"</span>
                                        <span className="command">"Menu"</span>
                                    </div>
                                </div>
                            </div>

                            {/* Gameplay controls summary box */}
                            <div className="chapter">
                                <div className="chapter-header">
                                    <span className="chapter-number">V</span>
                                    <h2>Controls Overview</h2>
                                    <ReadButton
                                        text="The game responds to simple voice commands. You can look around to explore, check your inventory, or say back to return to the previous screen."
                                        sectionId="controls-overview"
                                    />
                                </div>
                                <ul className="gothic-list">
                                    <li>"Look Around" - Explore your surroundings.</li>
                                    <li>"Inventory" - Check your items.</li>
                                    <li>"Back" - Return to the previous menu.</li>
                                </ul>
                            </div>

                            {/* Helpful tips for players */}
                            <div className="chapter">
                                <div className="chapter-header">
                                    <span className="chapter-number">VI</span>
                                    <h2>Gameplay Tips</h2>
                                    <ReadButton
                                        text="Here's how to survive: Listen carefully to the sounds around you, use your resources carefully, and don't be afraid to explore. Every corner might hide something important."
                                        sectionId="gameplay-tips"
                                    />
                                </div>
                                <ul className="gothic-list">
                                    <li>Pay close attention to audio cues to anticipate events.</li>
                                    <li>Manage your resources wisely to survive longer.</li>
                                    <li>Don't hesitate to explore every corner for hidden secrets.</li>
                                </ul>
                            </div>

                            {/* Safety-related advice for players */}
                            <div className="chapter">
                                <div className="chapter-header">
                                    <span className="chapter-number">VIII</span>
                                    <h2>Safety Guidelines</h2>
                                    <ReadButton
                                        text="Remember to take care of yourself. If you need a break, take one. Your comfort and safety come first, and you can always pause the game if things get too intense."
                                        sectionId="safety-guidelines"
                                    />
                                </div>
                                <ul className="gothic-list">
                                    <li>Take regular breaks to rest your eyes and mind.</li>
                                    <li>Ensure your gaming environment is comfortable and safe.</li>
                                    <li>If you feel overwhelmed, it's okay to pause the game.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="bottom-section">
                        <div className="voice-tips" role="region" aria-labelledby="voice-tips-heading">
                            <h3 id="voice-tips-heading">Voice Command Tips</h3>
                            <div className="tips-grid">

                                {/* Additional tips for using voice commands */}
                                <div className="tip-item">
                                    <span className="tip-label">Clear Speech</span>
                                    <span className="tip-desc">Speak clearly and at a normal pace</span>
                                </div>
                                <div className="tip-item">
                                    <span className="tip-label">Background Noise</span>
                                    <span className="tip-desc">Minimize background noise for better recognition</span>
                                </div>
                                <div className="tip-item">
                                    <span className="tip-label">Command Timing</span>
                                    <span className="tip-desc">Wait for audio cues before speaking</span>
                                </div>
                            </div>
                        </div>

                        <div className="quick-reference" role="region" aria-labelledby="shortcuts-heading">
                            <h3 id="shortcuts-heading">Page Shortcuts</h3>
                            {/* Keyboard shortcuts for quick actions */}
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
                                        onClick={restartAudioGuidance}
                                        role="button"
                                        aria-label="Press R key to restart audio setup"
                                        style={{cursor: 'pointer'}}
                                    >
                                        R
                                    </span>
                                    <span className="key-desc">Restart Audio Setup</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default InstructionsPage;





import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Episode1 from '../Episode1';

// Mock external dependencies
jest.mock('react-router-dom', () => ({
    useNavigate: () => jest.fn()
}));

jest.mock('@mui/material', () => ({
    Box: ({ children, ...props }) => <div {...props}>{children}</div>,
    Typography: ({ children, ...props }) => <div {...props}>{children}</div>,
    Button: ({ children, onClick, ...props }) => <button onClick={onClick} {...props}>{children}</button>,
    Card: ({ children, ...props }) => <div {...props}>{children}</div>,
    IconButton: ({ children, onClick, ...props }) => <button onClick={onClick} {...props}>{children}</button>,
    Divider: () => <hr />
}));

jest.mock('@mui/icons-material', () => ({
    Settings: () => <span>Settings</span>,
    VolumeOff: () => <span>VolumeOff</span>,
    VolumeUp: () => <span>VolumeUp</span>,
    ArrowBack: () => <span>ArrowBack</span>
}));

jest.mock('axios');

// Mock audio files
jest.mock('../../../assets/sounds/ep1_initial.mp3', () => 'mock-initial-audio');
jest.mock('../../../assets/sounds/ep1_musicRoom.mp3', () => 'mock-music-room-audio');

// Mock Navbar component
jest.mock('../../Navbar', () => {
    return function MockNavbar() {
        return <div data-testid="mock-navbar">Mock Navbar</div>;
    };
});

// Mock localStorage
const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    clear: jest.fn(),
    removeItem: jest.fn()
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock Web Speech API
const mockSpeechSynthesis = {
    speak: jest.fn(),
    cancel: jest.fn(),
    getVoices: jest.fn().mockReturnValue([])
};
Object.defineProperty(window, 'speechSynthesis', { value: mockSpeechSynthesis });

global.SpeechSynthesisUtterance = jest.fn().mockImplementation(() => ({
    onend: jest.fn(),
    rate: 1,
    volume: 1
}));

// Mock Audio element
window.HTMLMediaElement.prototype.play = jest.fn().mockImplementation(() => Promise.resolve());
window.HTMLMediaElement.prototype.pause = jest.fn();
window.HTMLMediaElement.prototype.load = jest.fn();

describe('Episode1 Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();

        // Given default localStorage values
        localStorage.getItem.mockImplementation((key) => {
            const values = {
                'userId': 'test-user-id',
                'token': 'test-token',
                'isMuted': 'false',
                'isMicMuted': 'false',
                'narrationSpeed': '1',
                'narrationVolume': '50'
            };
            return values[key];
        });
    });

    const renderEpisode1 = () => {
        return render(<Episode1 />);
    };

    test('renders initial scene content', async () => {
        // Given the Episode1 component is rendered
        renderEpisode1();

        // Then the initial scene content should be displayed
        await waitFor(() => {
            expect(screen.getByText(/The Music Room Mystery/i)).toBeInTheDocument();
            expect(screen.getByText(/It's late at night, and the halls of Elmwood Academy/i)).toBeInTheDocument();
        });
    });

    test('displays initial choices', async () => {
        // Given the Episode1 component is rendered
        renderEpisode1();

        // Then the initial choices should be displayed
        await waitFor(() => {
            expect(screen.getByText(/Investigate the music room/i)).toBeInTheDocument();
            expect(screen.getByText(/Ignore the mystery and head to your dorm/i)).toBeInTheDocument();
        });
    });

    test('handles scene transition on choice selection', async () => {
        // Given the Episode1 component is rendered
        renderEpisode1();

        // When the "Investigate the music room" button is clicked
        await waitFor(() => {
            const investigateButton = screen.getByText(/Investigate the music room/i);
            fireEvent.click(investigateButton);
        });

        // Then the scene should transition to the next content
        await waitFor(() => {
            expect(screen.getByText(/You push the door open/i)).toBeInTheDocument();
            expect(screen.getByText(/What are you doing here\?/i)).toBeInTheDocument();
        });
    });

    test('toggles audio mute state', async () => {
        // Given the Episode1 component is rendered
        renderEpisode1();

        // When the mute button is clicked
        const muteButton = await waitFor(() =>
            screen.getByRole('button', { name: /volumeup/i })
        );
        fireEvent.click(muteButton);

        // Then the audio mute state should be updated in localStorage
        expect(localStorage.setItem).toHaveBeenCalledWith('isMuted', 'true');
    });

    test('handles keyboard shortcuts', async () => {
        // Given the Episode1 component is rendered
        renderEpisode1();

        // When the "m" key is pressed
        fireEvent.keyDown(window, { key: 'm', code: 'KeyM' });

        // Then the audio mute state should be updated in localStorage
        expect(localStorage.setItem).toHaveBeenCalledWith('isMuted', 'true');
    });

    test('displays voice commands', async () => {
        // Given the Episode1 component is rendered
        renderEpisode1();

        // Then voice command sections should be displayed
        await waitFor(() => {
            expect(screen.getByText(/Voice Commands/i)).toBeInTheDocument();
            expect(screen.getByText(/Current Choices/i)).toBeInTheDocument();
            expect(screen.getByText(/Navigation/i)).toBeInTheDocument();
            expect(screen.getByText(/Audio Controls/i)).toBeInTheDocument();
        });
    });

    test('displays shortcuts and status', async () => {
        // Given the Episode1 component is rendered
        renderEpisode1();

        // Then shortcuts and status should be displayed
        await waitFor(() => {
            expect(screen.getByText(/Shortcuts & Status/i)).toBeInTheDocument();
            expect(screen.getByText(/Speed: 1.00x/i)).toBeInTheDocument();
        });
    });
});

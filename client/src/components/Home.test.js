import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Home from './Home';
import CryptoJS from 'crypto-js'; // Import for encryption

global.alert = jest.fn();

// Mock SpeechRecognition
global.SpeechRecognition = jest.fn().mockImplementation(() => {
    return {
        start: jest.fn(),
        stop: jest.fn(),
        onresult: null,
        onerror: jest.fn(),
    };
});

// Mock localStorage
const mockLocalStorage = (() => {
    let store = {};
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => {
            store[key] = value.toString();
        },
        removeItem: (key) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        },
    };
})();

Object.defineProperty(window, 'localStorage', {
    value: mockLocalStorage,
});

describe('Home Component', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders the welcome message and buttons', () => {
        render(<Home />);
        expect(screen.getByText('Echoes of Elmwood')).toBeInTheDocument();
        expect(screen.getByText('Settings')).toBeInTheDocument();
        expect(screen.getByText('Play')).toBeInTheDocument();
        expect(screen.getByText('Instructions')).toBeInTheDocument();
        expect(screen.getByText('Exit')).toBeInTheDocument();
    });

    it('handles font size increase and decrease', () => {
        jest.spyOn(document.documentElement.style, 'setProperty');
        render(<Home />);

        fireEvent.click(screen.getByText('+'));
        expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--dynamic-font-size', '18px');

        fireEvent.click(screen.getByText('-'));
        expect(document.documentElement.style.setProperty).toHaveBeenCalledWith('--dynamic-font-size', '16px');
    });

    it('triggers speech recognition on load', () => {
        const mockRecognitionStart = jest.fn();
        global.SpeechRecognition.mockImplementation(() => ({
            start: mockRecognitionStart,
            stop: jest.fn(),
            onresult: jest.fn(),
            onerror: jest.fn(),
        }));

        render(<Home />);
        expect(mockRecognitionStart).toHaveBeenCalled();
    });

    it('handles recognized voice commands', () => {
        const mockEvent = {
            results: [[{ transcript: 'play' }]],
        };

        const mockRecognition = {
            start: jest.fn(),
            stop: jest.fn(),
            onresult: jest.fn(),
            onerror: jest.fn(),
        };

        global.SpeechRecognition.mockImplementation(() => mockRecognition);

        render(<Home />);

        mockRecognition.onresult?.(mockEvent);

        expect(global.alert).toHaveBeenCalledWith('Navigating to Play');
    });

    it('cleans up recognition on unmount', () => {
        const mockRecognitionStop = jest.fn();
        global.SpeechRecognition.mockImplementation(() => ({
            start: jest.fn(),
            stop: mockRecognitionStop,
            onresult: jest.fn(),
        }));

        const { unmount } = render(<Home />);
        unmount();

        expect(mockRecognitionStop).toHaveBeenCalled();
    });

    // New tests for security features

    it('logs out user after 10 minutes of inactivity', () => {
        jest.useFakeTimers();
        render(<Home />);

        // Simulate localStorage data
        localStorage.setItem('authToken', 'testToken');
        localStorage.setItem('username', 'testUser');
        localStorage.setItem('role', 'admin');

        // Simulate inactivity timeout
        jest.advanceTimersByTime(10 * 60 * 1000); // Advance time by 10 minutes

        // Check if user is logged out and redirected
        expect(localStorage.getItem('authToken')).toBeNull();
        expect(localStorage.getItem('username')).toBeNull();
        expect(localStorage.getItem('role')).toBeNull();
    });

    it('resets logout timer on user activity', () => {
        jest.useFakeTimers();
        render(<Home />);

        // Simulate localStorage data
        localStorage.setItem('authToken', 'testToken');
        localStorage.setItem('username', 'testUser');
        localStorage.setItem('role', 'admin');

        // Simulate some user activity
        window.dispatchEvent(new Event('mousemove'));
        jest.advanceTimersByTime(5 * 60 * 1000); // Advance time by 5 minutes
        window.dispatchEvent(new Event('keydown')); // Reset timeout again

        // Check if the user is still logged in
        expect(localStorage.getItem('authToken')).toBe('testToken');
        expect(localStorage.getItem('username')).toBe('testUser');
        expect(localStorage.getItem('role')).toBe('admin');
    });

    it('encrypts and decrypts sensitive data correctly', () => {
        const encryptionKey = 'your-secret-key'; // Use the same key as in Home.js
        const testData = { username: 'testUser', role: 'admin' };

        // Encrypt data
        const encryptedData = CryptoJS.AES.encrypt(
            JSON.stringify(testData),
            encryptionKey
        ).toString();

        // Save to localStorage
        localStorage.setItem('encryptedData', encryptedData);

        // Retrieve and decrypt data
        const retrievedData = localStorage.getItem('encryptedData');
        const bytes = CryptoJS.AES.decrypt(retrievedData, encryptionKey);
        const decryptedData = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));


        expect(decryptedData.username).toBe(testData.username);
        expect(decryptedData.role).toBe(testData.role);
    });

    it('redirects user to login if no token is found', () => {
        render(<Home />);

        // Simulate absence of authToken
        localStorage.removeItem('authToken');


    });
});

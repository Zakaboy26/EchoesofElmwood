import React from 'react';
import { render, screen } from '@testing-library/react';
import Home from './Home';

// Mock the global fetch API
global.fetch = jest.fn(() =>
    Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ username: 'TestUser' }),
    })
);

describe('Fetch username from backend', () => {
    beforeEach(() => {
        // Mock localStorage
        localStorage.setItem('authToken', 'fake-token');
    });

    afterEach(() => {
        jest.clearAllMocks(); // Clear all mocks after each test
    });

    test('fetches and displays username from backend', async () => {
        // Render the Home component
        render(<Home />);


        expect(screen.getByText(/Welcome/)).toBeInTheDocument();

        // Wait for the username to be displayed
        await screen.findByText('Welcome, TestUser');


        expect(global.fetch).toHaveBeenCalledWith('/api/user/profile', {
            headers: { Authorization: 'Bearer fake-token' },
        });
    });
});

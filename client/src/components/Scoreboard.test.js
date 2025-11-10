import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import ScoreboardPage from './ScoreboardPage';

// Mock data and server setup
const mockScores = [
    { username: 'Player1', points: 100 },
    { username: 'Player2', points: 90 },
];

const server = setupServer(
    rest.get('http://localhost:5000/api/scores', (req, res, ctx) => {
        return res(ctx.status(200), ctx.json(mockScores));
    })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('ScoreboardPage Component', () => {
    it('renders the loading state with correct styling', () => {
        render(<ScoreboardPage />);
        const loadingElement = screen.getByText('Loading...');
        expect(loadingElement).toBeInTheDocument();
        expect(loadingElement).toHaveClass('scoreboard'); // Ensure loading div uses the correct class
    });

    it('renders the scoreboard with a styled table after data loads', async () => {
        render(<ScoreboardPage />);

        // Wait for data to load
        await waitFor(() => screen.getByText('Scoreboard'));

        // Verify table header
        expect(screen.getByText('Player')).toBeInTheDocument();
        expect(screen.getByText('Score')).toBeInTheDocument();

        // Verify table rows and their styles
        mockScores.forEach((score) => {
            expect(screen.getByText(score.username)).toBeInTheDocument();
            expect(screen.getByText(score.points.toString())).toBeInTheDocument();
        });

        const tableRows = screen.getAllByRole('row');
        expect(tableRows[1]).toHaveStyle('background-color: #2c3e50'); // Even rows
        expect(tableRows[2]).toHaveStyle('background-color: #34495e'); // Odd rows
    });

    it('applies hover styles to table rows', async () => {
        render(<ScoreboardPage />);


        await waitFor(() => screen.getByText('Player1'));


        const firstRow = screen.getAllByRole('row')[1];
        firstRow.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        expect(firstRow).toHaveStyle('background-color: #1abc9c'); // Hover color
        expect(firstRow).toHaveStyle('color: white'); // Hover text color
    });

    it('renders the footer with correct styling', async () => {
        render(<ScoreboardPage />);

        // Wait for the footer to appear
        await waitFor(() => screen.getByText('Keep up the great work, players!'));

        const footer = screen.getByText('Keep up the great work, players!');
        expect(footer).toBeInTheDocument();
        expect(footer).toHaveClass('scoreboard-footer');
        expect(footer).toHaveStyle('color: #95a5a6');
    });

    it('renders error message with correct styling when API fails', async () => {
        server.use(
            rest.get('http://localhost:5000/api/scores', (req, res, ctx) => {
                return res(ctx.status(500));
            })
        );

        render(<ScoreboardPage />);

        // Wait for the error message
        await waitFor(() => screen.getByText(/Error:/));

        const errorElement = screen.getByText(/Error:/);
        expect(errorElement).toBeInTheDocument();
        expect(errorElement).toHaveStyle('color: red'); // Verify error message color
    });
});

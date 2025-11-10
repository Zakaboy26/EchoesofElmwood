import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PlayTimeMetrics from '../visualisations/PlayTimeMetrics';

describe('PlayTimeMetrics', () => {
    test('renders with total play time', () => {
        // 3600 seconds = 1 hour
        render(<PlayTimeMetrics totalPlayTime={3600} />);
        expect(screen.getByText('1h 0m')).toBeInTheDocument();
    });

    test('handles zero play time', () => {
        render(<PlayTimeMetrics totalPlayTime={0} />);
        expect(screen.getByText('0h 0m')).toBeInTheDocument();
    });

    test('formats time with hours and minutes', () => {
        // 3661 seconds = 1 hour 1 minute
        render(<PlayTimeMetrics totalPlayTime={3661} />);
        expect(screen.getByText('1h 1m')).toBeInTheDocument();
    });

    test('handles undefined totalPlayTime', () => {
        render(<PlayTimeMetrics />);
        expect(screen.getByText('0h 0m')).toBeInTheDocument();
    });
});
import React from 'react';
import { render, screen } from '@testing-library/react';
import SplashScreen from './SplashScreen';
import '@testing-library/jest-dom';

test('renders the title correctly', () => {
    render(<SplashScreen />);
    const titleElement = screen.getByText(/echoes of elmwood/i);
    expect(titleElement).toBeInTheDocument();
    expect(titleElement).toHaveClass('title');
});

test('renders the tagline correctly', () => {
    render(<SplashScreen />);
    const taglineElement = screen.getByText(/a haunting experience awaits/i);
    expect(taglineElement).toBeInTheDocument();
});

test('contains a button to start music', () => {
    render(<SplashScreen />);
    const buttonElement = screen.getByRole('button', { name: /start music/i });
    expect(buttonElement).toBeInTheDocument();
});

test('does not play music by default', () => {
    render(<SplashScreen />);
    const audio = document.querySelector('audio');
    expect(audio).toBeNull();
});


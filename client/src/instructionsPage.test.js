import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { within } from '@testing-library/react';
import InstructionsPage from './components/InstructionsPage.js';

describe('InstructionsPage', () => {
  beforeAll(() => {
    global.SpeechSynthesisUtterance = jest.fn().mockImplementation((text) => ({
      text, 
      onend: jest.fn(),
      onstart: jest.fn(),
    }));
    global.speechSynthesis = {
      speak: jest.fn(),
      cancel: jest.fn(),
      pause: jest.fn(),
      resume: jest.fn(),
      getVoices: jest.fn().mockReturnValue([]),
    };
  });

  test('shows the main title', () => {
    // Given: The InstructionsPage component is rendered
    render(<InstructionsPage />);

    // When: i query for the main title element
    const titleElement = screen.getByText('Echoes of Elmwood Playbook');

    // Then: The title element should be present in the document
    expect(titleElement).toBeInTheDocument();
  });

  test('triggers the text to speech on page load', () => {
    // Given: The InstructionsPage component is rendered
    render(<InstructionsPage />);

    // Then: The text-to-speech should be triggered on page load
    expect(global.speechSynthesis.speak).toHaveBeenCalled();

    // And: The correct text should be spoken
    const spokenText = global.SpeechSynthesisUtterance.mock.calls[0][0];
    expect(spokenText).toBe("Would you like audio guidance? Please say yes or no.");
  });

  test('restarts audio guidance when R key is pressed', () => {
    // Given:The InstructionsPage component is rendered
    render(<InstructionsPage />);

    // Then: The initial text-to-speech call should be made
    expect(global.speechSynthesis.speak).toHaveBeenCalledWith(
      expect.objectContaining({
        text: "Would you like audio guidance? Please say yes or no."
      })
    );

    // When: The "R" key is pressed
    fireEvent.keyDown(window, { key: 'r' });

    // Then: The text-to-speech should restart with the correct text
    const lastCallArg =
      global.speechSynthesis.speak.mock.calls[
        global.speechSynthesis.speak.mock.calls.length - 1
      ][0];
    expect(lastCallArg).toEqual(
      expect.objectContaining({
        text: "Would you like audio guidance? Please say yes or no."
      })
    );
  });


  test('Cycles through text sizes when pressing T', () => {
    // Given: The InstructionsPage component is rendered
    render(<InstructionsPage />);
    const mainElement = screen.getByRole('main');

    // Then: The initial text size should be "normal"
    expect(mainElement).toHaveAttribute('data-text-size', 'normal');

    // When: The "t key is pressed once
    fireEvent.keyDown(window, { key: 't' });
    // Then: The text size should change to "large"
    expect(mainElement).toHaveAttribute('data-text-size', 'large');

    // When:The "t" key is pressed again
    fireEvent.keyDown(window, { key: 't' });
    // Then: The text size should change to "larger"
    expect(mainElement).toHaveAttribute('data-text-size', 'larger');

    // When:The "t" key is pressed a third time
    fireEvent.keyDown(window, { key: 't' });
    // Then: The text size should cycle back to "normal"
    expect(mainElement).toHaveAttribute('data-text-size', 'normal');
  });

  test('stops audio when Escape key is pressed', () => {
    // Given: The InstructionsPage component is rendered
    render(<InstructionsPage />);
    
    // When: The "R" key is pressed to start audio
    fireEvent.keyDown(window, { key: 'r' });

    // Then: The text-to-speech should be called
    expect(global.speechSynthesis.speak).toHaveBeenCalled();

    // When: The "Escape" key is pressed
    fireEvent.keyDown(window, { key: 'Escape' });

    // Then: The text-to-speech should be canceled
    expect(global.speechSynthesis.cancel).toHaveBeenCalled();

    // And: The stop message should be spoken
    expect(global.speechSynthesis.speak).toHaveBeenCalledWith(
      expect.objectContaining({
        text: "Audio stopped. Click any speaker icon to hear specific sections."
      })
    );
  });

  test('toggles high contrast mode when clicking the contrast button twice', () => {
    // Given: The InstructionsPage component is rendered
    render(<InstructionsPage />);
    const contrastButton = screen.getByRole('switch');

    // Then: The initial state should be "Contrast Mode: Off"
    expect(contrastButton).toHaveTextContent('Contrast Mode: Off');

    // When: The contrast button is clicked once
    fireEvent.click(contrastButton);
    // Then: The state should change to "Contrast Mode: On"
    expect(contrastButton).toHaveTextContent('Contrast Mode: On');

    // When: The contrast button is clicked again
    fireEvent.click(contrastButton);
    // Then: The state should change back to "Contrast Mode: Off"
    expect(contrastButton).toHaveTextContent('Contrast Mode: Off');
  });

  test('shows all main chapter sections', () => {
    // Given: The InstructionsPage component is rendered
    render(<InstructionsPage />);
    
    // Then: Each chapter section should be present in the document
    const chapters = [
      'Before You Begin',
      'Voice Commands',
      'Controls Overview',
      'Gameplay Tips',
      'Safety Guidelines'
    ];

    chapters.forEach(chapter => {
      expect(screen.getByText(chapter)).toBeInTheDocument();
    });
  });

  test('verifies ARIA attributes for accessibility', () => {
    render(<InstructionsPage />);
    const mainContent = screen.getByRole('main');
    const contrastButton = screen.getByRole('switch');
    
    expect(mainContent).toHaveAttribute('aria-label', 'Game Instructions');
    expect(mainContent).toHaveAttribute('lang', 'en');
    expect(contrastButton).toHaveAttribute('aria-checked', 'false');
  });
});
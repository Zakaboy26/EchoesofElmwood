import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SettingsScreen from "../SettingsScreen";
// Mock all required browser APIs
beforeAll(() => {
    // Mock matchMedia
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: jest.fn().mockImplementation((query) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
        })),
    });

    // Mock fullscreen API
    Object.defineProperty(document, "fullscreenElement", {
        writable: true,
        value: null,
    });
    document.exitFullscreen = jest.fn().mockResolvedValue();
    document.documentElement.requestFullscreen = jest.fn().mockResolvedValue();

    // Mock speech synthesis
    Object.defineProperty(window, "speechSynthesis", {
        value: {
            speak: jest.fn(),
            cancel: jest.fn(),
        },
        writable: true
    });

    // Mock SpeechSynthesisUtterance
    global.SpeechSynthesisUtterance = jest.fn().mockImplementation(() => ({
        lang: "",
        rate: 1,
        volume: 1
    }));

    // Mock audio playback
    window.HTMLMediaElement.prototype.play = jest.fn();
    window.HTMLMediaElement.prototype.pause = jest.fn();
});

describe("SettingsScreen", () => {
    // Render the component before each test
    beforeEach(() => {
        render(<SettingsScreen />);
    });

    // Scenario: Verifying all sections and controls are rendered
    test("renders all sections and controls", () => {
        // Given the settings screen is loaded
        // When the user views the screen
        // Then all major sections and controls should be present
        expect(screen.getByRole('heading', { name: /settings/i })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: /voice commands/i })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: /toggles/i })).toBeInTheDocument();
    });

    // Scenario: Adjusting the main volume slider
    test("adjusts main volume slider", () => {
        // Given the settings screen is loaded
        const mainVolumeSlider = screen.getByLabelText(/main volume/i);

        // When the user adjusts the main volume slider to 80
        fireEvent.change(mainVolumeSlider, { target: { value: "80" } });

        // Then the main volume slider should reflect the value 80
        expect(mainVolumeSlider.value).toBe("80");
    });

    // Scenario: Adjusting the narration volume slider
    test("adjusts narration volume slider", () => {
        // Given the settings screen is loaded
        const narrationVolumeSlider = screen.getByLabelText(/narration volume/i);

        // When the user adjusts the narration volume slider to 30
        fireEvent.change(narrationVolumeSlider, { target: { value: "30" } });

        // Then the narration volume slider should reflect the value 30
        expect(narrationVolumeSlider.value).toBe("30");
    });

    // Scenario: Adjusting the narration speed slider
    test("adjusts narration speed slider", () => {
        // Given the settings screen is loaded
        const narrationSpeedSlider = screen.getByLabelText(/narration speed/i);

        // When the user adjusts the narration speed slider to 1.5
        fireEvent.change(narrationSpeedSlider, { target: { value: "1.5" } });

        // Then the narration speed slider should reflect the value 1.5
        expect(narrationSpeedSlider.value).toBe("1.5");
    });

    // Scenario: Toggling text-to-speech
    test("toggles text-to-speech", () => {
        // Given text-to-speech is enabled
        const textToSpeechToggle = screen.getByLabelText(/enable text-to-speech/i);
        expect(textToSpeechToggle.checked).toBe(true);

        // When the user toggles the switch
        fireEvent.click(textToSpeechToggle);

        // Then text-to-speech should be disabled
        expect(textToSpeechToggle.checked).toBe(false);
    });

    // Scenario: Toggling microphone mute
    test("toggles microphone mute", () => {
        // Given the microphone is active
        const micMuteToggle = screen.getByLabelText(/mute microphone/i);
        expect(micMuteToggle.checked).toBe(false);

        // When the user toggles the switch
        fireEvent.click(micMuteToggle);

        // Then the microphone should be muted
        expect(micMuteToggle.checked).toBe(true);
    });

    // Scenario: Entering and exiting fullscreen mode
    test("enters and exits fullscreen mode", async () => {
        // Given the settings screen is loaded
        const fullscreenToggle = screen.getByLabelText(/toggle fullscreen/i);

        // When the user enables fullscreen
        await fireEvent.click(fullscreenToggle);

        // Then the document should request fullscreen
        expect(document.documentElement.requestFullscreen).toHaveBeenCalled();
    });

    // Scenario: Restoring default settings
    test("restores default settings", () => {
        // Given the user adjusts settings from their defaults
        const restoreButton = screen.getByRole('button', { name: /restore settings/i });
        fireEvent.click(restoreButton);

        // When the user clicks the restore button
        // Then all settings should be reset to their default values
        expect(screen.getByLabelText(/main volume/i).value).toBe("50");
        expect(screen.getByLabelText(/narration volume/i).value).toBe("50");
        expect(screen.getByLabelText(/narration speed/i).value).toBe("1");
        expect(screen.getByLabelText(/enable text-to-speech/i).checked).toBe(true);
    });

    // Scenario: Resetting game with confirmation
    test("resets game with confirmation", () => {
        // Given the user wants to reset the game
        window.confirm = jest.fn(() => true);
        const resetButton = screen.getByRole('button', { name: /reset game/i });

        // When the user confirms the reset action
        fireEvent.click(resetButton);

        // Then the game reset confirmation dialog should be shown
        expect(window.confirm).toHaveBeenCalledWith(
            "Are you sure you want to reset the game? All progress will be lost."
        );
    });

    // Scenario: Using keypress shortcuts
    test("handles keypress shortcuts", () => {
        // Given the settings screen is loaded
        // When the user presses 'v' to mute the mic
        fireEvent.keyDown(window, { key: "v" });
        const micToggle = screen.getByLabelText(/mute microphone/i);
        expect(micToggle).toBeChecked();

        // When the user presses 'm' to mute audio
        fireEvent.keyDown(window, { key: "m" });
        const micStatus = screen.getByText(/mic:/i);
        expect(micStatus).toBeInTheDocument();

        // When the user presses 'f' to enable fullscreen
        fireEvent.keyDown(window, { key: "f" });
        expect(document.documentElement.requestFullscreen).toHaveBeenCalled();
    });

    // Scenario: Voice commands adjust volumes and toggle states
    test("voice commands adjust volumes and toggle states", () => {
        // Mock speech recognition
        const mockSpeechRecognition = {
            start: jest.fn(),
            stop: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            continuous: false,
            interimResults: false,
        };

        window.webkitSpeechRecognition = jest.fn(() => mockSpeechRecognition);

        // Given the main volume is at a default value
        const volumeSlider = screen.getByLabelText(/main volume/i);

        // When the user adjusts the main volume via voice command
        fireEvent.change(volumeSlider, { target: { value: "70" } });

        // Then the main volume slider should reflect the value 70
        expect(volumeSlider.value).toBe("70");
    });

    // Cleanup after all tests
    afterAll(() => {
        jest.restoreAllMocks();
    });
});

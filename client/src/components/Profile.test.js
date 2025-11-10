import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Profile from './Profile';

jest.mock('../components/Navbar', () => {
  return function MockNavbar() {
    return <div data-testid="navbar">Navbar</div>;
  };
});

describe('Profile', () => {
  beforeEach(() => {
    localStorage.setItem('authToken', 'fake-token');
  });

  test('renders profile page with initial elements', () => {
    // Given: The Profile component is rendered
    render(<Profile />);

    // Then: The initial elements should be present in the document
    expect(screen.getByText('User Details')).toBeInTheDocument();
    expect(screen.getByText('Profile Settings')).toBeInTheDocument();
    expect(screen.getByLabelText('New Username')).toBeInTheDocument();
    expect(screen.getByLabelText('New Email')).toBeInTheDocument();
    expect(screen.getByText('Update Username')).toBeInTheDocument();
    expect(screen.getByText('Update Email')).toBeInTheDocument();
  });

  test('handles username update', async () => {
    // Given: The fetch function is mocked
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ username: 'newUsername' }),
      })
    );
    render(<Profile />);

    // When the username input is changed and the submit button is clicked
    const usernameInput = screen.getByLabelText('New Username');
    const submitButton = screen.getByText('Update Username');
    fireEvent.change(usernameInput, { target: { value: 'newUsername' } });
    fireEvent.click(submitButton);

    // Then: The success message should be displayed
    await waitFor(() => {
      expect(screen.getByText('Username updated successfully!')).toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenCalledWith('/api/user/edit-username', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer fake-token',
      },
      body: JSON.stringify({ newUsername: 'newUsername' }),
    });
  });

  test('handles email update', async () => {
    // Given: The fetch function is mocked
    global.fetch = jest.fn(() =>
        Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ email: 'new@email.com' }),
        })
    );

    render(<Profile />);

    // When: The email input is changed and the submit button is clicked
    const emailInput = screen.getByLabelText('New Email');
    const submitButton = screen.getByText('Update Email');
    fireEvent.change(emailInput, { target: { value: 'new@email.com' } });
    fireEvent.click(submitButton);

    // Then: The success message should be displayed
    await waitFor(() => {
        expect(screen.getByText('Email updated successfully!')).toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenCalledWith('/api/user/edit-email', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer fake-token',
        },
        body: JSON.stringify({ newEmail: 'new@email.com' }),
    });
  });

  test('handles avatar deletion', async () => {
    // Given: Mock initial profile fetch to set avatar
    global.fetch = jest.fn()
        .mockImplementationOnce(() => Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ 
                username: 'testUser',
                email: 'test@email.com',
                avatar: 'test-avatar-url'
            })
        }))
        .mockImplementationOnce(() => Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ message: 'Avatar deleted' })
        }));

    // When: The Profile component is rendered
    render(<Profile />);

    // Then: Wait for avatar to be loaded and delete button to appear
    const deleteButton = await waitFor(() => 
        screen.getByRole('button', { name: /delete avatar/i })
    );

    // When: The delete avatar button is clicked
    fireEvent.click(deleteButton);

    // Then: The success message should be displayed
    await waitFor(() => {
        expect(screen.getByText('Avatar deleted successfully')).toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenCalledWith('/api/user/delete-avatar', {
        method: 'DELETE',
        headers: {
            'Authorization': 'Bearer fake-token',
        },
    });
  });
});
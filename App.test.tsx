import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App Component', () => {
  it('renders the main title', () => {
    render(<App />);
    // Check for the main title using a flexible regex to match the split text
    expect(screen.getByText(/MUSE & MAKEUP/i)).toBeDefined();
  });

  it('renders the upload section initially', () => {
    render(<App />);
    expect(screen.getByText(/Deine Bilder/i)).toBeDefined();
  });
});

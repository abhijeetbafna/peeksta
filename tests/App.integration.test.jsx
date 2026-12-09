import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../src/App.jsx';

describe('App Integration Flows', () => {
  it('renders the upload workspace when autoDemo is false', () => {
    render(<App autoDemo={false} onBackToLanding={() => {}} />);
    expect(screen.getAllByText(/Peeksta/i).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /demo/i }).length).toBeGreaterThan(0);
  });

  it('loads demo dataset when clicking Demo and enables navigation', async () => {
    render(<App autoDemo={false} onBackToLanding={() => {}} />);
    const demoBtn = screen.getAllByRole('button', { name: /demo/i })[0];
    fireEvent.click(demoBtn);

    expect(await screen.findByRole('button', { name: /Dashboard/i })).toBeInTheDocument();
  });

  it('renders sidebar navigation items', () => {
    render(<App autoDemo={true} onBackToLanding={() => {}} />);
    expect(screen.getByRole('button', { name: /Dashboard/i })).toBeInTheDocument();
  });
});

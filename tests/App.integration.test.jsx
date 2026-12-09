import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../src/App.jsx';

describe('App Integration Flows', () => {
  it('renders the upload workspace when initialDemo is false', () => {
    render(<App initialDemo={false} onBackToLanding={() => {}} />);
    expect(screen.getAllByText(/Peeksta/i).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /demo/i }).length).toBeGreaterThan(0);
  });

  it('loads demo dataset when initialDemo is true and shows Workspace Overview', async () => {
    render(<App initialDemo={true} onBackToLanding={() => {}} />);
    expect(await screen.findByText(/Workspace Overview/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Dashboard/i })).toBeInTheDocument();
  });

  it('opens in-app Privacy, Terms & Security modal from workspace sidebar', async () => {
    render(<App initialDemo={true} onBackToLanding={() => {}} />);
    const policyBtn = screen.getByRole('button', { name: /Privacy, Terms & Security/i });
    fireEvent.click(policyBtn);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/100% Client-Side Architecture/i)).toBeInTheDocument();
  });
});

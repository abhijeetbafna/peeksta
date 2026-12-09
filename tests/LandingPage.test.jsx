import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LandingPage from '../src/LandingPage.jsx';

describe('LandingPage', () => {
  it('renders accessible landmarks, headline, and primary CTAs', () => {
    render(<LandingPage onEnter={() => {}} onDemo={() => {}} />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('triggers onDemo when clicking the demo CTA', () => {
    const onDemo = vi.fn();
    render(<LandingPage onEnter={() => {}} onDemo={onDemo} />);

    const demoButtons = screen.getAllByRole('button', { name: /demo/i });
    expect(demoButtons.length).toBeGreaterThan(0);
    fireEvent.click(demoButtons[0]);
    expect(onDemo).toHaveBeenCalledTimes(1);
  });

  it('triggers onEnter when clicking Open Workspace or Upload CTA', () => {
    const onEnter = vi.fn();
    render(<LandingPage onEnter={onEnter} onDemo={() => {}} />);

    const launchButtons = screen.getAllByRole('button', { name: /open workspace|upload/i });
    expect(launchButtons.length).toBeGreaterThan(0);
    fireEvent.click(launchButtons[0]);
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it('opens in-app Privacy, Terms, and Security modal with detailed sections', () => {
    render(<LandingPage onEnter={() => {}} onDemo={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: /^Privacy Policy$/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/100% Client-Side Architecture/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Terms of Service/i }));
    expect(screen.getByText(/No Credentials & No Automation/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Security Policy/i }));
    expect(screen.getByText(/Vulnerability Disclosure/i)).toBeInTheDocument();
  });

  it('switches interactive hero preview tabs between Audience, DMs, and Security', () => {
    render(<LandingPage onEnter={() => {}} onDemo={() => {}} />);

    expect(screen.getByText('Mutual Connections')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'DMs' }));
    expect(screen.getByText('Top Thread Messages')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Security' }));
    expect(screen.getByText('Privacy Health')).toBeInTheDocument();
  });
});

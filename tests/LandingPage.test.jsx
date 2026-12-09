import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LandingPage from '../src/LandingPage.jsx';

describe('LandingPage', () => {
  it('renders accessible landmarks, headline, and primary CTAs', () => {
    render(<LandingPage onEnterApp={() => {}} onLoadDemo={() => {}} />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('triggers onLoadDemo when clicking the demo CTA', () => {
    const onLoadDemo = vi.fn();
    render(<LandingPage onEnterApp={() => {}} onLoadDemo={onLoadDemo} />);

    const demoButtons = screen.getAllByRole('button', { name: /demo/i });
    expect(demoButtons.length).toBeGreaterThan(0);
    fireEvent.click(demoButtons[0]);
    expect(onLoadDemo).toHaveBeenCalledTimes(1);
  });

  it('triggers onEnterApp when clicking the launch/upload CTA', () => {
    const onEnterApp = vi.fn();
    render(<LandingPage onEnterApp={onEnterApp} onLoadDemo={() => {}} />);

    const launchButtons = screen.getAllByRole('button', { name: /open workspace|get started|upload/i });
    expect(launchButtons.length).toBeGreaterThan(0);
    fireEvent.click(launchButtons[0]);
    expect(onEnterApp).toHaveBeenCalledTimes(1);
  });
});

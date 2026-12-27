/* ==========================================================================
   PEEKSTA THEME CONSTANTS (Synchronized with src/theme/tokens.css)
   ========================================================================== */

export const CHART_COLORS = {
  mutuals: '#4A154B',
  nonFollowers: '#BE123C',
  fans: '#1D4ED8',
  success: '#0F766E',
  warning: '#B45309',
  neutralTrack: 'rgba(28, 25, 23, 0.08)',
  barFill: '#4A154B',
  barMuted: '#D6CFC4'
};

export const CHAT_RECAP_THEMES = {
  aubergine: {
    id: 'aubergine',
    name: 'Aubergine Classic',
    bg: 'linear-gradient(155deg, #3A103B 0%, #4A154B 50%, #611F69 100%)',
    gradientStops: ['#3A103B', '#4A154B', '#611F69'],
    cardBg: 'rgba(255, 255, 255, 0.10)',
    accent: '#F5ECF7',
    text: '#FFFFFF',
    subText: 'rgba(255, 255, 255, 0.82)'
  },
  charcoal: {
    id: 'charcoal',
    name: 'Editorial Ink',
    bg: 'linear-gradient(155deg, #141218 0%, #1C1917 50%, #292524 100%)',
    gradientStops: ['#141218', '#1C1917', '#292524'],
    cardBg: 'rgba(255, 255, 255, 0.08)',
    accent: '#E9D5FF',
    text: '#FAF9F6',
    subText: 'rgba(250, 249, 246, 0.72)'
  },
  terracotta: {
    id: 'terracotta',
    name: 'Warm Terracotta',
    bg: 'linear-gradient(155deg, #7C2D12 0%, #9A3412 52%, #B45309 100%)',
    gradientStops: ['#7C2D12', '#9A3412', '#B45309'],
    cardBg: 'rgba(28, 25, 23, 0.28)',
    accent: '#FDE68A',
    text: '#FFFFFF',
    subText: 'rgba(255, 255, 255, 0.85)'
  },
  forest: {
    id: 'forest',
    name: 'Deep Forest',
    bg: 'linear-gradient(155deg, #064E3B 0%, #0F766E 55%, #115E59 100%)',
    gradientStops: ['#064E3B', '#0F766E', '#115E59'],
    cardBg: 'rgba(0, 0, 0, 0.26)',
    accent: '#99F6E4',
    text: '#FFFFFF',
    subText: 'rgba(255, 255, 255, 0.84)'
  }
};

export const ANALYTICS_BADGE_ICONS = {
  moon: 'moon',
  film: 'film',
  speed: 'clock',
  streak: 'calendar',
  mic: 'mic',
  book: 'book',
  users: 'users'
};

export const SECURITY_GRADE_STYLES = {
  'A+': {
    color: 'var(--status-success)',
    bg: 'var(--status-success-soft)',
    border: 'var(--status-success-border)'
  },
  A: {
    color: 'var(--status-success)',
    bg: 'var(--status-success-soft)',
    border: 'var(--status-success-border)'
  },
  B: {
    color: 'var(--status-warning)',
    bg: 'var(--status-warning-soft)',
    border: 'var(--status-warning-border)'
  },
  C: {
    color: 'var(--status-danger)',
    bg: 'var(--status-danger-soft)',
    border: 'var(--status-danger-border)'
  },
  D: {
    color: 'var(--status-danger)',
    bg: 'var(--status-danger-soft)',
    border: 'var(--status-danger-border)'
  }
};

export function Badge({
  tone = 'neutral',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  return (
    <span
      className={`pk-badge pk-badge-${tone} pk-badge-${size} ${className}`.trim()}
      {...rest}
    >
      {children}
    </span>
  );
}

export default Badge;

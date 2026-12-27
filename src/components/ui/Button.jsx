import { forwardRef } from 'react';

export const Button = forwardRef(function Button(
  {
    variant = 'secondary',
    size = 'md',
    type = 'button',
    className = '',
    children,
    ...rest
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`pk-btn pk-btn-${variant} pk-btn-${size} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
});

export default Button;

export function Card({ className = '', children, ...rest }) {
  return (
    <div className={`pk-card ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children, ...rest }) {
  return (
    <div className={`pk-card-header ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export function CardBody({ className = '', children, ...rest }) {
  return (
    <div className={`pk-card-body ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export default Card;

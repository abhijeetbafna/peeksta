export function EmptyState({
  icon,
  title,
  description,
  action,
  className = ''
}) {
  return (
    <div className={`pk-empty-state ${className}`.trim()}>
      {icon ? <div className="pk-empty-icon">{icon}</div> : null}
      {title ? <h3 className="pk-empty-title">{title}</h3> : null}
      {description ? <p className="pk-empty-desc">{description}</p> : null}
      {action ? <div className="pk-empty-action">{action}</div> : null}
    </div>
  );
}

export default EmptyState;

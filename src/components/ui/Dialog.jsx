import * as DialogPrimitive from '@radix-ui/react-dialog';
import { IconClose } from '../../icons';

export function Modal({
  isOpen,
  open,
  onClose,
  onOpenChange,
  maxWidth = '640px',
  chatTheme,
  ariaLabel,
  className = '',
  contentStyle = {},
  children
}) {
  const resolvedOpen = typeof open === 'boolean' ? open : Boolean(isOpen);

  const handleOpenChange = (nextOpen) => {
    if (onOpenChange) onOpenChange(nextOpen);
    if (!nextOpen && onClose) onClose();
  };

  return (
    <DialogPrimitive.Root open={resolvedOpen} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className="pk-dialog-overlay"
          data-chat-theme={chatTheme || undefined}
        />
        <DialogPrimitive.Content
          className={`pk-dialog-content ${className}`.trim()}
          data-chat-theme={chatTheme || undefined}
          aria-label={ariaLabel}
          aria-describedby={undefined}
          style={{ maxWidth, ...contentStyle }}
        >
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function ModalHeader({
  title,
  subtitle,
  icon,
  onClose,
  closeLabel = 'Close dialog',
  actions,
  className = '',
  children
}) {
  return (
    <div className={`pk-dialog-header ${className}`.trim()}>
      <div className="pk-dialog-title-wrap">
        {icon ? <div className="pk-dialog-icon">{icon}</div> : null}
        <div className="pk-dialog-titles">
          {title ? (
            <DialogPrimitive.Title className="pk-dialog-title">
              {title}
            </DialogPrimitive.Title>
          ) : null}
          {subtitle ? (
            <DialogPrimitive.Description className="pk-dialog-subtitle">
              {subtitle}
            </DialogPrimitive.Description>
          ) : null}
          {children}
        </div>
      </div>
      <div className="pk-dialog-header-right">
        {actions}
        {onClose ? (
          <DialogPrimitive.Close asChild>
            <button
              type="button"
              className="pk-dialog-close"
              aria-label={closeLabel}
              onClick={onClose}
            >
              <IconClose size={16} />
            </button>
          </DialogPrimitive.Close>
        ) : (
          <DialogPrimitive.Close asChild>
            <button
              type="button"
              className="pk-dialog-close"
              aria-label={closeLabel}
            >
              <IconClose size={16} />
            </button>
          </DialogPrimitive.Close>
        )}
      </div>
    </div>
  );
}

export function ModalBody({ className = '', style = {}, children }) {
  return (
    <div className={`pk-dialog-body ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}

export function ModalFooter({ className = '', style = {}, children }) {
  return (
    <div className={`pk-dialog-footer ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}

export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
export const DialogClose = DialogPrimitive.Close;

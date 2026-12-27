import { Modal, ModalHeader, ModalBody, ModalFooter } from './Dialog';
import { Button } from './Button';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  description = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  chatTheme
}) {
  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    if (onClose) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="440px"
      chatTheme={chatTheme}
      ariaLabel={title}
    >
      <ModalHeader title={title} onClose={onClose} />
      <ModalBody>
        <p className="pk-confirm-desc">{description}</p>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" size="md" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button variant={variant} size="md" onClick={handleConfirm}>
          {confirmLabel}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

export default ConfirmDialog;

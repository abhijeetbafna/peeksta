import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from './Dialog';
import { Button } from './Button';

function PromptDialogForm({
  onClose,
  onSubmit,
  label,
  placeholder,
  defaultValue,
  confirmLabel,
  cancelLabel
}) {
  const [value, setValue] = useState(defaultValue || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    if (onSubmit) onSubmit(trimmed);
    if (onClose) onClose();
  };

  return (
    <form onSubmit={handleSubmit}>
      <ModalBody>
        <div className="pk-field">
          {label ? (
            <label className="pk-field-label" htmlFor="pk-prompt-input">
              {label}
            </label>
          ) : null}
          <input
            id="pk-prompt-input"
            type="text"
            className="pk-input"
            value={value}
            placeholder={placeholder}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
          />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" size="md" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button type="submit" variant="primary" size="md" disabled={!value.trim()}>
          {confirmLabel}
        </Button>
      </ModalFooter>
    </form>
  );
}

export function PromptDialog({
  isOpen,
  onClose,
  onSubmit,
  title = 'Enter Details',
  description = '',
  label = 'Label',
  placeholder = '',
  defaultValue = '',
  confirmLabel = 'Save',
  cancelLabel = 'Cancel',
  chatTheme
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="460px"
      chatTheme={chatTheme}
      ariaLabel={title}
    >
      <ModalHeader title={title} subtitle={description} onClose={onClose} />
      {isOpen ? (
        <PromptDialogForm
          key={`${defaultValue}`}
          onClose={onClose}
          onSubmit={onSubmit}
          label={label}
          placeholder={placeholder}
          defaultValue={defaultValue}
          confirmLabel={confirmLabel}
          cancelLabel={cancelLabel}
        />
      ) : null}
    </Modal>
  );
}

export default PromptDialog;

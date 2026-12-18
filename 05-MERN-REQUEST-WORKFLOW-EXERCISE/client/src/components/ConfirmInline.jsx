const ConfirmInline = ({
  prompt,
  onConfirm,
  onCancel,
  disabled = false,
  confirmLabel = "Yes",
  cancelLabel = "No",
  danger = false,
}) => {
  return (
    <div className="confirm-inline">
      <span className="confirm-prompt">{prompt}</span>
      <div className="confirm-actions">
        <button
          type="button"
          className={danger ? "btn btn-danger" : "btn btn-primary"}
          onClick={onConfirm}
          disabled={disabled}
        >
          {confirmLabel}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={disabled}
        >
          {cancelLabel}
        </button>
      </div>
    </div>
  );
};

export default ConfirmInline;

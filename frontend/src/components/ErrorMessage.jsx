export default function ErrorMessage({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="alert alert-danger d-flex justify-content-between align-items-start" role="alert">
      <span><i className="bi bi-exclamation-triangle me-2" />{message}</span>
      {onClose && <button type="button" className="btn-close" onClick={onClose} />}
    </div>
  );
}

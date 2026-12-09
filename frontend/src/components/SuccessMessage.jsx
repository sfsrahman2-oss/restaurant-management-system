export default function SuccessMessage({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="alert alert-success d-flex justify-content-between align-items-start" role="alert">
      <span><i className="bi bi-check-circle me-2" />{message}</span>
      {onClose && <button type="button" className="btn-close" onClick={onClose} />}
    </div>
  );
}

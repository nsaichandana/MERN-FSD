const Message = ({ type = "info", message, errors = [] }) => {
  if (!message && errors.length === 0) return null;

  return (
    <div className={`alert alert-${type}`} role="alert">
      {message && <p className="alert-title">{message}</p>}
      {errors.length > 0 && (
        <ul className="alert-list">
          {errors.map((err, idx) => (
            <li key={idx}>{err}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Message;

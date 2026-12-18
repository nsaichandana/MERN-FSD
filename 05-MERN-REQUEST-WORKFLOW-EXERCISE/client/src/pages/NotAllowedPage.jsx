import { Link } from "react-router";

const NotAllowedPage = () => {
  return (
    <div className="container narrow">
      <div className="card">
        <h1>Not allowed</h1>
        <p>You do not have permission to view this page.</p>
        <Link to="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotAllowedPage;
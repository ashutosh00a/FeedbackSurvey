export const WelcomeScreen = ({ onStart }) => (
  <div className="d-flex flex-column align-items-center justify-content-center text-center p-4">
    <h1 className="display-4 fw-bolder text-primary mb-3">Welcome!</h1>
    <p className="lead text-secondary mb-5">
      Thank you for shopping with us. Please take a moment to answer 5 quick questions to help us improve your experience.
    </p>
    <button
      onClick={onStart}
      className="btn btn-primary btn-custom shadow-lg"
    >
      Start Survey
    </button>
  </div>
);
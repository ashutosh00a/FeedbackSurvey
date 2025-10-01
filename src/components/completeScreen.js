export const CompleteScreen = ({ onRestart }) => (
    <div className="d-flex flex-column align-items-center justify-content-center text-center p-4">
        <svg className="bi text-success mb-4" width="60" height="60" fill="currentColor" stroke="currentColor" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.423 5.384 7.33a.75.75 0 1 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"></path>
        </svg>
        <h1 className="display-3 fw-bolder text-success mb-4">Thank You!</h1>
        <p className="h3 text-secondary mb-5 mx-auto">
            Your valuable feedback has been recorded. We appreciate your time!
        </p>
        <button
            onClick={onRestart}
            className="btn btn-primary btn-custom shadow-lg"
        >
            Start Another Survey
        </button>
    </div>
);
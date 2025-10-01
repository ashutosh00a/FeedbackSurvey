export const TextInput = ({ question, currentAnswer, onAnswerChange }) => {
    const handleChange = (e) => onAnswerChange(question.id, e.target.value);

    return (
        <textarea
            value={currentAnswer || ''}
            onChange={handleChange}
            placeholder="Type your feedback here..."
            rows={5}
            className="form-control form-control-lg mt-3"
        />
    );
};
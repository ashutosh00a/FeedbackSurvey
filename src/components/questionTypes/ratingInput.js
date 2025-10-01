const RatingButton = ({ value, isSelected, onClick, max }) => {
    const colorClass = isSelected ? 'active' : 'btn-light';

    return (
        <button
            onClick={() => onClick(value)}
            className={`rating-btn btn ${colorClass}`}
            aria-label={`Rate ${value} out of ${max}`}
        >
            {value}
        </button>
    );
};

export const RatingInput = ({ question, currentAnswer, onAnswerChange }) => {
    const max = question.max;
    const min = question.min;
    const range = Array.from({ length: max - min + 1 }, (_, i) => i + min);

    return (
        <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
            {range.map(value => (
                <RatingButton
                    key={value}
                    value={value}
                    max={max}
                    isSelected={currentAnswer === value}
                    onClick={(v) => onAnswerChange(question.id, v)}
                />
            ))}
            <div className="w-100 text-center mt-3 d-flex justify-content-between text-muted small">
                <span className="p-2">{min}: Not Satisfied / Poor</span>
                <span className="p-2">{max}: Very Satisfied / Excellent</span>
            </div>
        </div>
    );
};
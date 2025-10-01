import React  from "react";

export const Navigation = ({ 
  currentQIndex, 
  currentAnswer, 
  isLastQuestion,
  handleNext, 
  handlePrevious, 
  handleSkip, 
  handleSubmit,
  currentQuestion, 
}) => {
  
  const isAnswered = !!currentAnswer && currentAnswer.toString().trim() !== '';
  const isOptionalTextQuestion = currentQuestion && currentQuestion.type === 'text';
  const isSubmitEnabled = isAnswered || (isLastQuestion && isOptionalTextQuestion);
  const buttonClass = (isEnabled, type = 'next') => {
    const base = "btn btn-custom";
    if (!isEnabled) {
      return `${base} btn-secondary disabled`;
    }

    if (type === 'submit') {
      return `${base} btn-success`;
    }
    
    if (type === 'skip') {
      return `${base} btn-warning text-dark`;
    }

    if (type === 'prev') {
      return `${base} btn-outline-primary`;
    }

    return `${base} btn-primary`;
  };

  return (
    <div className="d-flex flex-column flex-sm-row justify-content-between gap-3 mt-4 pt-3 border-top">
      <button 
        onClick={handlePrevious} 
        disabled={currentQIndex === 0}
        className={buttonClass(currentQIndex > 0, 'prev')}
      >
        &larr; Previous Question
      </button>

      <div className="d-flex gap-3 w-100 w-sm-auto">
        {/* Skip button is displayed if the current question is not answered AND it's not the last question */}
        {!isAnswered && !isLastQuestion && (
          <button 
            onClick={handleSkip} 
            className={buttonClass(true, 'skip')}
            aria-label="Skip to the next question without answering"
          >
            Skip
          </button>
        )}

        {isLastQuestion ? (
          <button 
            onClick={handleSubmit} 
            disabled={!isSubmitEnabled}
            className={buttonClass(isSubmitEnabled, 'submit')}
          >
            Submit Feedback
          </button>
        ) : (
          <button 
            onClick={handleNext} 
            disabled={!isAnswered}
            className={buttonClass(isAnswered, 'next')}
          >
            Next Question &rarr;
          </button>
        )}
      </div>
    </div>
  );
};
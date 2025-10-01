import React from "react";
import { RatingInput } from "./questionTypes/ratingInput";
import { TextInput } from "./questionTypes/textInput";

export const QuestionDisplay = ({ question, currentAnswer, onAnswerChange }) => {
    
  const renderInput = () => {
    const props = { question, currentAnswer, onAnswerChange };
    
    switch (question.type) {
      case 'rating':
        return <RatingInput {...props} />;
      case 'text':
        return <TextInput {...props} />;
      default:
        return <p className="text-danger mt-3">Unsupported question type: {question.type}</p>;
    }
  };

  return (
    <div className="min-height-content d-flex flex-column justify-content-start">
      <h2 className="h3 fw-semibold text-dark mb-4 text-center">
        {question.text}
      </h2>
      {renderInput()}
    </div>
  );
};
import { useState, useCallback } from 'react';
import { QUESTIONS } from '../data/questions';

const generateSessionId = () =>
  `session_${new Date().getTime()}_${Math.random().toString(16).slice(2)}`;

export const useSurveyLogic = () => {
  const [isStarted, setIsStarted] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sessionId, setSessionId] = useState(null);

  const totalQuestions = QUESTIONS.length;
  const currentQuestion = QUESTIONS[currentQIndex];
  const isLastQuestion = currentQIndex === totalQuestions - 1;
  const isComplete = currentQIndex >= totalQuestions;

  const handleStartSurvey = () => {
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    setAnswers({});
    setCurrentQIndex(0);
    setIsStarted(true);
  };

  const handleAnswerChange = useCallback((questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        questionId,
        answer: value,
        timestamp: new Date().toISOString(),
        sessionId,
      },
    }));
  }, [sessionId]);

  const handleNext = () => {
    if (currentQIndex < totalQuestions) {
      setCurrentQIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex(prev => prev - 1);
    }
  };

  const handleSkip = handleNext;

  const handleSubmit = async () => {
    console.log("Submitting data to API...");

    const submissionData = {
      sessionId: sessionId,
      answers: answers,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.statusText}`);
      }

      console.log("Survey data successfully saved to SQLite.");

    } catch (error) {
      console.error("Submission failed:", error);
      alert("Submission failed. Check the console for details.");
      return;
    }

    // Show completion screen by moving index past the last question
    setCurrentQIndex(QUESTIONS.length);
  };


  return {
    isStarted,
    isComplete,
    currentQIndex,
    totalQuestions,
    currentQuestion,
    currentAnswer: answers[currentQuestion?.id]?.answer || '',
    isLastQuestion,
    sessionId,
    handleStartSurvey,
    handleAnswerChange,
    handleNext,
    handlePrevious,
    handleSkip,
    handleSubmit,
  };
};
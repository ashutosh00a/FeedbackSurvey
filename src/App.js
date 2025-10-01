import React from "react";
import { useSurveyLogic } from "./hooks/userSurveyLogic";
import { WelcomeScreen } from "./components/welcomeScreen";
import { CompleteScreen } from "./components/completeScreen";
import { QuestionDisplay } from "./components/questionDisplay";
import { Navigation } from "./components/navigation";

const App = () => {
  const {
    isStarted,
    isComplete,
    currentQIndex,
    totalQuestions,
    handleStartSurvey,
    handleSubmit,
    ...surveyProps
  } = useSurveyLogic();

  const progressText = `${Math.min(currentQIndex + 1, totalQuestions)}/${totalQuestions}`;
  const progressPercentage = totalQuestions > 0 ? ((currentQIndex) / totalQuestions) * 100 : 0;

  return (
    <div className="w-100">
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8 col-xl-7">
            <div className="bg-white p-4 p-sm-5 survey-card">

              {!isStarted && <WelcomeScreen onStart={handleStartSurvey} />}

              {isComplete && <CompleteScreen onRestart={handleStartSurvey} />}

              {isStarted && !isComplete && (
                <div className="d-flex flex-column">

                  {/* Progress Bar and Number */}
                  <div className="mb-4 d-flex justify-content-between align-items-center">
                    <span className="lead fw-medium text-primary">
                      Question {progressText}
                    </span>
                    <div className="flex-grow-1 mx-3">
                      <div className="progress" style={{ height: '0.625rem' }}>
                        <div
                          className="progress-bar bg-primary"
                          role="progressbar"
                          style={{ width: `${progressPercentage}%` }}
                          aria-valuenow={progressPercentage}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Question and Input Area */}
                  <QuestionDisplay
                    key={surveyProps.currentQuestion.id}
                    question={surveyProps.currentQuestion}
                    currentAnswer={surveyProps.currentAnswer}
                    onAnswerChange={surveyProps.handleAnswerChange}
                  />

                  {/* Navigation Buttons */}
                  <Navigation
                    {...surveyProps}
                    currentQuestion={surveyProps.currentQuestion}
                    totalQuestions={totalQuestions}
                    handleSubmit={handleSubmit}
                  />

                  {/* Session Identifier for admin tracking */}
                  <p className="mt-4 text-center text-muted small">
                    Session ID: {surveyProps.sessionId || 'N/A'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
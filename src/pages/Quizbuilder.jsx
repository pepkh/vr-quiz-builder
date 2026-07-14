import React, { useEffect, useMemo, useState } from "react";

const questionTypes = [
  "MCQ",
  "MMCQ",
  "IDENTIFICATION",
  "MULTIPLE_IDENTIFICATION",
  "ORDERING",
];

const jsonTypeToUiType = {
  Choice: "MCQ",
  MultipleChoice: "MMCQ",
  Identification: "IDENTIFICATION",
  MultipleIdentification: "MULTIPLE_IDENTIFICATION",
  Order: "ORDERING",
};

const uiTypeToJsonType = {
  MCQ: "Choice",
  MMCQ: "MultipleChoice",
  IDENTIFICATION: "Identification",
  MULTIPLE_IDENTIFICATION: "MultipleIdentification",
  ORDERING: "Order",
};

const singleAnswerTypes = ["MCQ", "IDENTIFICATION"];

const starterQuestions = [
  {
    id: "q1",
    type: "MCQ",
    prompt: "What should you do before entering the virtual lab?",
    points: 1,
    options: [
      {
        id: "a",
        text: "Start interacting immediately",
        isCorrect: false,
      },
      {
        id: "b",
        text: "Read the safety instructions",
        isCorrect: true,
      },
      {
        id: "c",
        text: "Ignore the tutorial",
        isCorrect: false,
      },
    ],
    orderingItems: [
      "Read the instructions",
      "Enter the virtual lab",
      "Complete the activity",
    ],
    feedbackCorrect: "Correct.",
    feedbackIncorrect: "Not quite. Try again.",
  },
];

function makeQuestion(index) {
  return {
    id: `q${index}`,
    type: "MCQ",
    prompt: "",
    points: 1,
    options: [
      {
        id: "a",
        text: "",
        isCorrect: true,
      },
      {
        id: "b",
        text: "",
        isCorrect: false,
      },
    ],
    orderingItems: ["First step", "Second step"],
    feedbackCorrect: "",
    feedbackIncorrect: "",
  };
}

function getQuestionTypeLabel(type) {
  const labels = {
    MCQ: "MCQ — one correct answer",
    MMCQ: "MMCQ — multiple correct answers",
    IDENTIFICATION: "Identification — one correct answer",
    MULTIPLE_IDENTIFICATION:
      "Multiple Identification — multiple correct answers",
    ORDERING: "Ordering",
  };

  return labels[type] ?? type;
}

export default function QuizBuilder() {
  const [quizId, setQuizId] = useState(1);
  const [quizTitle, setQuizTitle] = useState("VR Quiz");
  const [level, setLevel] = useState("DefaultLevel");
  const [questions, setQuestions] = useState(starterQuestions);
  const [activeIndex, setActiveIndex] = useState(0);

  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [importErrors, setImportErrors] = useState([]);
  const [copyMessage, setCopyMessage] = useState("");

  const activeQuestion = questions[activeIndex];

  const quizJson = useMemo(() => {
    return {
      ID: quizId,
      Level: level,
      Name: quizTitle,
      Questions: questions.map((question, index) => {
        const base = {
          Number: index + 1,
          Type: uiTypeToJsonType[question.type],
          Prompt: question.prompt,
          Points: question.points,
          Feedback: {
            Correct: question.feedbackCorrect,
            Incorrect: question.feedbackIncorrect,
          },
        };

        if (question.type === "ORDERING") {
          return {
            ...base,
            Options: question.orderingItems.map((text, itemIndex) => ({
              Value: text,
              CorrectOrder: itemIndex,
            })),
          };
        }

        return {
          ...base,
          Options: question.options.map((option) => ({
            Value: option.text,
            IsCorrect: option.isCorrect,
          })),
        };
      }),
    };
  }, [quizId, quizTitle, level, questions]);

  const prettyJson = useMemo(
    () => JSON.stringify(quizJson, null, 2),
    [quizJson]
  );

  useEffect(() => {
    setJsonText(prettyJson);
    setJsonError("");
  }, [prettyJson]);

  function updateQuestion(field, value) {
    const updated = [...questions];

    updated[activeIndex] = {
      ...updated[activeIndex],
      [field]: value,
    };

    setQuestions(updated);
  }

  function updateType(type) {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
      type,
    };

    if (type === "ORDERING") {
      if (!question.orderingItems?.length) {
        question.orderingItems = ["First step", "Second step"];
      }
    } else {
      if (!question.options?.length) {
        question.options = [
          {
            id: "a",
            text: "",
            isCorrect: true,
          },
          {
            id: "b",
            text: "",
            isCorrect: false,
          },
        ];
      }

      if (singleAnswerTypes.includes(type)) {
        let foundCorrect = false;

        question.options = question.options.map((option) => {
          if (option.isCorrect && !foundCorrect) {
            foundCorrect = true;
            return option;
          }

          return {
            ...option,
            isCorrect: false,
          };
        });

        if (!foundCorrect && question.options[0]) {
          question.options[0] = {
            ...question.options[0],
            isCorrect: true,
          };
        }
      }
    }

    updated[activeIndex] = question;
    setQuestions(updated);
  }

  function addQuestion() {
    const updated = [
      ...questions,
      makeQuestion(questions.length + 1),
    ];

    setQuestions(updated);
    setActiveIndex(updated.length - 1);
  }

  function deleteQuestion() {
    if (questions.length === 1) {
      alert("The quiz must contain at least one question.");
      return;
    }

    const updated = questions.filter(
      (_, index) => index !== activeIndex
    );

    setQuestions(updated);
    setActiveIndex(Math.max(0, activeIndex - 1));
  }

  function updateOption(index, field, value) {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
    };
    const options = [...question.options];

    if (
      field === "isCorrect" &&
      value === true &&
      singleAnswerTypes.includes(question.type)
    ) {
      options.forEach((option) => {
        option.isCorrect = false;
      });
    }

    options[index] = {
      ...options[index],
      [field]: value,
    };

    question.options = options;
    updated[activeIndex] = question;

    setQuestions(updated);
  }

  function addOption() {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
    };

    const nextIndex = question.options.length;
    const nextLetter = String.fromCharCode(97 + nextIndex);

    question.options = [
      ...question.options,
      {
        id: nextLetter,
        text: "",
        isCorrect: false,
      },
    ];

    updated[activeIndex] = question;
    setQuestions(updated);
  }

  function removeOption(index) {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
    };

    if (question.options.length <= 2) {
      alert("A choice question must have at least two options.");
      return;
    }

    question.options = question.options.filter(
      (_, optionIndex) => optionIndex !== index
    );

    if (
      singleAnswerTypes.includes(question.type) &&
      !question.options.some((option) => option.isCorrect)
    ) {
      question.options[0] = {
        ...question.options[0],
        isCorrect: true,
      };
    }

    updated[activeIndex] = question;
    setQuestions(updated);
  }

  function updateOrderingItem(index, value) {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
    };
    const items = [...question.orderingItems];

    items[index] = value;
    question.orderingItems = items;
    updated[activeIndex] = question;

    setQuestions(updated);
  }

  function moveOrderingItem(index, direction) {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
    };
    const items = [...question.orderingItems];

    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= items.length) {
      return;
    }

    [items[index], items[nextIndex]] = [
      items[nextIndex],
      items[index],
    ];

    question.orderingItems = items;
    updated[activeIndex] = question;

    setQuestions(updated);
  }

  function addOrderingItem() {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
    };

    question.orderingItems = [
      ...question.orderingItems,
      "",
    ];

    updated[activeIndex] = question;
    setQuestions(updated);
  }

  function removeOrderingItem(index) {
    const updated = [...questions];
    const question = {
      ...updated[activeIndex],
    };

    if (question.orderingItems.length <= 2) {
      alert("An ordering question must have at least two items.");
      return;
    }

    question.orderingItems =
      question.orderingItems.filter(
        (_, itemIndex) => itemIndex !== index
      );

    updated[activeIndex] = question;
    setQuestions(updated);
  }

  function validateImportedQuiz(data) {
    const errors = [];

    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) {
      return [
        "The uploaded file must contain one JSON object.",
      ];
    }

    if (
      !Number.isInteger(data.ID) ||
      data.ID < 0
    ) {
      errors.push(
        "ID must be a non-negative integer."
      );
    }

    if (
      typeof data.Level !== "string" ||
      data.Level.trim() === ""
    ) {
      errors.push("Level is required.");
    }

    if (
      typeof data.Name !== "string" ||
      data.Name.trim() === ""
    ) {
      errors.push("Name is required.");
    }

    if (!Array.isArray(data.Questions)) {
      errors.push("Questions must be an array.");
      return errors;
    }

    if (data.Questions.length === 0) {
      errors.push(
        "The quiz must contain at least one question."
      );
    }

    const questionNumbers = [];

    data.Questions.forEach((question, questionIndex) => {
      const label = `Question ${questionIndex + 1}`;

      if (
        !question ||
        typeof question !== "object" ||
        Array.isArray(question)
      ) {
        errors.push(
          `${label}: Question must be an object.`
        );
        return;
      }

      if (!Number.isInteger(question.Number)) {
        errors.push(
          `${label}: Number must be an integer.`
        );
      } else {
        questionNumbers.push(question.Number);
      }

      if (!jsonTypeToUiType[question.Type]) {
        errors.push(
          `${label}: Unsupported Type "${question.Type}".`
        );
      }

      if (
        typeof question.Prompt !== "string" ||
        question.Prompt.trim() === ""
      ) {
        errors.push(`${label}: Prompt is required.`);
      }

      if (
        typeof question.Points !== "number" ||
        !Number.isFinite(question.Points) ||
        question.Points <= 0
      ) {
        errors.push(
          `${label}: Points must be greater than 0.`
        );
      }

      if (!Array.isArray(question.Options)) {
        errors.push(
          `${label}: Options must be an array.`
        );
        return;
      }

      if (question.Options.length < 2) {
        errors.push(
          `${label}: At least two options are required.`
        );
      }

      question.Options.forEach(
        (option, optionIndex) => {
          const optionLabel =
            `${label}, option ${optionIndex + 1}`;

          if (
            !option ||
            typeof option !== "object" ||
            Array.isArray(option)
          ) {
            errors.push(
              `${optionLabel}: Option must be an object.`
            );
            return;
          }

          if (
            typeof option.Value !== "string" ||
            option.Value.trim() === ""
          ) {
            errors.push(
              `${optionLabel}: Value is required.`
            );
          }
        }
      );

      const singleTypes = [
        "Choice",
        "Identification",
      ];

      const multipleTypes = [
        "MultipleChoice",
        "MultipleIdentification",
      ];

      if (singleTypes.includes(question.Type)) {
        const correctCount =
          question.Options.filter(
            (option) => option.IsCorrect === true
          ).length;

        if (correctCount !== 1) {
          errors.push(
            `${label}: ${question.Type} must have exactly one correct option.`
          );
        }

        question.Options.forEach(
          (option, optionIndex) => {
            if (
              typeof option.IsCorrect !== "boolean"
            ) {
              errors.push(
                `${label}, option ${
                  optionIndex + 1
                }: IsCorrect must be true or false.`
              );
            }
          }
        );
      }

      if (multipleTypes.includes(question.Type)) {
        const correctCount =
          question.Options.filter(
            (option) => option.IsCorrect === true
          ).length;

        if (correctCount < 1) {
          errors.push(
            `${label}: ${question.Type} must have at least one correct option.`
          );
        }

        question.Options.forEach(
          (option, optionIndex) => {
            if (
              typeof option.IsCorrect !== "boolean"
            ) {
              errors.push(
                `${label}, option ${
                  optionIndex + 1
                }: IsCorrect must be true or false.`
              );
            }
          }
        );
      }

      if (question.Type === "Order") {
        const orders =
          question.Options.map(
            (option) => option.CorrectOrder
          );

        orders.forEach((order, optionIndex) => {
          if (
            !Number.isInteger(order) ||
            order < 0
          ) {
            errors.push(
              `${label}, option ${
                optionIndex + 1
              }: CorrectOrder must be a non-negative integer.`
            );
          }
        });

        if (
          new Set(orders).size !== orders.length
        ) {
          errors.push(
            `${label}: CorrectOrder values must be unique.`
          );
        }

        const expectedOrders =
          question.Options.map((_, index) => index);

        const sortedOrders =
          [...orders].sort((a, b) => a - b);

        if (
          JSON.stringify(sortedOrders) !==
          JSON.stringify(expectedOrders)
        ) {
          errors.push(
            `${label}: CorrectOrder must contain every number from 0 to ${
              question.Options.length - 1
            }.`
          );
        }
      }
    });

    if (
      new Set(questionNumbers).size !==
      questionNumbers.length
    ) {
      errors.push(
        "Question Number values must be unique."
      );
    }

    return errors;
  }

  function convertImportedQuestions(importedQuestions) {
    return importedQuestions.map(
      (question, index) => {
        const uiType =
          jsonTypeToUiType[question.Type];

        const feedbackObject =
          question.Feedback &&
          typeof question.Feedback === "object" &&
          !Array.isArray(question.Feedback)
            ? question.Feedback
            : {};

        const feedbackCorrect =
          feedbackObject.Correct ?? "";

        const feedbackIncorrect =
          feedbackObject.Incorrect ??
          (typeof question.Feedback === "string"
            ? question.Feedback
            : "");

        if (uiType === "ORDERING") {
          const orderedOptions =
            [...question.Options].sort(
              (first, second) =>
                first.CorrectOrder -
                second.CorrectOrder
            );

          return {
            id: `q${question.Number ?? index + 1}`,
            type: uiType,
            prompt: question.Prompt,
            points: question.Points,
            options: [],
            orderingItems: orderedOptions.map(
              (option) => option.Value
            ),
            feedbackCorrect,
            feedbackIncorrect,
          };
        }

        return {
          id: `q${question.Number ?? index + 1}`,
          type: uiType,
          prompt: question.Prompt,
          points: question.Points,
          options: question.Options.map(
            (option, optionIndex) => ({
              id: String.fromCharCode(
                97 + optionIndex
              ),
              text: option.Value,
              isCorrect: option.IsCorrect,
            })
          ),
          orderingItems: [],
          feedbackCorrect,
          feedbackIncorrect,
        };
      }
    );
  }

  function applyParsedQuiz(parsedJson) {
    const errors = validateImportedQuiz(parsedJson);

    if (errors.length > 0) {
      setImportErrors(errors);
      return false;
    }

    const importedQuestions =
      convertImportedQuestions(
        parsedJson.Questions
      );

    setQuizId(parsedJson.ID);
    setQuizTitle(parsedJson.Name);
    setLevel(parsedJson.Level);
    setQuestions(importedQuestions);
    setActiveIndex(0);
    setImportErrors([]);
    setJsonError("");

    return true;
  }

  function handleJsonUpload(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.name.toLowerCase().endsWith(".json")
    ) {
      setImportErrors([
        "Please upload a .json file.",
      ]);
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const uploadedText =
          String(reader.result);

        const parsedJson =
          JSON.parse(uploadedText);

        const success =
          applyParsedQuiz(parsedJson);

        if (success) {
          setJsonText(
            JSON.stringify(parsedJson, null, 2)
          );
        }
      } catch (error) {
        setImportErrors([
          `The uploaded file is not valid JSON: ${error.message}`,
        ]);
      } finally {
        event.target.value = "";
      }
    };

    reader.onerror = () => {
      setImportErrors([
        "The selected file could not be read.",
      ]);

      event.target.value = "";
    };

    reader.readAsText(file);
  }

  function applyJsonEditorToForm() {
    try {
      const parsedJson = JSON.parse(jsonText);
      const success = applyParsedQuiz(parsedJson);

      if (success) {
        setJsonText(
          JSON.stringify(parsedJson, null, 2)
        );
      }
    } catch (error) {
      setJsonError(
        `Invalid JSON: ${error.message}`
      );
    }
  }

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(
        jsonText
      );

      setCopyMessage("Copied");

      window.setTimeout(() => {
        setCopyMessage("");
      }, 1500);
    } catch {
      alert("Could not copy the JSON.");
    }
  }

  function downloadJson() {
    try {
      JSON.parse(jsonText);
    } catch {
      alert(
        "Please fix invalid JSON before downloading."
      );
      return;
    }

    const blob = new Blob([jsonText], {
      type: "application/json",
    });

    const url =
      window.URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    const fileName =
      quizTitle
        .trim()
        .replace(/[^a-z0-9]/gi, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .toLowerCase() || "quiz";

    link.href = url;
    link.download = `${fileName}.json`;

    document.body.appendChild(link);
    link.click();

    window.setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }, 0);
  }

  return (
    <>
      <style>{css}</style>

      <div className="builder-layout">
        <aside className="sidebar">
          <div className="brand">
            <div className="logo">VR</div>

            <div>
              <h1>Quiz Builder</h1>
              <p>JSON authoring tool</p>
            </div>
          </div>

          <section className="card small-card">
            <label htmlFor="quiz-id">
              Quiz ID
            </label>

            <input
              id="quiz-id"
              type="number"
              min="0"
              value={quizId}
              onChange={(event) =>
                setQuizId(
                  Number(event.target.value)
                )
              }
            />

            <label htmlFor="quiz-title">
              Quiz Title
            </label>

            <input
              id="quiz-title"
              value={quizTitle}
              onChange={(event) =>
                setQuizTitle(event.target.value)
              }
            />

            <label htmlFor="quiz-level">
              Level
            </label>

            <input
              id="quiz-level"
              value={level}
              onChange={(event) =>
                setLevel(event.target.value)
              }
            />
          </section>

          <section className="question-list">
            <div className="section-title">
              Questions
            </div>

            {questions.map((question, index) => (
              <button
                key={`${question.id}-${index}`}
                type="button"
                className={
                  activeIndex === index
                    ? "question-tab active"
                    : "question-tab"
                }
                onClick={() =>
                  setActiveIndex(index)
                }
              >
                <span>{index + 1}</span>

                <div>
                  <strong>
                    {question.prompt ||
                      "Untitled question"}
                  </strong>

                  <em>
                    {getQuestionTypeLabel(
                      question.type
                    )}
                  </em>
                </div>
              </button>
            ))}

            <button
              className="add-question"
              type="button"
              onClick={addQuestion}
            >
              + Add Question
            </button>
          </section>
        </aside>

        <main className="main">
          <header className="builder-topbar">
            <div>
              <h2>Edit Question</h2>

              <p>
                Create and import VR quiz
                questions.
              </p>
            </div>

            <div className="topbar-actions">
              <label className="upload-json-button">
                Upload JSON

                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleJsonUpload}
                  hidden
                />
              </label>
            </div>
          </header>

          {importErrors.length > 0 && (
            <section className="import-error-panel">
              <div className="import-error-header">
                <strong>
                  Could not import this quiz
                </strong>

                <button
                  type="button"
                  aria-label="Dismiss errors"
                  onClick={() =>
                    setImportErrors([])
                  }
                >
                  ×
                </button>
              </div>

              <ul>
                {importErrors.map(
                  (error, index) => (
                    <li key={index}>
                      {error}
                    </li>
                  )
                )}
              </ul>
            </section>
          )}

          <div className="workspace">
            <section className="editor card">
              <div className="editor-header">
                <h3>
                  Question {activeIndex + 1}
                </h3>

                <button
                  className="danger"
                  type="button"
                  onClick={deleteQuestion}
                >
                  Delete
                </button>
              </div>

              <div className="grid-3">
                <div>
                  <label htmlFor="question-type">
                    Question Type
                  </label>

                  <select
                    id="question-type"
                    value={activeQuestion.type}
                    onChange={(event) =>
                      updateType(
                        event.target.value
                      )
                    }
                  >
                    {questionTypes.map((type) => (
                      <option
                        key={type}
                        value={type}
                      >
                        {getQuestionTypeLabel(type)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="question-id">
                    Question ID
                  </label>

                  <input
                    id="question-id"
                    value={activeQuestion.id}
                    onChange={(event) =>
                      updateQuestion(
                        "id",
                        event.target.value
                      )
                    }
                  />
                </div>

                <div>
                  <label htmlFor="question-points">
                    Points
                  </label>

                  <input
                    id="question-points"
                    type="number"
                    min="1"
                    value={activeQuestion.points}
                    onChange={(event) =>
                      updateQuestion(
                        "points",
                        Number(event.target.value)
                      )
                    }
                  />
                </div>
              </div>

              <label htmlFor="question-prompt">
                Prompt
              </label>

              <textarea
                id="question-prompt"
                value={activeQuestion.prompt}
                onChange={(event) =>
                  updateQuestion(
                    "prompt",
                    event.target.value
                  )
                }
              />

              {activeQuestion.type !==
              "ORDERING" ? (
                <section>
                  <div className="row-between">
                    <div>
                      <h4>Answer Options</h4>

                      <p className="helper-text">
                        {singleAnswerTypes.includes(
                          activeQuestion.type
                        )
                          ? "Select exactly one correct answer."
                          : "Select one or more correct answers."}
                      </p>
                    </div>

                    <button
                      className="secondary"
                      type="button"
                      onClick={addOption}
                    >
                      + Add Option
                    </button>
                  </div>

                  {activeQuestion.options.map(
                    (option, index) => (
                      <div
                        className="option-row"
                        key={`${option.id}-${index}`}
                      >
                        <div className="option-letter">
                          {String.fromCharCode(
                            65 + index
                          )}
                        </div>

                        <input
                          aria-label={`Option ${
                            index + 1
                          }`}
                          value={option.text}
                          onChange={(event) =>
                            updateOption(
                              index,
                              "text",
                              event.target.value
                            )
                          }
                        />

                        <label className="correct-check">
                          <input
                            type={
                              singleAnswerTypes.includes(
                                activeQuestion.type
                              )
                                ? "radio"
                                : "checkbox"
                            }
                            name={`correct-${activeIndex}`}
                            checked={
                              option.isCorrect
                            }
                            onChange={(event) =>
                              updateOption(
                                index,
                                "isCorrect",
                                event.target.checked
                              )
                            }
                          />

                          Correct
                        </label>

                        <button
                          className="icon-btn"
                          type="button"
                          aria-label={`Remove option ${
                            index + 1
                          }`}
                          onClick={() =>
                            removeOption(index)
                          }
                        >
                          ×
                        </button>
                      </div>
                    )
                  )}
                </section>
              ) : (
                <section>
                  <div className="row-between">
                    <div>
                      <h4>Correct Order</h4>

                      <p className="helper-text">
                        Arrange the items in their
                        expected order.
                      </p>
                    </div>

                    <button
                      className="secondary"
                      type="button"
                      onClick={addOrderingItem}
                    >
                      + Add Item
                    </button>
                  </div>

                  {activeQuestion.orderingItems.map(
                    (item, index) => (
                      <div
                        className="order-row"
                        key={index}
                      >
                        <div className="order-number">
                          {index}
                        </div>

                        <input
                          aria-label={`Ordering item ${
                            index + 1
                          }`}
                          value={item}
                          onChange={(event) =>
                            updateOrderingItem(
                              index,
                              event.target.value
                            )
                          }
                        />

                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() =>
                            moveOrderingItem(
                              index,
                              -1
                            )
                          }
                        >
                          Up
                        </button>

                        <button
                          type="button"
                          disabled={
                            index ===
                            activeQuestion
                              .orderingItems.length -
                              1
                          }
                          onClick={() =>
                            moveOrderingItem(index, 1)
                          }
                        >
                          Down
                        </button>

                        <button
                          className="icon-btn"
                          type="button"
                          aria-label={`Remove ordering item ${
                            index + 1
                          }`}
                          onClick={() =>
                            removeOrderingItem(index)
                          }
                        >
                          ×
                        </button>
                      </div>
                    )
                  )}
                </section>
              )}

              <div className="grid-2">
                <div>
                  <label htmlFor="feedback-correct">
                    Feedback if correct
                  </label>

                  <textarea
                    id="feedback-correct"
                    className="small-textarea"
                    value={
                      activeQuestion.feedbackCorrect
                    }
                    onChange={(event) =>
                      updateQuestion(
                        "feedbackCorrect",
                        event.target.value
                      )
                    }
                  />
                </div>

                <div>
                  <label htmlFor="feedback-incorrect">
                    Feedback if incorrect
                  </label>

                  <textarea
                    id="feedback-incorrect"
                    className="small-textarea"
                    value={
                      activeQuestion.feedbackIncorrect
                    }
                    onChange={(event) =>
                      updateQuestion(
                        "feedbackIncorrect",
                        event.target.value
                      )
                    }
                  />
                </div>
              </div>
            </section>
          </div>

          <section className="json-editor card">
            <div className="json-header">
              <div>
                <h3>JSON Editor</h3>

                <p>
                  Edit generated JSON or apply
                  imported JSON to the form.
                </p>
              </div>

              <span
                className={
                  jsonError
                    ? "json-status invalid"
                    : "json-status valid"
                }
              >
                {jsonError
                  ? "Invalid JSON"
                  : "Valid JSON"}
              </span>
            </div>

            <textarea
              className="json-textarea"
              spellCheck="false"
              value={jsonText}
              onChange={(event) => {
                const nextValue =
                  event.target.value;

                setJsonText(nextValue);

                try {
                  JSON.parse(nextValue);
                  setJsonError("");
                } catch (error) {
                  setJsonError(
                    error.message
                  );
                }
              }}
            />

            {jsonError && (
              <div className="json-error">
                {jsonError}
              </div>
            )}

            <div className="json-actions">
              <button
                className="secondary"
                type="button"
                onClick={applyJsonEditorToForm}
              >
                Apply JSON to Form
              </button>

              <button
                className="secondary"
                type="button"
                onClick={copyJson}
              >
                {copyMessage || "Copy JSON"}
              </button>

              <button
                className="primary"
                type="button"
                onClick={downloadJson}
              >
                Download JSON
              </button>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}

const css = `
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #f6f8fb;
  color: #111827;
  font-family:
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    system-ui,
    sans-serif;
}

button,
input,
textarea,
select {
  font: inherit;
}

.builder-layout {
  width: 100%;
  min-height: calc(100vh - 72px);
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  background: #f6f8fb;
}

.sidebar {
  padding: 28px 24px;
  background: #ffffff;
  border-right: 1px solid #e5e7eb;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 28px;
}

.logo {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #1d4ed8;
  color: #ffffff;
  font-size: 15px;
  font-weight: 800;
}

.brand h1 {
  margin: 0;
  color: #111827;
  font-size: 20px;
  font-weight: 800;
  line-height: 1.2;
}

.brand p,
.builder-topbar p,
.json-header p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.45;
}

.main {
  min-width: 0;
  padding: 28px;
}

.builder-topbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 24px;
}

.builder-topbar h2 {
  margin: 0;
  color: #111827;
  font-size: 28px;
  font-weight: 800;
  line-height: 1.2;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.06);
}

.small-card,
.editor,
.json-editor {
  padding: 24px;
}

.small-card {
  margin-bottom: 28px;
}

label,
.section-title {
  display: block;
  margin: 16px 0 8px;
  color: #334155;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.3;
}

input,
textarea,
select {
  width: 100%;
  padding: 12px 14px;
  color: #111827;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  outline: none;
  font-size: 15px;
  line-height: 1.4;
}

textarea {
  min-height: 110px;
  resize: vertical;
}

input:focus,
textarea:focus,
select:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
}

.question-list {
  display: grid;
  gap: 12px;
}

.question-tab {
  width: 100%;
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
  color: #111827;
  text-align: left;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  cursor: pointer;
}

.question-tab.active {
  background: #eff6ff;
  border-color: #2563eb;
}

.question-tab span {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  color: #1d4ed8;
  background: #dbeafe;
  border-radius: 10px;
  font-weight: 800;
}

.question-tab strong {
  display: block;
  max-height: 38px;
  overflow: hidden;
  color: #111827;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.35;
}

.question-tab em {
  display: inline-block;
  margin-top: 8px;
  color: #2563eb;
  font-size: 11px;
  font-style: normal;
  font-weight: 800;
}

.add-question,
.primary,
.secondary,
.danger,
.icon-btn,
.order-row button,
.upload-json-button {
  min-height: 42px;
  padding: 10px 14px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
}

.add-question,
.primary {
  color: #ffffff;
  background: #1d4ed8;
  border: 1px solid #1d4ed8;
}

.add-question:hover,
.primary:hover {
  background: #1e40af;
  border-color: #1e40af;
}

.secondary,
.upload-json-button {
  color: #1d4ed8;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}

.secondary:hover,
.upload-json-button:hover {
  background: #dbeafe;
}

.upload-json-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
}

.danger,
.icon-btn {
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.danger:hover,
.icon-btn:hover {
  background: #fee2e2;
}

.order-row button {
  color: #334155;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
}

.order-row button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.workspace {
  display: block;
}

.editor-header,
.row-between,
.json-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.editor h3,
.json-header h3,
h4 {
  margin: 0;
  color: #111827;
  font-weight: 800;
  line-height: 1.25;
}

.editor h3,
.json-header h3 {
  font-size: 22px;
}

h4 {
  font-size: 18px;
}

.helper-text {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 13px;
}

.grid-3 {
  display: grid;
  grid-template-columns: 1.4fr 1fr 120px;
  gap: 16px;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.option-row,
.order-row {
  display: grid;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.option-row {
  grid-template-columns: 44px minmax(0, 1fr) 120px 44px;
}

.order-row {
  grid-template-columns:
    44px minmax(0, 1fr) 72px 82px 44px;
}

.option-letter,
.order-number {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  color: #1d4ed8;
  background: #dbeafe;
  border-radius: 12px;
  font-weight: 800;
}

.correct-check {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #334155;
  font-size: 14px;
  font-weight: 700;
}

.correct-check input {
  width: auto;
}

.small-textarea {
  min-height: 90px;
}

.import-error-panel {
  margin-bottom: 20px;
  padding: 18px 20px;
  color: #991b1b;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-left: 5px solid #dc2626;
  border-radius: 12px;
}

.import-error-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.import-error-header button {
  padding: 0;
  color: #991b1b;
  background: transparent;
  border: 0;
  cursor: pointer;
  font-size: 22px;
}

.import-error-panel ul {
  margin: 12px 0 0;
  padding-left: 20px;
}

.import-error-panel li {
  margin-top: 6px;
  line-height: 1.45;
}

.json-editor {
  width: 100%;
  margin-top: 24px;
  border-top: 4px solid #1d4ed8;
}

.json-textarea {
  width: 100%;
  min-height: 420px;
  padding: 18px;
  color: #dbeafe;
  background: #0f172a;
  border: 1px solid #1e293b;
  border-radius: 14px;
  resize: vertical;
  white-space: pre;
  font-family:
    Menlo,
    Monaco,
    Consolas,
    "Courier New",
    monospace;
  font-size: 13px;
  line-height: 1.6;
  tab-size: 2;
}

.json-textarea:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
}

.json-status {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
}

.json-status.valid {
  color: #166534;
  background: #dcfce7;
}

.json-status.invalid {
  color: #991b1b;
  background: #fee2e2;
}

.json-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 18px;
}

.json-error {
  margin-top: 12px;
  color: #dc2626;
  font-size: 14px;
  font-weight: 700;
}

@media (max-width: 1100px) {
  .builder-layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    border-right: 0;
    border-bottom: 1px solid #e5e7eb;
  }

  .builder-topbar,
  .editor-header,
  .row-between,
  .json-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .topbar-actions {
    width: 100%;
  }

  .upload-json-button {
    width: 100%;
  }

  .grid-3,
  .grid-2,
  .option-row,
  .order-row {
    grid-template-columns: 1fr;
  }

  .json-actions {
    justify-content: stretch;
  }

  .json-actions button {
    width: 100%;
  }
}
`;
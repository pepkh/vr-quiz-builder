import React, { useEffect, useMemo, useState } from "react";

const questionTypes = ["MCQ", "MMCQ", "ORDERING"];

const starterQuestions = [
  {
    id: "q1",
    type: "MCQ",
    prompt: "What should you do before entering the virtual lab?",
    points: 1,
    options: [
      { id: "a", text: "Start interacting immediately", isCorrect: false },
      { id: "b", text: "Read the safety instructions", isCorrect: true },
      { id: "c", text: "Ignore the tutorial", isCorrect: false },
    ],
    orderingItems: ["Read the instructions", "Enter the virtual lab", "Complete the activity"],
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
      { id: "a", text: "", isCorrect: true },
      { id: "b", text: "", isCorrect: false },
    ],
    orderingItems: ["First step", "Second step"],
    feedbackCorrect: "",
    feedbackIncorrect: "",
  };
}

export default function App() {
  const [quizTitle, setQuizTitle] = useState("VR Quiz");
  const [course, setCourse] = useState("Course / Module");
  const [questions, setQuestions] = useState(starterQuestions);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeQuestion = questions[activeIndex];

  const quizJson = useMemo(() => {
    const typeMap = {
      MCQ: "Choice",
      MMCQ: "MultipleChoice",
      ORDERING: "Order",
    };
  
    return {
      ID: 1,
      Level: "DefaultLevel",
      Name: quizTitle,
      Questions: questions.map((q, index) => {
        const base = {
          Number: index + 1,
          Type: typeMap[q.type],
          Prompt: q.prompt,
          Points: q.points,
          Feedback: {
            Correct: q.feedbackCorrect,
            Incorrect: q.feedbackIncorrect,
          },
        };
  
        if (q.type === "ORDERING") {
          return {
            ...base,
            Options: q.orderingItems.map((text, itemIndex) => ({
              Value: text,
              CorrectOrder: itemIndex,
            })),
          };
        }
  
        return {
          ...base,
          Options: q.options.map((option) => ({
            Value: option.text,
            IsCorrect: option.isCorrect,
          })),
        };
      }),
    };
  }, [quizTitle, questions]);


  const prettyJson = JSON.stringify(quizJson, null, 2);
  const [jsonText, setJsonText] = useState(prettyJson);
  const [jsonError, setJsonError] = useState("");

useEffect(() => {
  setJsonText(prettyJson);
}, [prettyJson]);

  function updateQuestion(field, value) {
    const updated = [...questions];
    updated[activeIndex] = { ...updated[activeIndex], [field]: value };
    setQuestions(updated);
  }

  function updateType(type) {
    const updated = [...questions];
    const q = { ...updated[activeIndex], type };

    if (type === "MCQ") {
      let hasCorrect = false;
      q.options = q.options.map((option) => {
        if (option.isCorrect && !hasCorrect) {
          hasCorrect = true;
          return option;
        }
        return { ...option, isCorrect: false };
      });
      if (!hasCorrect && q.options[0]) q.options[0].isCorrect = true;
    }

    updated[activeIndex] = q;
    setQuestions(updated);
  }

  function addQuestion() {
    const next = [...questions, makeQuestion(questions.length + 1)];
    setQuestions(next);
    setActiveIndex(next.length - 1);
  }

  function deleteQuestion() {
    if (questions.length === 1) return;
    const next = questions.filter((_, index) => index !== activeIndex);
    setQuestions(next);
    setActiveIndex(Math.max(0, activeIndex - 1));
  }

  function updateOption(index, field, value) {
    const updated = [...questions];
    const q = { ...updated[activeIndex] };
    const options = [...q.options];

    if (field === "isCorrect" && q.type === "MCQ" && value === true) {
      options.forEach((option) => (option.isCorrect = false));
    }

    options[index] = { ...options[index], [field]: value };
    q.options = options;
    updated[activeIndex] = q;
    setQuestions(updated);
  }

  function addOption() {
    const updated = [...questions];
    const q = { ...updated[activeIndex] };
    const nextLetter = String.fromCharCode(97 + q.options.length);
    q.options = [...q.options, { id: nextLetter, text: "", isCorrect: false }];
    updated[activeIndex] = q;
    setQuestions(updated);
  }

  function removeOption(index) {
    const updated = [...questions];
    const q = { ...updated[activeIndex] };
    q.options = q.options.filter((_, i) => i !== index);
    updated[activeIndex] = q;
    setQuestions(updated);
  }

  function updateOrderingItem(index, value) {
    const updated = [...questions];
    const q = { ...updated[activeIndex] };
    const items = [...q.orderingItems];
    items[index] = value;
    q.orderingItems = items;
    updated[activeIndex] = q;
    setQuestions(updated);
  }

  function moveOrderingItem(index, direction) {
    const updated = [...questions];
    const q = { ...updated[activeIndex] };
    const items = [...q.orderingItems];
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    [items[index], items[nextIndex]] = [items[nextIndex], items[index]];
    q.orderingItems = items;
    updated[activeIndex] = q;
    setQuestions(updated);
  }

  function addOrderingItem() {
    const updated = [...questions];
    const q = { ...updated[activeIndex] };
    q.orderingItems = [...q.orderingItems, ""];
    updated[activeIndex] = q;
    setQuestions(updated);
  }

  function downloadJson() {
    try {
      JSON.parse(jsonText);
    } catch {
      alert("Please fix invalid JSON before downloading.");
      return;
    }
  
    const blob = new Blob([jsonText], {
      type: "application/json",
    });
  
    const url = window.URL.createObjectURL(blob);
  
    const link = document.createElement("a");
    link.href = url;
    const fileName =
  quizTitle
    .trim()
    .replace(/[^a-z0-9]/gi, "-")
    .replace(/-+/g, "-")
    .toLowerCase() || "quiz";

link.download = `${fileName}.json`;
    document.body.appendChild(link);
    link.click();
  
    setTimeout(() => {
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
            <label>Quiz Title</label>
            <input value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} />

            <label>Course / Module</label>
            <input value={course} onChange={(e) => setCourse(e.target.value)} />
          </section>

          <section className="question-list">
            <div className="section-title">Questions</div>
            {questions.map((q, index) => (
              <button
                key={`${q.id}-${index}`}
                className={activeIndex === index ? "question-tab active" : "question-tab"}
                onClick={() => setActiveIndex(index)}
              >
                <span>{index + 1}</span>
                <div>
                  <strong>{q.prompt || "Untitled question"}</strong>
                  <em>{q.type}</em>
                </div>
              </button>
            ))}
            <button className="add-question" onClick={addQuestion}>+ Add Question</button>
          </section>
        </aside>

        <main className="main">
          <header className="builder-topbar">
            <div>
              <h2>Edit Question</h2>
              <p>Create MCQ, MMCQ, and ordering questions.</p>
            </div>
            <button className="primary" onClick={downloadJson}>Download JSON</button>
          </header>

          <div className="workspace">
            <section className="editor card">
              <div className="editor-header">
                <h3>Question {activeIndex + 1}</h3>
                <button className="danger" onClick={deleteQuestion}>Delete</button>
              </div>

              <div className="grid-3">
                <div>
                  <label>Question Type</label>
                  <select value={activeQuestion.type} onChange={(e) => updateType(e.target.value)}>
                    {questionTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label>Question ID</label>
                  <input value={activeQuestion.id} onChange={(e) => updateQuestion("id", e.target.value)} />
                </div>

                <div>
                  <label>Points</label>
                  <input type="number" min="1" value={activeQuestion.points} onChange={(e) => updateQuestion("points", Number(e.target.value))} />
                </div>
              </div>

              <label>Prompt</label>
              <textarea value={activeQuestion.prompt} onChange={(e) => updateQuestion("prompt", e.target.value)} />

              {activeQuestion.type !== "ORDERING" ? (
                <section>
                  <div className="row-between">
                    <h4>Answer Options</h4>
                    <button className="secondary" onClick={addOption}>+ Add Option</button>
                  </div>

                  {activeQuestion.options.map((option, index) => (
                    <div className="option-row" key={`${option.id}-${index}`}>
                      <div className="option-letter">{String.fromCharCode(65 + index)}</div>
                      <input value={option.text} onChange={(e) => updateOption(index, "text", e.target.value)} />
                      <label className="correct-check">
                        <input
                          type={activeQuestion.type === "MCQ" ? "radio" : "checkbox"}
                          checked={option.isCorrect}
                          onChange={(e) => updateOption(index, "isCorrect", e.target.checked)}
                        />
                        Correct
                      </label>
                      <button className="icon-btn" onClick={() => removeOption(index)}>×</button>
                    </div>
                  ))}
                </section>
              ) : (
                <section>
                  <div className="row-between">
                    <h4>Correct Order</h4>
                    <button className="secondary" onClick={addOrderingItem}>+ Add Item</button>
                  </div>

                  {activeQuestion.orderingItems.map((item, index) => (
                    <div className="order-row" key={index}>
                      <div className="order-number">{index + 1}</div>
                      <input value={item} onChange={(e) => updateOrderingItem(index, e.target.value)} />
                      <button onClick={() => moveOrderingItem(index, -1)}>Up</button>
                      <button onClick={() => moveOrderingItem(index, 1)}>Down</button>
                    </div>
                  ))}
                </section>
              )}

              <div className="grid-2">
                <div>
                  <label>Feedback if correct</label>
                  <textarea className="small-textarea" value={activeQuestion.feedbackCorrect} onChange={(e) => updateQuestion("feedbackCorrect", e.target.value)} />
                </div>
                <div>
                  <label>Feedback if incorrect</label>
                  <textarea className="small-textarea" value={activeQuestion.feedbackIncorrect} onChange={(e) => updateQuestion("feedbackIncorrect", e.target.value)} />
                </div>
              </div>
            </section>
            <section className="json-editor card">
  <div className="json-header">
    <div>
      <h3>JSON Editor</h3>
      <p>Edit generated JSON before export.</p>
    </div>
  </div>

  <textarea
    className="json-box json-textarea"
    value={jsonText}
    onChange={(e) => {
      setJsonText(e.target.value);

      try {
        JSON.parse(e.target.value);
        setJsonError("");
      } catch {
        setJsonError("Invalid JSON");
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
      onClick={() => navigator.clipboard.writeText(jsonText)}
    >
      Copy JSON
    </button>

    <button
      className="primary"
      onClick={downloadJson}
    >
      Download JSON
    </button>
  </div>
</section>
          </div>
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
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  color: #111827;
}

button,
input,
textarea,
select {
  font: inherit;
}

.builder-layout {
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
  font-weight: 800;
  font-size: 15px;
}

.brand h1 {
  margin: 0;
  font-size: 20px;
  line-height: 1.2;
  font-weight: 800;
  color: #111827;
}

.brand p,
.topbar p,
.json-header p {
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 1.45;
  color: #64748b;
}

.main {
  min-width: 0;
  padding: 28px;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 24px;
}

.builder-topbar h2 {
  margin: 0;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 800;
  color: #111827;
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
  font-size: 13px;
  line-height: 1.3;
  font-weight: 700;
  color: #334155;
}

input,
textarea,
select {
  width: 100%;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #111827;
  border-radius: 10px;
  padding: 12px 14px;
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
  grid-template-columns: 36px 1fr;
  gap: 12px;
  text-align: left;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #111827;
  border-radius: 14px;
  padding: 12px;
  cursor: pointer;
}

.question-tab.active {
  border-color: #2563eb;
  background: #eff6ff;
}

.question-tab span {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #dbeafe;
  color: #1d4ed8;
  font-weight: 800;
}

.question-tab strong {
  display: block;
  font-size: 13px;
  line-height: 1.35;
  font-weight: 700;
  color: #111827;
  max-height: 38px;
  overflow: hidden;
}

.question-tab em {
  display: inline-block;
  margin-top: 8px;
  color: #2563eb;
  font-style: normal;
  font-size: 12px;
  font-weight: 800;
}

.add-question,
.primary,
.secondary,
.danger,
.icon-btn,
.order-row button {
  border-radius: 10px;
  padding: 11px 14px;
  cursor: pointer;
  border: 0;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
}

.add-question,
.primary {
  background: #1d4ed8;
  color: #ffffff;
}

.add-question:hover,
.primary:hover {
  background: #1e40af;
}

.secondary {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1d4ed8;
}

.secondary:hover {
  background: #dbeafe;
}

.danger,
.icon-btn {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
}

.danger:hover,
.icon-btn:hover {
  background: #fee2e2;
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

.editor h3 {
  font-size: 22px;
}

.json-header h3 {
  font-size: 22px;
}

h4 {
  font-size: 18px;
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
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.option-row {
  grid-template-columns: 44px 1fr 120px 44px;
}

.order-row {
  grid-template-columns: 44px 1fr 72px 82px;
}

.option-letter,
.order-number {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #dbeafe;
  color: #1d4ed8;
  font-weight: 800;
}

.correct-check {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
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

.json-editor {
  margin-top: 24px;
  border-top: 4px solid #1d4ed8;
}

.json-textarea {
  width: 100%;
  min-height: 420px;
  background: #0f172a;
  color: #dbeafe;
  border: 1px solid #1e293b;
  border-radius: 14px;
  padding: 18px;
  font-family: Menlo, Monaco, Consolas, "Courier New", monospace;
  font-size: 13px;
  line-height: 1.6;
  resize: vertical;
  white-space: pre;
}

.json-textarea:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
}

.json-actions {
  display: flex;
  justify-content: flex-end;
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

  .topbar,
  .editor-header,
  .row-between,
  .json-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .grid-3,
  .grid-2,
  .option-row,
  .order-row {
    grid-template-columns: 1fr;
  }
}
`;
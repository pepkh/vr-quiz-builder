import React, { useState } from "react";
import QuizBuilder from "./pages/Quizbuilder";
import Analytics from "./pages/Analytics";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("builder");

  return (
    <div className="platform">
      <header className="platform-nav">
        <h1>VR Quiz Platform</h1>

        <div className="platform-tabs">
          <button
            className={page === "builder" ? "tab active" : "tab"}
            onClick={() => setPage("builder")}
          >
            Quiz Builder
          </button>

          <button
            className={page === "analytics" ? "tab active" : "tab"}
            onClick={() => setPage("analytics")}
          >
            Analytics
          </button>
        </div>
      </header>

      <main className="platform-content">
        {page === "builder" ? <QuizBuilder /> : <Analytics />}
      </main>
    </div>
  );
}
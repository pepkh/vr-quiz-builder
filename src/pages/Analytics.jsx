import React from "react";

const sampleResults = [
  {
    alias: "Student001",
    quizId: "VR-Quiz-01",
    score: 9,
    total: 10,
    percentage: 90,
    completedAt: "2026-05-26 14:30",
  },
  {
    alias: "Student002",
    quizId: "VR-Quiz-01",
    score: 7,
    total: 10,
    percentage: 70,
    completedAt: "2026-05-26 14:36",
  },
  {
    alias: "Student003",
    quizId: "VR-Quiz-01",
    score: 10,
    total: 10,
    percentage: 100,
    completedAt: "2026-05-26 14:42",
  },
];

export default function Analytics() {
  const average =
    sampleResults.reduce((sum, r) => sum + r.percentage, 0) /
    sampleResults.length;

  function escapeCSV(value) {
    return `"${String(value).replaceAll('"', '""')}"`;
  }

  function downloadCSV() {
    const headers = ["Alias", "Quiz ID", "Score", "Total", "Percentage", "Completed At"];

    const rows = sampleResults.map((r) => [
      r.alias,
      r.quizId,
      r.score,
      r.total,
      `${r.percentage}%`,
      r.completedAt,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "quiz-results.csv";
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }, 0);
  }

  return (
    <div className="analytics-page">
      <section className="analytics-header">
        <div>
          <h2>Instructor Results Dashboard</h2>
          <p>View aliases, quiz scores, completion time, and export results.</p>
        </div>

        <button className="primary" type="button" onClick={downloadCSV}>
          Download CSV
        </button>
      </section>

      <section className="stats-row">
        <div className="stat-card">
          <span>Total Students</span>
          <strong>{sampleResults.length}</strong>
        </div>

        <div className="stat-card">
          <span>Average Score</span>
          <strong>{average.toFixed(1)}%</strong>
        </div>

        <div className="stat-card">
          <span>Highest Score</span>
          <strong>{Math.max(...sampleResults.map((r) => r.percentage))}%</strong>
        </div>
      </section>

      <section className="results-card">
        <div className="results-header">
          <h3>Quiz Results</h3>
          <p>Sample student completion data</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Alias</th>
              <th>Quiz ID</th>
              <th>Score</th>
              <th>Percentage</th>
              <th>Completed At</th>
            </tr>
          </thead>

          <tbody>
            {sampleResults.map((result) => (
              <tr key={result.alias}>
                <td>{result.alias}</td>
                <td>{result.quizId}</td>
                <td>{result.score}/{result.total}</td>
                <td>
                  <span className="score-pill">{result.percentage}%</span>
                </td>
                <td>{result.completedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <style>{analyticsCss}</style>
    </div>
  );
}

const analyticsCss = `
.analytics-page {
  padding: 32px;
  background: #f8fafc;
  color: #0f172a;
  min-height: calc(100vh - 72px);
}

.analytics-header h2 {
  margin: 0;
  font-size: 32px;
  color: #0f172a;
  opacity: 1;
  font-weight: 800;
}

.analytics-header h2 {
  margin: 0;
  font-size: 30px;
}

.analytics-header p {
  margin: 6px 0 0;
  color: #64748b;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card,
.results-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}

.stat-card {
  padding: 22px;
}

.stat-card span {
  color: #64748b;
  font-size: 14px;
  font-weight: 600;
}

.stat-card strong {
  display: block;
  margin-top: 10px;
  font-size: 34px;
  color: #0f172a;
}

.results-card {
  padding: 24px;
}

.results-header h3 {
  margin: 0;
  font-size: 22px;
}

.results-header p {
  margin: 6px 0 18px;
  color: #64748b;
}

table {
  width: 100%;
  border-collapse: collapse;
  overflow: hidden;
}

th {
  text-align: left;
  padding: 14px;
  background: #f1f5f9;
  color: #334155;
  font-size: 14px;
}

td {
  padding: 14px;
  border-top: 1px solid #e2e8f0;
  color: #334155;
}

.score-pill {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
  font-weight: 700;
}

.primary {
  background: #1d4ed8;
  color: white;
  border: 0;
  border-radius: 10px;
  padding: 12px 18px;
  font-weight: 700;
  cursor: pointer;
}

.primary:hover {
  background: #1e40af;
}

@media (max-width: 900px) {
  .analytics-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .stats-row {
    grid-template-columns: 1fr;
  }

  table {
    font-size: 14px;
  }
}
`;
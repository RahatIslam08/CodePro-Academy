import React, { useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import axios from "axios";

const CodeEditor = () => {
  const editorRef = useRef(null);

  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:8080/api";

  // Handle editor instance
  const handleEditorMount = (editor) => {
    editorRef.current = editor;
  };

  // Analyze Code Function
  const analyzeCode = async () => {
    const code = editorRef.current?.getValue();

    if (!code || code.trim() === "") {
      setError("Please write some code before analyzing.");
      return;
    }

    setLoading(true);
    setError("");
    setOutput("");

    try {
      const response = await axios.post(`${API_URL}/code/analyze-code`, {
        code,
        language,
      });

      setOutput(JSON.stringify(response.data, null, 2));
    } catch (err) {
      console.error("Error analyzing code:", err);
      setError("Failed to analyze code. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen p-6 bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">AI Code Analyzer</h1>

      {/* Top Controls */}
      <div className="flex items-center gap-3 mb-4">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
        </select>

        <button
          onClick={analyzeCode}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          {loading ? "Analyzing..." : "Analyze Code"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Code Editor */}
        <div className="bg-white shadow rounded">
          <Editor
            height="500px"
            theme="vs-dark"
            language={language}
            onMount={handleEditorMount}
          />
        </div>

        {/* Output Panel */}
        <div className="bg-white shadow rounded p-4 overflow-auto h-[500px]">
          <h2 className="text-xl font-semibold mb-3">Analysis Result</h2>

          {error && (
            <div className="text-red-500 font-bold mb-2">{error}</div>
          )}

          <pre className="whitespace-pre-wrap text-sm">
            {output || "Your analysis result will appear here..."}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;

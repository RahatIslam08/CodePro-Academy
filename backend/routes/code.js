const express = require("express");
const router = express.Router();
const { exec, execSync, spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

/**
 * ===================================================================
 *     UNIVERSAL CODE ANALYZER & EXECUTION ENGINE
 *     Supports: JavaScript, Python, C++
 * ===================================================================
 */

router.post("/analyze-code", async (req, res) => {
  try {
    const { code } = req.body;

    if (!code || code.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Code input is required",
      });
    }

    const detected = detectLanguage(code);

    switch (detected) {
      case "JavaScript":
        return runJavaScript(code, res);

      case "Python":
        return runPython(code, res);

      case "C++":
        return runCpp(code, res);

      default:
        return res.status(200).json({
          success: true,
          message: "Language detected but execution not supported.",
          detectedLanguage: detected,
          output: "Execution not implemented for this language.",
          tips: getTips(detected),
          linesOfCode: code.split("\n").length,
        });
    }
  } catch (error) {
    console.error("Code Analyzer Error:", error);
    res.status(500).json({
      success: false,
      message: "Unexpected server error",
      error: error.message,
    });
  }
});

/* ================================================================
    1. JavaScript Runner
================================================================ */
function runJavaScript(code, res) {
  const file = tempFile("js");
  fs.writeFileSync(file, code);

  exec(`node "${file}"`, { timeout: 5000 }, (err, stdout, stderr) => {
    cleanup(file);
    sendOutput(res, "JavaScript", code, err, stdout, stderr);
  });
}

/* ================================================================
    2. Python Runner (Fast, Robust, Auto Python Version Detection)
================================================================ */
function runPython(code, res) {
  const file = tempFile("py");
  fs.writeFileSync(file, code);

  let pythonCmd = detectPython();

  const pyProcess = spawn(pythonCmd, [file], { timeout: 5000 });

  let stdout = "";
  let stderr = "";
  let killed = false;

  // kill long-running or infinite loop code
  const killTimer = setTimeout(() => {
    killed = true;
    try {
      pyProcess.kill();
    } catch (_) {}
  }, 5000);

  pyProcess.stdout.on("data", (data) => (stdout += data.toString()));
  pyProcess.stderr.on("data", (data) => (stderr += data.toString()));

  pyProcess.on("error", (err) => {
    cleanup(file);
    clearTimeout(killTimer);
    return sendOutput(res, "Python", code, err, "", "");
  });

  pyProcess.on("close", (exitCode) => {
    cleanup(file);
    clearTimeout(killTimer);

    let err = null;
    if (killed) err = new Error("Python execution timeout or infinite loop detected");
    else if (exitCode !== 0) err = new Error(stderr || "Python script failed");

    sendOutput(res, "Python", code, err, stdout, stderr);
  });
}

// Auto-detect the best Python command
function detectPython() {
  const cmds = ["py", "python", "python3"];
  for (let cmd of cmds) {
    try {
      execSync(`${cmd} --version`, { stdio: "ignore" });
      return cmd;
    } catch (_) {}
  }
  return "python"; // fallback
}

/* ================================================================
    3. C++ Runner
================================================================ */
function runCpp(code, res) {
  const file = tempFile("cpp");
  const output = file.replace(".cpp", ".out");

  fs.writeFileSync(file, code);

  // Compile
  exec(`g++ "${file}" -o "${output}"`, { timeout: 5000 }, (compileErr, _, compileStderr) => {
    if (compileErr) {
      cleanup(file);
      return sendOutput(res, "C++", code, compileErr, "", compileStderr);
    }

    // Execute
    exec(`"${output}"`, { timeout: 5000 }, (runErr, stdout, stderr) => {
      cleanup(file, output);
      sendOutput(res, "C++", code, runErr, stdout, stderr);
    });
  });
}

/* ================================================================
    Temporary File Helper
================================================================ */
function tempFile(ext) {
  return path.join(__dirname, `temp_${Date.now()}.${ext}`);
}

/* ================================================================
    Cleanup Helper
================================================================ */
function cleanup(...files) {
  files.forEach((f) => {
    try {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    } catch (_) {}
  });
}

/* ================================================================
    Output Formatting
================================================================ */
function sendOutput(res, lang, code, err, stdout, stderr) {
  res.status(200).json({
    success: true,
    message: "Execution finished",
    detectedLanguage: lang,
    output: stdout || stderr || err?.message || "No output",
    error: err ? err.message : null,
    tips: getTips(lang),
    linesOfCode: code.split("\n").length,
  });
}

/* ================================================================
    Language Detection
================================================================ */
function detectLanguage(code) {
  if (/console\.log|let |const |var |=>/.test(code)) return "JavaScript";
  if (/print\(|def |import /.test(code)) return "Python";
  if (/#include <iostream>|std::cout/.test(code)) return "C++";
  return "Unknown";
}

/* ================================================================
    Helpful Tips
================================================================ */
function getTips(lang) {
  return [
    `Write clean and readable ${lang} code.`,
    "Avoid deeply nested logic.",
    "Use meaningful variable names.",
    "Break code into reusable functions.",
    "Check variables before using them.",
  ];
}

module.exports = router;

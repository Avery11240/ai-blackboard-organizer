import React, { useState } from 'react';
import mammoth from 'mammoth'; // use mammoth for DOCX parsing

function App() {
  const [fileText, setFileText] = useState("");
  const [parsedWork, setParsedWork] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      // Read DOCX using Mammoth
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value;
      setFileText(text);
      sendToServer(text);
    } else {
      alert("Unsupported file type. Please upload DOCX.");
    }
  };

  const sendToServer = async (text) => {
    try {
      console.log("Sending text to server:", text);
      const res = await fetch("http://localhost:5000/parse-syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      console.log("Received from server:", data);
      setParsedWork(data.result);
    } catch (err) {
      console.error("Error sending to server:", err);
      setParsedWork("Failed to extract class work. Check console for details.");
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>AI Blackboard Organizer</h1>
      <input type="file" onChange={handleFileChange} />
      <h2>Parsed Class Work / Assignments:</h2>
      <pre>{parsedWork}</pre>
    </div>
  );
}

export default App;

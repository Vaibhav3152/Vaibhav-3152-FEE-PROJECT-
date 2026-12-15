import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function TerminalApp({ onOpenApp }) {
  const { user } = useAuth();
  const userName = user ? user.fullName.split(" ")[0].toLowerCase() : "guest";

  const [history, setHistory] = useState([
    { input: null, output: "Welcome to Nebula OS terminal. Type help to see what you can do." },
  ]);
  const [currentInput, setCurrentInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [history]);

  const runCommand = (rawInput) => {
    const input = rawInput.trim();
    const lowerInput = input.toLowerCase();

    if (lowerInput === "") {
      return;
    }

    if (lowerInput === "clear") {
      setHistory([]);
      return;
    }

    let output = "";

    if (lowerInput === "help") {
      output = "Available commands: help, date, whoami, echo <text>, open <app name>, clear";
    } else if (lowerInput === "date") {
      output = new Date().toString();
    } else if (lowerInput === "whoami") {
      output = userName;
    } else if (lowerInput.startsWith("echo ")) {
      output = input.slice(5);
    } else if (lowerInput.startsWith("open ")) {
      const appName = lowerInput.slice(5).trim();
      const wasOpened = onOpenApp(appName);
      output = wasOpened ? `Opening ${appName}...` : `Nebula OS: could not find an app called "${appName}"`;
    } else {
      output = `Nebula OS: command not found: ${input}`;
    }

    setHistory((oldHistory) => [...oldHistory, { input, output }]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(currentInput);
    setCurrentInput("");
  };

  const prompt = userName + "@nebula:~$";

  return (
    <div className="app">
      <div className="app__main terminal scroll">
        <div role="log" aria-label="Terminal output">
          {history.map((line, index) => (
            <div key={index} className="terminal__line">
              {line.input !== null && (
                <p className="terminal__prompt">
                  <span className="terminal__marker">{prompt}</span> {line.input}
                </p>
              )}
              <p className="terminal__output">{line.output}</p>
            </div>
          ))}
        </div>

        <form className="terminal__form" onSubmit={handleSubmit}>
          <span className="terminal__marker" aria-hidden="true">{prompt}</span>
          <input
            className="terminal__input"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            autoFocus
            autoComplete="off"
            spellCheck={false}
            aria-label="Terminal command input"
          />
        </form>
        <div ref={endRef}></div>
      </div>
    </div>
  );
}

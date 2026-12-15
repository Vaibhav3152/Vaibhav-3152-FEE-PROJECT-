import { useState } from "react";

const topics = [
  {
    title: "Opening apps",
    text: "Double-click an icon on the desktop (or press Enter on it) to open that app. You can also use the Start menu. Each app opens in its own window, and an app that is already open just comes to the front.",
  },
  {
    title: "Start menu",
    text: "Click Nebula OS at the bottom left, or press Ctrl+Space. Search for an app, open a recent one, jump to the cart, see your profile, open Settings or log out. Press Escape to close it.",
  },
  {
    title: "Moving a window",
    text: "Drag the title bar. With the keyboard, focus a window and use the arrow keys (hold Shift to move faster). On small screens windows fill the screen instead.",
  },
  {
    title: "Minimizing, maximizing, closing",
    text: "Use the buttons in the top right corner of a window. Double-clicking the title bar maximizes or restores it. A minimized window keeps everything you typed.",
  },
  {
    title: "The taskbar",
    text: "Open apps appear along the bottom. Click one to bring it to the front, click the front one to minimize it. On the right you find the network status, your cart, the theme switch and the clock.",
  },
  {
    title: "Keyboard shortcuts",
    text: "Ctrl+Space opens the Start menu. Alt+Tab (or Alt+` where your system keeps Alt+Tab for itself) switches windows, add Shift to go backwards. Escape closes menus and dialogs. Ctrl+S saves a note while you are in Notes.",
  },
  {
    title: "Shop, Movies, Register, Dashboard",
    text: "These apps open in windows too, and show up in the taskbar. Each one has its own pages and the address bar follows the window you are using. The dashboard needs a (demo) login.",
  },
  {
    title: "Terminal commands",
    text: "Open the Terminal app and type help to see the list of commands it understands.",
  },
  {
    title: "Is the login secure?",
    text: "No. The accounts are a demonstration that lives in your browser's localStorage. Never use a real password in Nebula OS.",
  },
];

export default function HelpApp() {
  const [openTopic, setOpenTopic] = useState(0);

  const toggleTopic = (index) => {
    setOpenTopic(openTopic === index ? -1 : index);
  };

  return (
    <div className="app">
      <div className="app__main scroll help">
        <h3>Nebula OS Help</h3>
        <p className="hint">A quick guide to getting around.</p>

        <ul className="help__list">
          {topics.map((topic, index) => (
            <li key={topic.title} className="help__item">
              <button
                type="button"
                className="help__question"
                onClick={() => toggleTopic(index)}
                aria-expanded={openTopic === index}
                aria-controls={"help-answer-" + index}
              >
                {topic.title}
              </button>

              {openTopic === index && (
                <p id={"help-answer-" + index} className="help__answer">{topic.text}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

import { useState, useRef, useEffect } from "react";

export default function Dropdown({ buttonText, items, align = "left" }) {
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const closeIfClickedOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", closeIfClickedOutside);
    return () => document.removeEventListener("mousedown", closeIfClickedOutside);
  }, []);

  useEffect(() => {
    if (isOpen) boxRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [isOpen]);

  const menuItems = () => Array.from(boxRef.current?.querySelectorAll('[role="menuitem"]') || []);

  const handleKeyDown = (e) => {
    if (e.key === "Escape" && isOpen) {
      e.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      const list = menuItems();
      const index = list.indexOf(document.activeElement);
      const next = e.key === "ArrowDown" ? (index + 1) % list.length : (index - 1 + list.length) % list.length;
      list[next]?.focus();
    }
  };

  return (
    <div className="dropdown" ref={boxRef} onKeyDown={handleKeyDown}>
      <button
        type="button"
        className="btn"
        ref={buttonRef}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {buttonText} <span aria-hidden="true">&#9662;</span>
      </button>

      {isOpen && (
        <ul className={"dropdown__menu dropdown__menu--" + align} role="menu">
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button"
                role="menuitem"
                className={"dropdown__item" + (item.isActive ? " dropdown__item--active" : "")}
                onClick={() => {
                  item.onClick();
                  setIsOpen(false);
                  buttonRef.current?.focus();
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

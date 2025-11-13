import { useState, useEffect } from "react";

const TypingText = ({ text, speed = 100, delay = 1500, className = "" }) => {
  const [displayText, setDisplayText] = useState("");
  const [index, setIndex] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (!show) {
      setTimeout(() => {
        setDisplayText("");
        setIndex(0);
        setShow(true);
      }, 1000);
      return;
    }

    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText((prev) => prev + text[index]);
        setIndex(index + 1);
      }, speed);

      return () => clearTimeout(timeout);
    } else {
      setTimeout(() => setShow(false), delay);
    }
  }, [index, show, text, speed, delay]);

  return <p className={`text-white font-medium ${className}`}>{displayText}</p>;
};

export default TypingText;

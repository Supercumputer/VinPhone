import React, { useRef, useEffect } from "react";
import { Input } from "antd";

const OTPInput = ({ value, onChange, length = 6 }) => {
  const inputRefs = useRef([]);

  // Khởi tạo refs cho các ô input
  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
  }, [length]);

  const handleChange = (index, e) => {
    const newValue = e.target.value;
    if (newValue.length > 1) return; // Giới hạn 1 ký tự

    const newOtp = value.split("");
    newOtp[index] = newValue;
    onChange(newOtp.join(""));

    // Chuyển focus sang ô tiếp theo nếu nhập xong
    if (newValue && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    const pastedData = e.clipboardData.getData("text").slice(0, length);
    onChange(pastedData);
    inputRefs.current[length - 1].focus();
  };

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      {Array.from({ length }).map((_, index) => (
        <Input
          key={index}
          maxLength={1}
          value={value[index] || ""}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          ref={(el) => (inputRefs.current[index] = el)}
          style={{ width: "40px", textAlign: "center" }}
        />
      ))}
    </div>
  );
};

export default OTPInput;
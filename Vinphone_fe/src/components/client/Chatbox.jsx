import { useEffect } from "react";
const Chatbot = ({ tawkLink }) => {
  useEffect(() => {
    // Kiểm tra nếu script đã tồn tại để tránh nhúng lại nhiều lần
    if (document.getElementById("tawk-to-script")) return;

    var script = document.createElement("script");
    script.id = "tawk-to-script";
    script.async = true;
    script.src = tawkLink || "";
    // script.src = tawkLink || "https://embed.tawk.to/67dadfd9b0f0ad190dad2cd9/1imnfkqkd";
    script.charset = "UTF-8";
    script.setAttribute("crossorigin", "*");
    document.body.appendChild(script);

    script.onload = () => {
      console.log("Tawk.to đã tải thành công!");
    };
  }, []);
  return ;
};

export default Chatbot;

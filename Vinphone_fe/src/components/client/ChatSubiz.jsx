import { useEffect } from "react";

const ChatSubiz = ({ smartsuppKey }) => {
  useEffect(() => {
    if (document.getElementById("smartsupp-script")) return;

    window._smartsupp = window._smartsupp || {};
    window._smartsupp.key = smartsuppKey;

    const script = document.createElement("script");
    script.id = "smartsupp-script";
    script.async = true;
    script.src = "https://www.smartsuppchat.com/loader.js?";
    script.charset = "UTF-8";
    document.body.appendChild(script);

    script.onload = () => {
      console.log("Smartsupp đã tải thành công!");
    };
  }, [smartsuppKey]);

  return null;
};

export default ChatSubiz;

import { Link, Outlet, useLocation } from "react-router-dom";

import { Header, Footer } from "../../components/client";
// import Chatbot from "../../components/client/Chatbox";
import { ArrowUpOutlined } from "@ant-design/icons";
import { useEffect, useRef } from "react";
import Chatbot from "../../components/client/Chatbox";
import { useSelector } from "react-redux";
import SpinWheel from "../../components/client/SpinWheel";
import ChatSubiz from "./../../components/client/ChatSubiz";

function DefaultLayout() {
  const { settings } = useSelector((state) => state.setting);
  const topRef = useRef();
  const location = useLocation();
  // Auto scroll to top on route change
  useEffect(() => {
    try {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } catch (error) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [location]);

  const scrollToTop = () => {
    try {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } catch (error) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  return (
    <div
      ref={topRef}
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: settings?.color_theme || "#F3F4F6" }}
    >
      <Header />
      <Outlet />
      <Footer />
      {settings?.is_voucher === "1" && (
         <SpinWheel />
      )}
     
      {settings?.is_used_tawk === "1" && (
        <ChatSubiz smartsuppKey={settings?.tawk_link} />
      )}

      {/* Nút Back to Top - góc phải dưới, bên trái icon Zalo một chút */}
      <div className="fixed bottom-20 right-6 z-50">
        <button
          onClick={scrollToTop}
          className="w-10 h-10 mb-8 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg hover:bg-red-700 transition-all duration-300"
          aria-label="Back to top"
        >
          <ArrowUpOutlined className="text-xl" />
        </button>
      </div>

      {/* Icon Zalo - nổi bên phải màn hình, dưới cùng */}
      {settings?.is_zalo === "1" && (
        <div className="fixed bottom-6 right-6 z-50">
          <Link
            to={settings?.link_zalo}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Icon_of_Zalo.svg/2048px-Icon_of_Zalo.svg.png"
              alt="Zalo"
              className="w-12 h-12 mr-14"
            />
          </Link>
        </div>
      )}
    </div>
  );
}

export default DefaultLayout;

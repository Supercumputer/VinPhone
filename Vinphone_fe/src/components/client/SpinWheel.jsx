

import { useState, useRef } from "react";
import { CloseOutlined } from "@ant-design/icons";

const SpinWheel = () => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    agree: true,
  });
  const [isSpinning, setIsSpinning] = useState(false);
  const wheelRef = useRef(null);
  const [rotationDegree, setRotationDegree] = useState(0);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.name ||
      !formData.phone ||
      !formData.email ||
      !formData.agree
    ) {
      alert(
        "Vui lòng nhập đầy đủ thông tin và đồng ý nhận thông tin khuyến mãi!"
      );
      return;
    }

    // Spin the wheel
    spinWheel();
  };

  const spinWheel = () => {
    if (isSpinning) return;

    setIsSpinning(true);

    // Random rotation between 2 and 5 full rotations plus a random segment
    const fullRotations = 2 + Math.floor(Math.random() * 3);
    const randomSegment = Math.floor(Math.random() * 360);
    const totalRotation = fullRotations * 360 + randomSegment;

    // Add to current rotation to keep track of total rotation
    const newRotation = rotationDegree + totalRotation;
    setRotationDegree(newRotation);

    // Reset spinning state after animation completes
    setTimeout(() => {
      setIsSpinning(false);
      // Here you would determine which prize was won based on the final position
    }, 5000);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-5 left-5 text-white font-bold py-2  transition z-50"
      >
        <div className="w-16 h-16 rounded-full overflow-hidden relative animate-zoom">
          <img
            src="https://viethansecurity.com/media/news/1905_chuong-trinh-vong-quay-may-man-trung-bia-tiger-tai-viet-han.jpg"
            alt="Random"
            className="w-full h-full object-cover"
          />
        </div>
      </button>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
          onClick={() => setShowModal(false)}
        >
          <div
            className="relative w-[90%] max-w-[800px] overflow-hidden rounded-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-2 right-2 z-10 text-white"
            >
              <CloseOutlined className="h-6 w-6" />
            </button>

            <div className="bg-gradient-to-r from-red-600 to-red-500 p-6 rounded-lg flex flex-col md:flex-row">
              {/* Wheel Section */}
              <div className="flex-1 flex items-center justify-center p-4 relative">
                <div
                  ref={wheelRef}
                  className="w-[280px] h-[280px] md:w-[320px] md:h-[320px] relative drop-shadow-xl"
                  style={{
                    transform: `rotate(${rotationDegree}deg)`,
                    transition: isSpinning
                      ? "transform 5s cubic-bezier(0.1, 0.7, 0.1, 1)"
                      : "none",
                  }}
                >
                  {/* Outer Rim */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 p-2">
                    <div className="w-full h-full rounded-full bg-gradient-to-b from-gray-100 to-gray-300 p-2">
                      {/* Wheel Image */}
                      <div className="w-full h-full rounded-full overflow-hidden relative bg-white">
                        <svg viewBox="0 0 400 400" className="w-full h-full">
                          <defs>
                            {/* Gradient cho các segment */}
                            <linearGradient
                              id="redGrad"
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop
                                offset="0%"
                                style={{ stopColor: "#ff3333", stopOpacity: 1 }}
                              />
                              <stop
                                offset="100%"
                                style={{ stopColor: "#cc0000", stopOpacity: 1 }}
                              />
                            </linearGradient>
                            <linearGradient
                              id="whiteGrad"
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              <stop
                                offset="0%"
                                style={{ stopColor: "#ffffff", stopOpacity: 1 }}
                              />
                              <stop
                                offset="100%"
                                style={{ stopColor: "#f0f0f0", stopOpacity: 1 }}
                              />
                            </linearGradient>

                            {/* Tạo 1 đường tròn vô hình để chạy text */}
                            <path
                              id="circlePath"
                              d="M200,200 m-150,0 a150,150 0 1,1 300,0 a150,150 0 1,1 -300,0"
                            />
                          </defs>

                          {/* Các segment (giữ nguyên như bạn vẽ) */}
                          <path
                            d="M200,200 L200,0 A200,200 0 0,1 342.8,57.2 Z"
                            fill="url(#redGrad)"
                          />
                          <path
                            d="M200,200 L342.8,57.2 A200,200 0 0,1 400,200 Z"
                            fill="url(#whiteGrad)"
                          />
                          <path
                            d="M200,200 L400,200 A200,200 0 0,1 342.8,342.8 Z"
                            fill="url(#redGrad)"
                          />
                          <path
                            d="M200,200 L342.8,342.8 A200,200 0 0,1 200,400 Z"
                            fill="url(#whiteGrad)"
                          />
                          <path
                            d="M200,200 L200,400 A200,200 0 0,1 57.2,342.8 Z"
                            fill="url(#redGrad)"
                          />
                          <path
                            d="M200,200 L57.2,342.8 A200,200 0 0,1 0,200 Z"
                            fill="url(#whiteGrad)"
                          />
                          <path
                            d="M200,200 L0,200 A200,200 0 0,1 57.2,57.2 Z"
                            fill="url(#redGrad)"
                          />
                          <path
                            d="M200,200 L57.2,57.2 A200,200 0 0,1 200,0 Z"
                            fill="url(#whiteGrad)"
                          />

                          {/* Center Circle */}
                          <circle
                            cx="200"
                            cy="200"
                            r="50"
                            fill="#d10000"
                            stroke="#ffd700"
                            strokeWidth="4"
                          />
                          <text
                            x="200"
                            y="195"
                            textAnchor="middle"
                            fill="white"
                            fontWeight="bold"
                            fontSize="18"
                          >
                            100%
                          </text>
                          <text
                            x="200"
                            y="220"
                            textAnchor="middle"
                            fill="#ffd700"
                            fontSize="14"
                            fontWeight="bold"
                          >
                            CÓ QUÀ
                          </text>

                          {/* Text chạy theo vòng tròn */}
                          <text fontSize="16" fontWeight="bold" fill="white">
                            <textPath href="#circlePath" startOffset="6%">
                              10%
                            </textPath>
                          </text>
                          <text fontSize="16" fontWeight="bold" fill="#cc0000">
                            <textPath href="#circlePath" startOffset="18%">
                              5%
                            </textPath>
                          </text>
                          <text fontSize="16" fontWeight="bold" fill="white">
                            <textPath href="#circlePath" startOffset="31%">
                              15%
                            </textPath>
                          </text>
                          <text fontSize="16" fontWeight="bold" fill="#cc0000">
                            <textPath href="#circlePath" startOffset="43%">
                              2%
                            </textPath>
                          </text>
                          <text fontSize="16" fontWeight="bold" fill="white">
                            <textPath href="#circlePath" startOffset="56%">
                              5%
                            </textPath>
                          </text>
                          <text fontSize="16" fontWeight="bold" fill="#cc0000">
                            <textPath href="#circlePath" startOffset="68%">
                              20%
                            </textPath>
                          </text>
                          <text fontSize="16" fontWeight="bold" fill="white">
                            <textPath href="#circlePath" startOffset="81%">
                              10%
                            </textPath>
                          </text>
                          <text fontSize="16" fontWeight="bold" fill="#cc0000">
                            <textPath href="#circlePath" startOffset="93%">
                              15%
                            </textPath>
                          </text>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Enhanced Pointer */}
                <div
                  className="absolute"
                  style={{
                    top: "calc(50% - 20px)",
                    right: "calc(50% - 170px)",
                  }}
                >
                  <div className="relative">
                    <div className="w-0 h-0 border-t-[20px] border-t-transparent border-b-[20px] border-b-transparent border-r-[40px] border-r-yellow-500 drop-shadow-md"></div>
                    <div className="absolute -top-2 -right-2 w-4 h-4 bg-yellow-600 rounded-full border-2 border-white"></div>
                  </div>
                </div>
              </div>

              {/* Form Section */}
              <div className="flex-1 p-4">
                <h2 className="text-2xl font-bold text-center mb-4 text-white">
                  XOAY SAY MÊ
                  <br />
                  <span className="text-yellow-300">VOUCHER CỰC PHÊ</span>
                </h2>
                <p className="text-white text-center mb-4 text-sm">
                  Tặng khách hàng mới
                </p>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    type="text"
                    name="name"
                    placeholder="Họ và Tên"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-md text-gray-800"
                  />

                  <div className="flex">
                    <div className="bg-white rounded-l-md border-r border-gray-300 flex items-center px-3">
                      <span className="text-gray-500">VN</span>
                      <span className="mx-1 text-gray-400">|</span>
                      <span className="text-gray-500">(+84)</span>
                    </div>
                    <input
                      type="text"
                      name="phone"
                      placeholder="Số điện thoại"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full p-3 rounded-r-md text-gray-800"
                    />
                  </div>

                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full p-3 border rounded-md text-gray-800"
                  />

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="agree"
                      id="agree"
                      checked={formData.agree}
                      onChange={handleInputChange}
                      className="w-5 h-5 accent-yellow-500"
                    />
                    <label htmlFor="agree" className="text-sm text-white">
                      Tôi đồng ý nhận thông tin khuyến mãi
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-red-700 py-3 rounded-md hover:from-yellow-500 hover:to-yellow-600 transition font-bold text-lg"
                  >
                    SĂN NGAY
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SpinWheel;

import { useState, useEffect } from "react";
import orderApi from "../../api/orderApi";
import { Button } from "antd";
import statusApi from "../../api/statusApi";
import {
  ClockCircleOutlined,
  CheckOutlined,
  CheckCircleOutlined,
  SmileOutlined,
} from "@ant-design/icons";

import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  formatCurrency,
  formatPercent,
} from "../../utils/formatCurency";
import Img from "./../../components/client/Img";

const stepIcons = [
  <ClockCircleOutlined className="text-4xl" />,
  <CheckOutlined className="text-4xl" />,
  <CheckCircleOutlined className="text-4xl" />,
  <SmileOutlined className="text-4xl" />,
];

const LookUpOrders = () => {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [showRecipientInfo, setShowRecipientInfo] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statuses, setStatuses] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  // Hàm để lấy giá trị của tracking_number từ query string
  const getQueryParam = (param) => {
    const urlParams = new URLSearchParams(location.search);
    return urlParams.get(param);
  };

  // Lấy giá trị tracking_number
  const trackingNumber = getQueryParam("tracking_number");

  // Load search history from localStorage and statuses on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("orderSearchHistory");
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory));
    }

    const fetchStatuses = async () => {
      try {
        const response = await statusApi.getAllNoPaging();
        const statusesData = response.data.statuses || [];
        console.log("Statuses from API:", statusesData);
        setStatuses(statusesData);
      } catch (error) {
        console.error("Error fetching statuses:", error);
      }
    };
    fetchStatuses();
  }, []);

  // Save search history to localStorage
  const saveSearchHistory = (newHistory) => {
    localStorage.setItem("orderSearchHistory", JSON.stringify(newHistory));
  };

  const generateStatusOrder = (statuses) => {
    console.log("check statuses:", statuses);
    return statuses.reduce((acc, status, index) => {
      acc[status.id] = index;
      return acc;
    }, {});
  };

  const getCurrentStep = (statusId, statuses) => {
    console.log("Status ID:", statusId);
    if (!statuses || statuses.length === 0) return 0;
    const statusOrder = generateStatusOrder(statuses);
    console.log("Status Order:", statusOrder);
    let step = statusOrder[statusId] || 0;
    // Ánh xạ các bước lớn hơn 3 vào bước cuối (index 3) cho timeline 4 bước
    if (step > 3) step = 3;
    return step;
  };

  const handlerCheckOrder = async (idOrder) => {
    if (statuses.length === 0) {
      setError("Đang tải danh sách trạng thái, vui lòng thử lại sau!");
      return;
    }
    setLoading(true);
    try {
      setSearchParams({ tracking_number: idOrder });
      let res = await orderApi.checkOrder(idOrder);
      console.log("Order response:", res);
      if (res && res.success) {
        setOrder(res.data);
        setError("");
        setShowRecipientInfo(false);

        const statusId = res.data.statuses?.[0]?.id;
        console.log("Status ID from order:", statusId);
        console.log("Current Step:", getCurrentStep(statusId, statuses));
        setCurrentStep(getCurrentStep(statusId, statuses));

        const newHistory = [
          {
            id: idOrder,
            tracking_number: res.data.tracking_number,
            timestamp: new Date().toISOString(),
          },
          ...searchHistory.filter((item) => item.id !== idOrder),
        ].slice(0, 5);
        setSearchHistory(newHistory);
        saveSearchHistory(newHistory);
      } else {
        setOrder(null);
        setError("Không tìm thấy đơn hàng!");
      }
    } catch (error) {
      setError("Không tìm thấy đơn hàng!");
      console.error("Error checking order:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProductInfo = (product) => {
    try {
      if (!product.meta_data) return null;

      const metaData = JSON.parse(product.meta_data);
      if (!metaData.product) return null;

      return {
        name: metaData.product.name || product.product?.name,
        slug: metaData.product.slug,
        img_path: metaData.product.img_path || product.product?.img_path,
        attributes: metaData.product_variant?.attributes || [],
      };
    } catch (error) {
      console.error("Error parsing product meta_data:", error);
      return null;
    }
  };

  const deleteHistoryItem = (id) => {
    const updatedHistory = searchHistory.filter((item) => item.id !== id);
    setSearchHistory(updatedHistory);
    saveSearchHistory(updatedHistory);
  };

  const selectHistoryItem = (id) => {
    setOrderId(id);
    setShowHistoryModal(false);
    handlerCheckOrder(id);
  };

  useEffect(() => {
    if (trackingNumber && statuses.length > 0) {
      handlerCheckOrder(trackingNumber);
    }
  }, [trackingNumber, statuses]);

  const getAttributes = (item) => {
    const productInfo = getProductInfo(item);
    return productInfo?.attributes || [];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const displayHiddenInfo = (value) => {
    if (!value) return "********";
    if (showRecipientInfo) return value;
    if (value.length <= 4) return value.charAt(0) + "****";
    const firstTwo = value.substring(0, 2);
    const lastTwo = value.substring(value.length - 2);
    return firstTwo + "****" + lastTwo;
  };

  console.log("Order:", order);

  return (
    <div className="w-full h-full mx-auto p-6 bg-gray-100">
      <div className="max-w-[1200px] mx-auto bg-white p-4 rounded-lg">
        <h1 className="text-2xl font-bold mb-4 text-center">
          Tra cứu đơn hàng
        </h1>
        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-6 flex space-x-2">
          <input
            type="text"
            placeholder="Nhập mã đơn hàng..."
            className="w-full p-2 border rounded-lg outline-none"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
          />
          <Button
            size="large"
            loading={loading}
            onClick={() => handlerCheckOrder(orderId)}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          >
            Tìm
          </Button>
          <button
            onClick={() => setShowHistoryModal(true)}
            className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300"
            title="Xem lịch sử tìm kiếm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>
        </div>

        {/* History Modal */}
        {showHistoryModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md w-full">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Lịch sử tìm kiếm</h2>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              {searchHistory.length === 0 ? (
                <p className="text-gray-500">Chưa có lịch sử tìm kiếm.</p>
              ) : (
                <ul className="space-y-2">
                  {searchHistory.map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between items-center p-2 hover:bg-gray-100 rounded"
                    >
                      <div
                        className="cursor-pointer"
                        onClick={() => selectHistoryItem(item.id)}
                      >
                        <p className="font-medium">{item.tracking_number}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(item.timestamp)}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteHistoryItem(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Xóa
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && <p className="text-red-500 text-center">{error}</p>}

        {/* Order Details */}
        {order && (
          <div className="mx-4">
            {/* Status Timeline */}
            {statuses.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <div className="grid grid-cols-4 gap-4">
                  {statuses.slice(0, 4).map((status, index) => (
                    <div
                      key={status.id}
                      className="relative flex flex-col items-center text-center"
                    >
                      {index < 3 && (
                        <div
                          className={`absolute top-10 left-1/2 w-full h-1 z-0 ${
                            index < currentStep ? "bg-blue-500" : "bg-gray-200"
                          }`}
                        ></div>
                      )}
                      <div
                        className={`z-10 flex items-center justify-center w-20 h-20 rounded-full ${
                          index < currentStep
                            ? "bg-blue-500 text-white"
                            : index === currentStep
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {stepIcons[index]}
                      </div>
                      <div className="mt-2 text-sm font-medium">
                        <p
                          className={
                            index === currentStep
                              ? "text-blue-600"
                              : "text-gray-700"
                          }
                        >
                          {status.name}
                        </p>
                        {index === currentStep && (
                          <p className="text-xs text-gray-500 mt-1">
                            {status.descriptions}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              {/* Order Info */}
              <div className="border-2 rounded-lg p-4">
                <h2 className="text-xl font-semibold mb-2">
                  Thông tin đơn hàng
                </h2>
                <div className="flex justify-between text-base mt-2">
                  <strong>Mã đơn:</strong>
                  <p>{order.tracking_number}</p>
                </div>
                <div className="flex justify-between text-base mt-2">
                  <strong>Ngày đặt hàng:</strong>
                  <p>{formatDate(order.created_at)}</p>
                </div>
                <div className="flex justify-between text-base mt-2">
                  <strong>Hình thức thanh toán:</strong>
                  <p>
                    {order.payment_method === "vnp"
                      ? "Thanh toán VNPAY"
                      : "Thanh toán khi nhận hàng"}
                  </p>
                </div>
                <div className="flex justify-between text-base mt-2">
                  <strong>Trạng thái:</strong>
                  <p>
                    <span
                      className={`ml-2 px-2 py-1 rounded text-white ${
                        order.statuses[0].id === 1
                          ? "bg-blue-500"
                          : order.statuses[0].id === 2
                          ? "bg-yellow-500"
                          : order.statuses[0].id === 3
                          ? "bg-orange-500"
                          : order.statuses[0].id === 4
                          ? "bg-purple-500"
                          : order.statuses[0].id === 5
                          ? "bg-red-500"
                          : order.statuses[0].id === 6
                          ? "bg-green-500"
                          : "bg-gray-500"
                      }`}
                    >
                      {order.statuses[0].name}
                    </span>
                  </p>
                </div>
              </div>

              {/* Recipient Info */}
              <div className="border-2 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl font-semibold">
                    Thông tin người nhận
                  </h2>
                </div>
                <div className="flex justify-between text-base mt-2">
                  <strong>Tên:</strong>
                  <p>
                    {showRecipientInfo
                      ? order.user_name
                      : displayHiddenInfo(order.user_name)}
                  </p>
                </div>
                <div className="flex justify-between text-base mt-2">
                  <strong>Số điện thoại:</strong>
                  <p>
                    {showRecipientInfo
                      ? order.user_phone
                      : displayHiddenInfo(order.user_phone)}
                  </p>
                </div>
                <div className="flex justify-between text-base mt-2">
                  <strong>Email:</strong>
                  <p>
                    {showRecipientInfo
                      ? order.user_email
                      : displayHiddenInfo(order.user_email)}
                  </p>
                </div>
                <div className="flex justify-between text-base mt-2">
                  <strong>Địa chỉ:</strong>
                  <p>
                    {showRecipientInfo
                      ? order.user_address
                      : displayHiddenInfo(order.user_address)}
                  </p>
                </div>
              </div>
            </div>
            {/* Products */}
            <h2 className="text-xl font-semibold my-6">
              Sản phẩm trong đơn hàng
            </h2>
            <div className="grid grid-cols-6 gap-6">
              <div className="col-span-4">
                {order.order_details.map((product) => {
                  const productInfo = getProductInfo(product);
                  const attributes = getAttributes(product);

                  if (!productInfo) return null;
                  return (
                    <div
                      key={product.id}
                      className="flex justify-between items-center p-4 border-b-2"
                    >
                      <div className="flex gap-4 items-center">
                        <div className="border rounded-md p-2">
                          <Img
                            className="w-16 h-16 object-cover rounded-md"
                            src={productInfo.img_path}
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-base hover:text-red-600">
                            <Link to={`/product/${productInfo.slug}`}>
                              {productInfo.name}
                            </Link>
                          </p>
                          {attributes.length > 0 && (
                            <p className="text-sm text-gray-800">
                              {attributes.map((attr) => attr.name).join(", ")}
                            </p>
                          )}
                          <p className="text-gray-600">x {product.quantity}</p>
                        </div>
                      </div>
                      <p className="text-gray-900 font-semibold text-lg">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="col-span-2 border-2 rounded-md p-4">
                <h2 className="text-lg font-semibold">Thông tin đơn hàng</h2>
                <div className="mt-2 flex justify-between">
                  <p className="text-sm text-gray-400">Tổng tiền</p>
                  <p className="text-base text-gray-600 font-medium">
                    {formatCurrency(order.total_price)}
                  </p>
                </div>
                <div className="mt-2 flex justify-between">
                  <p className="text-sm text-gray-400">Giảm giá</p>
                  <p className="text-base text-gray-600 font-medium">
                    {order.voucher_code ? (order.voucher_type === "percent" ? formatPercent(order.voucher_value) : formatCurrency(order.voucher_value)) : "Không có"}
                     
                  </p>
                </div>
                <div className="mt-2 flex justify-between">
                  <p className="text-sm text-gray-400">Tiền sau giảm giá</p>
                  <p className="text-base text-gray-600 font-medium">
                    {formatCurrency(order.final_price)}
                  </p>
                </div>
                <div className="mt-4 border-t-2 flex justify-between py-2">
                  <p className="text-lg font-semibold">Thành tiền</p>
                  <p className="text-lg text-red-600 font-semibold">
                    {formatCurrency(order.final_price)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LookUpOrders;
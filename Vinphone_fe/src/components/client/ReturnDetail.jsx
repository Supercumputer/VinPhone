import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button, Image, Tag, message, Divider, Row, Col, Modal } from "antd";
import { ArrowLeftOutlined, CloseOutlined } from "@ant-design/icons";
import returnApi from "../../api/returnApi";
import dayjs from "dayjs";
import { formatCurrency } from "../../utils/formatCurency";
import Img from "./Img";

const ReturnDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [returnRequest, setReturnRequest] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReturnDetail = async () => {
    try {
      setLoading(true);
      const response = await returnApi.getReturnById(id);
      setReturnRequest(response.data);
    } catch (error) {
      message.error("Lỗi khi tải chi tiết hoàn trả");
      console.error("Error fetching return detail:", error);
      navigate("/user/profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturnDetail();
  }, [id]);

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "orange";
      case "approved":
        return "blue";
      case "rejected":
        return "red";
      case "refunded":
        return "green";
      default:
        return "gray";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "pending":
        return "Chờ xử lý";
      case "approved":
        return "Đã duyệt";
      case "rejected":
        return "Đã từ chối";
      case "refunded":
        return "Đã hoàn thành";
      default:
        return status || 'N/A';
    }
  };

  const getReasonText = (reason) => {
    const reasons = {
      product_defect: "Sản phẩm bị lỗi",
      wrong_item: "Sai mặt hàng",
      not_as_described: "Sản phẩm không giống mô tả",
      change_of_mind: "Không thích sản phẩm này nữa",
    };
    return reasons[reason] || reason || 'N/A';
  };

  const parseMetaData = (metaData) => {
    try {
      return JSON.parse(metaData) || {};
    } catch (e) {
      return { product: { name: "N/A", price: 0, img_path: "" }, product_variant: { attributes: [] } };
    }
  };

  const getFullImageUrl = (path) => {
    if (!path) return "https://placehold.co/120x120?text=No+Image";
    if (path.startsWith("http") || path.startsWith("https")) return path;
    return `${import.meta.env.VITE_REACT_APP_API_URL}/storage/${path}`;
  };

  const handleCancelReturn = () => {
    Modal.confirm({
      title: "Xác nhận hủy yêu cầu",
      content: "Bạn có chắc chắn muốn hủy yêu cầu hoàn trả này không?",
      okText: "Xác nhận",
      cancelText: "Hủy bỏ",
      okButtonProps: { className: "bg-blue-500" },
      onOk: async () => {
        try {
          await returnApi.cancelReturn(returnRequest.id);
          message.success("Đã hủy yêu cầu hoàn trả");
          navigate("/user/profile");
        } catch (error) {
          message.error("Lỗi khi hủy yêu cầu hoàn trả");
        }
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-sm min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/user/profile")}
          className="flex items-center text-gray-600 hover:text-gray-800 text-base"
        >
          Quay lại
        </Button>

        {returnRequest?.status === "pending" && (
         <Button
         type="primary"
         danger
         icon={<CloseOutlined />}
         onClick={handleCancelReturn}
         className="flex items-center"
       >
         Hủy yêu cầu
       </Button>
        )}
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              <div className="h-6 bg-gray-200 rounded w-2/3"></div>
            </div>
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              <div className="h-6 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
      ) : returnRequest ? (
        <div className="space-y-8">
          <div className="flex justify-between items-center border-b pb-4">
            <h1 className="text-2xl font-semibold text-gray-800">
              Yêu cầu hoàn trả #{returnRequest.return_code}
            </h1>
            <Tag
              color={getStatusColor(returnRequest.status)}
              className="text-sm py-1 px-3 rounded-full font-medium"
            >
              {getStatusText(returnRequest.status)}
            </Tag>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Mã đơn hàng</h3>
                <p className="mt-1 text-gray-900 font-medium">
                  {returnRequest.order?.tracking_number || "N/A"}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Ngày yêu cầu</h3>
                <p className="mt-1 text-gray-900 font-medium">
                  {dayjs(returnRequest.created_at).format("DD/MM/YYYY HH:mm")}
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Lý do</h3>
                <p className="mt-1 text-gray-900 font-medium">
                  {getReasonText(returnRequest.reason)}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Mô tả</h3>
                <p className="mt-1 text-gray-900 font-medium">
                  {returnRequest.description || "Không có mô tả"}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="flex justify-between items-end mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Thông tin sản phẩm
              </h3>
              <Link
                to={`/order-detail/${returnRequest.order?.id}`}
                className="bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
              >
                Chi tiết đơn hàng
              </Link>
            </div>
            {returnRequest.order_detail && (
              <div className="flex items-start space-x-6 bg-gray-50 p-4 rounded-lg">
                <Img className="h-[120px] w-auto rounded-md border object-cover" src={parseMetaData(returnRequest.order_detail.meta_data).product?.img_path} />
                <div className="space-y-2">
                  <h4 className="text-lg font-medium text-gray-900">
                    {parseMetaData(returnRequest.order_detail.meta_data).product?.name || "N/A"}
                  </h4>
                  {parseMetaData(returnRequest.order_detail.meta_data).product_variant?.attributes?.length > 0 && (
                    <p className="text-gray-600">
                      {parseMetaData(returnRequest.order_detail.meta_data)
                        .product_variant.attributes.map(attr => attr.name)
                        .join(", ") || "N/A"}
                    </p>
                  )}
                  <p className="text-gray-600">
                    Giá:{" "}
                    {formatCurrency(returnRequest.order_detail.total_price || 0)}
                  </p>
                  <p className="text-gray-600">
                    Số lượng hoàn trả: {returnRequest.quantity || 0}
                  </p>
                  
                </div>
              </div>
            )}
          </div>

          {returnRequest.admin_note && (
            <div className="border border-gray-200 p-4 rounded-lg bg-gray-50">
              <h3 className="text-sm font-medium text-gray-700">
                Phản hồi từ quản trị viên
              </h3>
              <p className="mt-2 text-gray-600">{returnRequest.admin_note}</p>
            </div>
          )}

          {returnRequest.status === "refunded" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-green-50 p-4 rounded-lg">
              <div>
                <h3 className="text-sm font-medium text-green-800">Số tiền hoàn</h3>
                <p className="mt-1 text-green-700 font-medium">
                  {formatCurrency(returnRequest.refund_amount || 0)}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-green-800">Phương thức hoàn tiền</h3>
                <p className="mt-1 text-green-700 font-medium">
                  {returnRequest.refund_method === "bank_transfer"
                    ? "Chuyển khoản ngân hàng"
                    : returnRequest.refund_method === "cash"
                      ? "Tiền mặt"
                      : returnRequest.refund_method || "N/A"}
                </p>
              </div>
            </div>
          )}

          {returnRequest.images && returnRequest.images.length > 0 && (
            <div className="mt-8">
              <Divider orientation="left" className="text-gray-600 font-medium">
                Ảnh minh chứng hoàn trả
              </Divider>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {returnRequest.images.map((image) => (
                  <div
                    key={image.id}
                    className="aspect-square overflow-hidden rounded-lg border border-gray-200"
                  >
                    <Image
                      src={getFullImageUrl(image.image_path)}
                      alt="Ảnh minh chứng hoàn trả"
                      className="w-full h-full object-cover"
                      preview={{
                        maskClassName: "rounded-lg",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center text-gray-500 py-8">
          Không tìm thấy thông tin yêu cầu hoàn trả
        </div>
      )}
    </div>
  );
};

export default ReturnDetail;
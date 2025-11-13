import { useParams, useNavigate, Link } from "react-router-dom";
import { Button, Input, message, Modal, Rate, Popconfirm, Select } from "antd";
import { useEffect, useState, useCallback, useMemo } from "react";
import orderApi from "./../../api/orderApi";
import statusApi from "./../../api/statusApi";
import reviewApi from "./../../api/reviewApi";
import usePusherListener from "../../hooks/shared/usePusherListener";
import {
  ClockCircleOutlined,
  CheckOutlined,
  CheckCircleOutlined,
  SmileOutlined,
  EditOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import Loading from "../../components/client/Loading";
import returnApi from "./../../api/returnApi";
import { formatCurrency } from './../../utils/formatCurency';
import Img from "../../components/client/Img";

const stepIcons = [
  <ClockCircleOutlined className="text-4xl" />,
  <CheckOutlined className="text-4xl" />,
  <CheckCircleOutlined className="text-4xl" />,
  <SmileOutlined className="text-4xl" />,
];

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [existingReviews, setExistingReviews] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [canceling, setCanceling] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnItem, setReturnItem] = useState(null);
  const [reason, setReason] = useState(null);
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [returnMethod, setReturnMethod] = useState("");
  const [returnStatuses, setReturnStatuses] = useState({});
  const [isLoadingReturnStatuses, setIsLoadingReturnStatuses] = useState(false);

  const isWithinReturnPeriod = () => {
    if (!order?.updated_at) {
      return false;
    }
    const updatedDate = new Date(order.updated_at);
    const currentDate = new Date();
    const diffTime = currentDate - updatedDate;
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    return diffDays <= 7;
  };

  const [formErrors, setFormErrors] = useState({
    quantity: false,
    return_method: false,
    reason: false,
    description: false,
    images: false,
  });

  const validateForm = () => {
    const errors = {
      quantity:
        !quantity || quantity < 1 || quantity > (returnItem?.quantity || 0),
      return_method: !returnMethod,
      reason: !reason,
      description: !description || description.length < 10,
      images: images.length === 0 || images.length > 5,
    };
    setFormErrors(errors);
    return !Object.values(errors).some((error) => error);
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) {
      message.error("Bạn chỉ được tải lên tối đa 5 ảnh");
      setFormErrors((prev) => ({ ...prev, images: true }));
      return;
    }
    setImages(files);
    setFormErrors((prev) => ({ ...prev, images: false }));
  };

  const handleOpenReturnModal = (item) => {
    if (!isWithinReturnPeriod()) {
      message.error("Đơn hàng đã quá thời hạn 7 ngày để hoàn trả");
      return;
    }
    if (returnStatuses[item.id]?.is_returned) {
      message.error("Sản phẩm này đã được yêu cầu hoàn trả");
      return;
    }
    setReturnItem(item);
    setQuantity(1);
    setReturnMethod("");
    setReason(null);
    setDescription("");
    setImages([]);
    setReturnModalOpen(true);
  };

  const handleCloseReturnModal = () => {
    setReturnModalOpen(false);
    setReturnItem(null);
    setReason(null);
    setDescription("");
    setImages([]);
    setQuantity(1);
    setReturnMethod("");
    setFormErrors({
      quantity: false,
      return_method: false,
      reason: false,
      description: false,
      images: false,
    });
  };

  const getAttributes = (item) => {
    try {
      const metaData = item?.meta_data ? JSON.parse(item.meta_data) : {};
      return metaData.product_variant?.attributes || [];
    } catch (error) {
      return [];
    }
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    if (!validateForm()) {
      message.error("Vui lòng kiểm tra lại thông tin nhập");
      setSubmitting(false);
      return;
    }
    if (!reason) {
      message.error("Vui lòng chọn lý do hoàn trả");
      setSubmitting(false);
      return;
    }
    if (!returnItem) {
      message.error("Không tìm thấy sản phẩm để hoàn trả");
      setSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append("order_id", order.id);
    formData.append("order_detail_id", returnItem.id);
    formData.append(
      "product_id",
      returnItem.product?.id || returnItem.product_id
    );
    formData.append("quantity", quantity);
    formData.append("return_method", returnMethod);
    formData.append("reason", reason);
    formData.append("description", description);

    images.forEach((image) => {
      formData.append("images[]", image);
    });

    try {
      await returnApi.createReturn(formData);
      message.success("Gửi yêu cầu hoàn trả thành công!");
      await fetchReturnStatuses(id);
      setTimeout(() => {
        handleCloseReturnModal();
      }, 500);
    } catch (err) {
      if (
        err?.response?.data?.error ===
        "Sản phẩm này đã được yêu cầu hoàn trả trước đó"
      ) {
        const existingReturn = err.response.data.existing_return;
        const returnDate = new Date(
          existingReturn.created_at
        ).toLocaleDateString("vi-VN");

        const statusTranslations = {
          pending: "Đang chờ xử lý",
          processing: "Đang xử lý",
          refunded: "Đã hoàn trả",
          rejected: "Đã bị từ chối",
          completed: "Đã hoàn thành",
        };

        const translatedStatus =
          statusTranslations[existingReturn.status] || existingReturn.status;

        Modal.error({
          title: "Không thể gửi yêu cầu hoàn trả",
          content: (
            <div>
              <p>
                Bạn đã gửi yêu cầu hoàn trả cho sản phẩm này vào ngày{" "}
                {returnDate}.
              </p>
              <p>
                Trạng thái hiện tại: <strong>{translatedStatus}</strong>
              </p>
              {existingReturn.status === "refunded" && (
                <p className="text-green-600">
                  Sản phẩm này đã được hoàn trả thành công.
                </p>
              )}
              {existingReturn.status === "rejected" && (
                <p className="text-red-600">
                  Yêu cầu hoàn trả của bạn đã bị từ chối.
                </p>
              )}
            </div>
          ),
          okText: "Đã hiểu",
        });
        await fetchReturnStatuses(id);
      } else {
        message.error(err?.response?.data?.error || "Gửi yêu cầu thất bại");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fetchReturnStatuses = async (orderId) => {
    setIsLoadingReturnStatuses(true);
    try {
      const response = await returnApi.checkReturnStatus(orderId);
      // console.log("Raw API response:", response);
      const data = response.data || response;
      // console.log("Parsed API data:", data);
      if (data?.success) {
        const statusMap = data.order_details.reduce((acc, detail) => {
          acc[detail.order_detail_id] = {
            is_returned: detail.is_returned,
            can_return: detail.can_return,
            return_status: detail.return_status,
          };
          return acc;
        }, {});
        // console.log("Mapped returnStatuses:", statusMap);
        setReturnStatuses(statusMap);
      } else {
        console.warn("Unexpected response format:", data);
        setReturnStatuses({});
      }
    } catch (error) {
      console.error("Error fetching return statuses:", error);
      setReturnStatuses({});
      message.error("Không thể kiểm tra trạng thái hoàn trả");
    } finally {
      setIsLoadingReturnStatuses(false);
    }
  };

  // useEffect(() => {
  //   const fetchOrder = async () => {
  //     if (!id || isNaN(id)) {
  //       setError("ID đơn hàng không hợp lệ");
  //       message.error("ID đơn hàng không hợp lệ");
  //       navigate("/orders");
  //       return;
  //     }

  //     try {
  //       const res = await orderApi.getById(id);
  //       // console.log("Order API response:", res);
  //       if (res?.data) {
  //         setOrder(res.data);
  //         // console.log("Order details:", res.data.order_details);
  //         const statusId = res.data.statuses?.[0]?.id;
  //         // console.log("Order status:", statusId); // Debug trạng thái đơn hàng
  //         setCurrentStep(getCurrentStep(statusId, statuses));
  //         if (res.data.order_details?.length > 0) {
  //           await fetchExistingReviews(res.data.order_details);
  //           await fetchReturnStatuses(id);
  //         }
  //       } else {
  //         setError("Không tìm thấy đơn hàng");
  //         message.error("Không tìm thấy đơn hàng");
  //         navigate("/orders");
  //       }
  //     } catch (error) {
  //       console.error("❌ Error fetching order:", error);
  //       setError("Lỗi khi tải đơn hàng, vui lòng thử lại sau");
  //       message.error("Lỗi khi tải đơn hàng, vui lòng thử lại sau");
  //     }
  //   };

  //   fetchOrder();
  // }, [id, navigate, statuses]);

  ///realTime

  const fetchOrder = useCallback(async () => {
    if (!id || isNaN(id)) {
      setError("ID đơn hàng không hợp lệ");
      message.error("ID đơn hàng không hợp lệ");
      navigate("/orders");
      return;
    }

    try {
      const res = await orderApi.getById(id);
      // console.log(res.data);
      if (res?.data) {
        setOrder(res.data);
        const statusId = res.data.statuses?.[0]?.id;
        setCurrentStep(getCurrentStep(statusId, statuses));
        if (res.data.order_details?.length > 0) {
          await fetchExistingReviews(res.data.order_details);
          await fetchReturnStatuses(id);
        }
      } else {
        setError("Không tìm thấy đơn hàng");
        message.error("Không tìm thấy đơn hàng");
        navigate("/orders");
      }
    } catch (error) {
      console.error("❌ Error fetching order:", error);
      if (error.response?.status === 404) {
        setError("Không tìm thấy đơn hàng");
        message.error("Không tìm thấy đơn hàng");
      } else {
        setError("Lỗi khi tải đơn hàng, vui lòng thử lại sau");
        message.error("Lỗi khi tải đơn hàng, vui lòng thử lại sau");
      }
      navigate("/orders");
    }
  }, [id, navigate, statuses]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleOrderUpdate = useCallback(
    (data) => {
      console.log("Pusher event received from backend:", data); // Log the data here
      if (!order || !data.tracking_number) return;
      if (data.tracking_number === order.tracking_number) {
        fetchOrder();
        // message.success("Trạng thái đơn hàng đã được cập nhật!");
      }
    },
    [order, fetchOrder]
  );
  const ordersEvent = useMemo(() => ["orders.updated"], []);
  usePusherListener(handleOrderUpdate, "orders", ordersEvent);

  useEffect(() => {
    const getStatuses = async () => {
      try {
        const response = await statusApi.getAllNoPaging();
        const statusesData = response.data.statuses || [];
        setStatuses(statusesData);
      } catch (error) {
        console.error("Lỗi khi lấy trạng thái:", error);
        message.error("Không thể tải trạng thái đơn hàng");
      }
    };
    getStatuses();
  }, []);

  const handleCancelOrder = async (orderId, newStatusId) => {
    if (!newStatusId) {
      message.error("Vui lòng chọn trạng thái hợp lệ!");
      return;
    }
    try {
      setCanceling(true);
      const res = await orderApi.updateOrderStatusUser(orderId, {
        status_id: newStatusId,
      });
      if (res?.data?.success || res?.success) {
        message.success("Hủy đơn hàng thành công!");
        const updatedOrder = await orderApi.getById(id);
        setOrder(updatedOrder.data);
      } else {
        message.error(res?.data?.message || "Hủy đơn hàng thất bại!");
      }
    } catch (error) {
      console.error("Lỗi khi hủy đơn hàng:", error);
      message.error(error.response?.data?.message || "Hủy đơn hàng thất bại!");
    } finally {
      setCanceling(false);
    }
  };

  const handleConfirmOrder = async (orderId, newStatusId) => {
    if (!newStatusId) {
      message.error("Vui lòng chọn trạng thái hợp lệ!");
      return;
    }
    try {
      setConfirming(true);
      const res = await orderApi.updateOrderStatusUser(orderId, {
        status_id: newStatusId,
      });
      if (res?.data?.success || res?.success) {
        message.success("Cập nhật trạng thái đơn hàng thành công!");
        const updatedOrder = await orderApi.getById(id);
        setOrder(updatedOrder.data);
      } else {
        message.error(res?.data?.message || "Cập nhật trạng thái thất bại!");
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái:", error);
      message.error(
        error.response?.data?.message || "Cập nhật trạng thái thất bại!"
      );
    } finally {
      setConfirming(false);
    }
  };

  const generateStatusOrder = (statuses) => {
    return statuses.reduce((acc, status, index) => {
      acc[status.id] = index;
      return acc;
    }, {});
  };

  const getCurrentStep = (statusId, statuses) => {
    if (!statuses || statuses.length === 0) return 0;
    const statusOrder = generateStatusOrder(statuses);
    return statusOrder[statusId] || 0;
  };

  const openReviewModal = (product) => {
    const productId = product.id || product.product_id || product.product?.id;
    const existingReview = existingReviews.find(
      (r) => r.product_id === productId
    );
    let productName = product.product?.name;
    try {
      if (!productName && product.meta_data) {
        const meta = JSON.parse(product.meta_data);
        productName = meta.product?.name;
      }
    } catch (e) {
      console.error("Error parsing meta_data:", e);
    }

    if (existingReview) {
      setRating(existingReview.rating);
      setReview(existingReview.comment);
    } else {
      setRating(0);
      setReview("");
    }
    setSelectedProduct({
      ...product,
      product_id: productId,
      product_name: productName,
    });
    setIsModalOpen(true);
  };

  const fetchExistingReviews = async (orderDetails) => {
    try {
      const productIds = orderDetails
        .map((item) => {
          if (item.product?.id) return item.product.id;
          try {
            const meta = item.meta_data ? JSON.parse(item.meta_data) : {};
            return meta.product?.id || item.product_id || null;
          } catch (e) {
            console.error("Error parsing meta_data:", e);
            return item.product_id || null;
          }
        })
        .filter(Boolean);
      if (productIds.length === 0) return;
      const response = await reviewApi.getByProductAndUser(productIds);
      if (response?.data?.success) {
        const reviewsData = response.data.data || response.data;
        setExistingReviews(reviewsData);
      } else if (Array.isArray(response?.data)) {
        setExistingReviews(response.data);
      } else {
        console.warn("Unexpected response format:", response);
        setExistingReviews([]);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setExistingReviews([]);
    }
  };

  const handleReviewSubmit = async () => {
    if (!selectedProduct || !selectedProduct.product_id || rating === 0) {
      message.warning("Vui lòng chọn đánh giá sao");
      return;
    }
    try {
      setSubmitting(true);
      const reviewData = {
        product_id: selectedProduct.product_id,
        order_id: order.id,
        rating,
        comment: review,
      };
      const existingReview = existingReviews.find(
        (r) => r.product_id === selectedProduct.product_id
      );
      let updatedReview;
      if (existingReview) {
        const response = await reviewApi.update(existingReview.id, reviewData);
        updatedReview = response.data;
        message.success("Cập nhật đánh giá thành công");
        setExistingReviews((prev) =>
          prev.map((r) => (r.id === existingReview.id ? updatedReview : r))
        );
      } else {
        const response = await reviewApi.create(reviewData);
        updatedReview = response.data;
        message.success("Đánh giá sản phẩm thành công");
        setExistingReviews((prev) => [...prev, updatedReview]);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error submitting review:", error);
      message.error(
        error.response?.data?.message ||
          "Gửi đánh giá thất bại. Vui lòng thử lại sau"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewApi.delete(reviewId);
      message.success("Xóa đánh giá thành công");
      setExistingReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (error) {
      console.error("Error deleting review:", error);
      message.error("Xóa đánh giá thất bại");
    }
  };

  if (error) {
    return <div className="text-red-500 text-center p-4">{error}</div>;
  }

  if (!order) {
    return <Loading fullscreen />;
  }

  const formatPrice = (price) => {
    if (!price) return "0 VND";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const isCompletedOrder = order.statuses?.[0]?.id === 6;

  return (
    <div className="min-h-screen bg-gray-50 pt-5">
      <div className="max-w-6xl mx-auto p-4 bg-white rounded-lg shadow-sm">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeftOutlined className="mr-2" />
          Quay lại
        </button>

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

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              Đơn hàng #{order.tracking_number || order.id}
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-gray-600">Ngày đặt:</span>
              <span className="font-medium">
                {new Date(order.created_at).toLocaleDateString("vi-VN")}
              </span>
              <p
                className={`text-base font-medium p-2 rounded-md text-white ${
                  order.statuses?.[0]?.id === 1
                    ? "bg-blue-500"
                    : order.statuses?.[0]?.id === 2
                    ? "bg-yellow-500"
                    : order.statuses?.[0]?.id === 3
                    ? "bg-orange-500"
                    : order.statuses?.[0]?.id === 4
                    ? "bg-purple-500"
                    : order.statuses?.[0]?.id === 5
                    ? "bg-red-500"
                    : order.statuses?.[0]?.id === 6
                    ? "bg-green-500"
                    : "bg-gray-500"
                }`}
              >
                {order.statuses?.[0]?.name}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {(order.statuses?.[0]?.id === 1 ||
              order.statuses?.[0]?.id === 2) && (
              <Popconfirm
                title="Bạn có chắc muốn hủy đơn hàng này?"
                onConfirm={() => handleCancelOrder(order.tracking_number, 5)}
                okText="Hủy đơn"
                cancelText="Không"
              >
                <Button type="primary" danger loading={canceling}>
                  Hủy đơn hàng
                </Button>
              </Popconfirm>
            )}
            {order.statuses?.[0]?.id === 4 && (
              <Popconfirm
                title="Bạn muốn xác nhận hoàn thành đơn hàng này?"
                onConfirm={() => handleConfirmOrder(order.tracking_number, 6)}
                okText="Hoàn thành"
                cancelText="Không"
              >
                <Button type="primary" danger loading={confirming}>
                  Hoàn thành
                </Button>
              </Popconfirm>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold">Sản phẩm</h2>
              </div>
              {order.order_details.map((item) => {
                // const productImg = getProductImage(item);
                const productId =
                  item.product?.id ||
                  (item.meta_data
                    ? JSON.parse(item.meta_data).product?.id
                    : null);
                const existingReview = existingReviews.find(
                  (r) => r.product_id === productId
                );
                let attributes = getAttributes(item);

                // // Debug trạng thái hoàn trả và điều kiện nút
                // console.log(`Item ID: ${item.id}, Return Status:`, returnStatuses[item.id]);
                // console.log(
                //   `Button conditions for Item ${item.id}:`,
                //   {
                //     statusId: order.statuses?.[0]?.id,
                //     isWithinReturnPeriod: isWithinReturnPeriod(),
                //     returnStatusExists: !!returnStatuses[item.id],
                //     isReturned: returnStatuses[item.id]?.is_returned,
                //     canReturn: returnStatuses[item.id]?.can_return,
                //     isLoading: isLoadingReturnStatuses,
                //   }
                // );

                return (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 p-4 border-b"
                  >
                    <div className="flex gap-4">
                      <div className="border rounded-md p-2">
                        <Img  src={JSON.parse(item.meta_data).product?.img_path}
                          className="w-20 h-20 object-cover" />
                      </div>
                      <div className="flex flex-col">
                        <h3 className="font-semibold text-lg hover:text-red-600">
                          {(() => {
                            const metaData = item.meta_data
                              ? JSON.parse(item.meta_data)
                              : {};
                            const productName =
                              item.product?.name || metaData?.product?.name;
                            const productSlug =
                              item.product?.slug || metaData?.product?.slug;

                            return productSlug ? (
                              <Link
                                to={`/product/${productSlug}`}
                                className="font-semibold text-lg hover:text-red-600"
                              >
                                {productName}
                              </Link>
                            ) : (
                              <span
                                className="font-semibold text-lg text-gray-400 cursor-not-allowed"
                                title="Sản phẩm không khả dụng"
                              >
                                {productName}
                              </span>
                            );
                          })()}
                        </h3>
                        <p className="text-sm text-red-600">
                          {(returnStatuses &&
                            returnStatuses[item.id] &&
                            returnStatuses[item.id].return_status ===
                              "pending") ||
                          (returnStatuses[item.id] &&
                            returnStatuses[item.id].return_status ===
                              "approved") ||
                          (returnStatuses[item.id] &&
                            returnStatuses[item.id].return_status ===
                              "refunded")
                            ? "(Đã tạo hoàn trả)"
                            : ""}
                        </p>
                        {attributes.length > 0 && (
                          <p className="text-sm text-gray-800">
                            {attributes.map((attr) => attr.name).join(", ")}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">
                          x {item.quantity}
                        </p>
                        <p className="text-sm font-medium">
                          Giá: {formatCurrency(item.price)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col items-end gap-2">
                      {isCompletedOrder && (
                        <>
                          {existingReview ? (
                            <div className="flex gap-2">
                              <h4 className="text-sm font-medium">
                                Đánh giá :
                              </h4>
                              <Button
                                size="small"
                                onClick={() =>
                                  openReviewModal({
                                    ...item,
                                    id: productId,
                                    product_id: productId,
                                  })
                                }
                                className="hover:!border-orange-500"
                              >
                                <EditOutlined className="text-yellow-500" />
                              </Button>
                              <Popconfirm
                                title="Xóa đánh giá này?"
                                onConfirm={() =>
                                  handleDeleteReview(existingReview.id)
                                }
                              >
                                <Button
                                  size="small"
                                  className="hover:!border-red-500"
                                >
                                  <DeleteOutlined className="text-red-500" />
                                </Button>
                              </Popconfirm>
                            </div>
                          ) : (
                            <Button
                              size="small"
                              onClick={() =>
                                openReviewModal({
                                  ...item,
                                  id: productId,
                                  product_id: productId,
                                })
                              }
                            >
                              Đánh giá
                            </Button>
                          )}
                        </>
                      )}
                      {(order.statuses?.[0]?.id === 4 ||
                        order.statuses?.[0]?.id === 6) &&
                        isWithinReturnPeriod() &&
                        returnStatuses[item.id] && (
                          <Button
                            size="small"
                            onClick={() => handleOpenReturnModal(item)}
                            disabled={
                              returnStatuses[item.id].is_returned ||
                              isLoadingReturnStatuses
                            }
                            title={
                              returnStatuses[item.id].is_returned
                                ? "Sản phẩm đã được yêu cầu hoàn trả"
                                : returnStatuses[item.id].can_return
                                ? ""
                                : "Sản phẩm không đủ điều kiện hoàn trả"
                            }
                          >
                            Hoàn trả
                          </Button>
                        )}
                      {order.statuses?.[0]?.id === 5 &&
                        order.payment_method === "vnp" &&
                        isWithinReturnPeriod() &&
                        returnStatuses[item.id] && (
                          <Button
                            size="small"
                            onClick={() => handleOpenReturnModal(item)}
                            disabled={
                              returnStatuses[item.id].is_returned ||
                              isLoadingReturnStatuses
                            }
                            title={
                              returnStatuses[item.id].is_returned
                                ? "Sản phẩm đã được yêu cầu hoàn trả"
                                : returnStatuses[item.id].can_return
                                ? ""
                                : "Sản phẩm không đủ điều kiện hoàn trả"
                            }
                          >
                            Hoàn trả
                          </Button>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h2 className="text-lg font-semibold mb-3">
                Thông tin giao hàng
              </h2>
              <div className="space-y-2">
                <div>
                  <div className="text-gray-500 text-sm">Người nhận</div>
                  <div className="font-medium">{order.user_name}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-sm">Số điện thoại</div>
                  <div className="font-medium">{order.user_phone}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-sm">Địa chỉ</div>
                  <div className="font-medium">{order.user_address}</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h2 className="text-lg font-semibold mb-3">
                Thông tin thanh toán
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Phương thức:</span>
                  <span className="font-medium flex items-center gap-1">
                    {order.payment_method === "vnp"
                      ? "Thanh toán VNPAY"
                      : "Thanh toán khi nhận hàng"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Trạng thái:</span>
                  <span
                    className={`font-medium flex items-center gap-1 ${
                      order.payment_status === "paid"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {order.payment_status === "paid"
                      ? "Đã thanh toán"
                      : "Chưa thanh toán"}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t border-gray-200 pt-2">
                  <span>Tổng đơn:</span>
                  <span className="text-red-600">
                    {formatCurrency(order.final_price)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        title="Yêu cầu hoàn trả sản phẩm"
        open={returnModalOpen}
        onCancel={handleCloseReturnModal}
        footer={[
          <Button key="back" onClick={handleCloseReturnModal}>
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleSubmitReturn}
            loading={submitting}
            disabled={submitting}
          >
            Gửi yêu cầu
          </Button>,
        ]}
      >
        {returnItem && (
          <div>
            <div className="mb-4 flex items-center gap-4">
              <Img className="w-16 h-16 object-contain border rounded" src={JSON.parse(returnItem.meta_data).product?.img_path} />
              <div>
                <h4 className="font-medium">
                  {returnItem.product?.name ||
                    (returnItem.meta_data
                      ? JSON.parse(returnItem.meta_data).product?.name
                      : null)}
                </h4>
                {getAttributes(returnItem).length > 0 && (
                  <p className="text-sm text-gray-600">
                    Biến thể:{" "}
                    {getAttributes(returnItem)
                      .map((attr) => attr.name)
                      .join(", ")}
                  </p>
                )}
                <p className="text-sm text-gray-600">
                  Số lượng: {returnItem.quantity}
                </p>
                <p className="text-sm text-gray-600">
                  Giá: {formatCurrency(returnItem.price)}
                </p>
              </div>
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-medium">Số lượng trả lại</label>
              <Input
                type="number"
                min={1}
                max={returnItem.quantity}
                value={quantity}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 1;
                  setQuantity(value);
                  setFormErrors((prev) => ({ ...prev, quantity: false }));
                }}
                status={formErrors.quantity ? "error" : ""}
                placeholder={`Nhập số lượng (tối đa ${returnItem.quantity})`}
              />
              {formErrors.quantity && (
                <p className="text-red-500 text-sm mt-1">
                  Số lượng phải từ 1 đến {returnItem.quantity}
                </p>
              )}
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-medium">
                Phương thức trả hàng
              </label>
              <Select
                placeholder="Chọn phương thức trả hàng"
                className="w-full"
                value={returnMethod}
                onChange={(value) => {
                  setReturnMethod(value);
                  setFormErrors((prev) => ({ ...prev, return_method: false }));
                }}
                status={formErrors.return_method ? "error" : ""}
                options={[
                  { value: "in_store", label: "Trả tại cửa hàng" },
                  { value: "shipped", label: "Gửi sản phẩm" },
                ]}
              />
              {formErrors.return_method && (
                <p className="text-red-500 text-sm mt-1">
                  Vui lòng chọn phương thức trả hàng
                </p>
              )}
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-medium">Lý do hoàn trả</label>
              <Select
                placeholder="Chọn lý do"
                className="w-full"
                value={reason}
                onChange={(value) => {
                  setReason(value);
                  setFormErrors((prev) => ({ ...prev, reason: false }));
                }}
                status={formErrors.reason ? "error" : ""}
                options={[
                  { value: "product_defect", label: "Sản phẩm bị lỗi" },
                  { value: "wrong_item", label: "Sai mặt hàng" },
                  {
                    value: "not_as_described",
                    label: "Sản phẩm không giống mô tả",
                  },
                  {
                    value: "change_of_mind",
                    label: "Không thích sản phẩm này nữa",
                  },
                ]}
              />
              {formErrors.reason && (
                <p className="text-red-500 text-sm mt-1">
                  Vui lòng chọn lý do hoàn trả
                </p>
              )}
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-medium">Mô tả chi tiết</label>
              <Input.TextArea
                rows={3}
                placeholder="Mô tả lý do hoàn trả chi tiết (ít nhất 10 ký tự)..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setFormErrors((prev) => ({ ...prev, description: false }));
                }}
                status={formErrors.description ? "error" : ""}
              />
              {formErrors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {!description
                    ? "Vui lòng nhập mô tả"
                    : "Mô tả phải có ít nhất 10 ký tự"}
                </p>
              )}
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-medium">
                Hình ảnh minh họa (tối đa 5 ảnh)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
              />
              {formErrors.images && (
                <p className="text-red-500 text-sm mt-1">
                  {images.length === 0
                    ? "Vui lòng chọn ít nhất 1 ảnh"
                    : "Bạn chỉ được chọn tối đa 5 ảnh"}
                </p>
              )}
              {images.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-gray-600">
                    Đã chọn: {images.length} ảnh
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {images.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(image)}
                          alt={`Preview ${index}`}
                          className="w-16 h-16 object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImages(images.filter((_, i) => i !== index));
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title={`Đánh giá sản phẩm}`}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setRating(0);
          setReview("");
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsModalOpen(false);
              setRating(0);
              setReview("");
            }}
            disabled={submitting}
          >
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleReviewSubmit}
            disabled={rating === 0 || submitting}
            loading={submitting}
          >
            {existingReviews.some(
              (r) => r.product_id === selectedProduct?.product_id
            )
              ? "Cập nhật đánh giá"
              : "Gửi đánh giá"}
          </Button>,
        ]}
        width={600}
      >
        {selectedProduct && (
          <div className="space-y-4">
            <div className="flex gap-4">
              <Img  className="w-16 h-16 object-contain border rounded"  src={JSON.parse(selectedProduct.meta_data).product?.img_path} />
              <div>
                <h4 className="font-medium">
                  {selectedProduct?.product_name || ""}
                </h4>
                {getAttributes(selectedProduct).length > 0 && (
                  <p className="text-sm text-gray-600">
                    Biến thể:{" "}
                    {getAttributes(selectedProduct)
                      .map((attr) => attr.name)
                      .join(", ")}
                  </p>
                )}
              </div>
            </div>
            <div>
              <div className="mb-2">Đánh giá của bạn:</div>
              <Rate
                value={rating}
                onChange={setRating}
                className="text-2xl"
                disabled={submitting}
              />
              <div className="text-sm text-gray-500 mt-1">
                {rating === 0
                  ? "Vui lòng chọn số sao"
                  : rating === 1
                  ? "Rất không hài lòng"
                  : rating === 2
                  ? "Không hài lòng"
                  : rating === 3
                  ? "Bình thường"
                  : rating === 4
                  ? "Hài lòng"
                  : "Rất hài lòng"}
              </div>
            </div>
            <div>
              <div className="mb-2">Nhận xét:</div>
              <Input.TextArea
                rows={4}
                placeholder="Hãy chia sẻ cảm nhận về sản phẩm (tối đa 500 ký tự)..."
                value={review}
                onChange={(e) => setReview(e.target.value)}
                maxLength={500}
                showCount
                disabled={submitting}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrderDetailPage;

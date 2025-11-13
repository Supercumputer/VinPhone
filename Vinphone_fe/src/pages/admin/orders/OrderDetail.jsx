import {
  Descriptions,
  Button,
  Row,
  Col,
  Tag,
  Divider,
  Spin,
  Alert,
  Image,
  Card,
  Grid,
  message,
  Select,
  Modal,
  Table,
  Avatar,
  Tooltip,
  InputNumber,
  Input,
  App,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";
import "tailwindcss/tailwind.css";
import { useTranslation } from "react-i18next";
import orderApi from "../../../api/orderApi";
import returnApi from "../../../api/returnApi";
import { useParams } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import statusApi from "../../../api/statusApi";
import Loading from "../../../components/client/Loading";
import Img from "../../../components/client/Img";
import { formatCurrency, formatPercent } from "../../../utils/formatCurency";

const { useBreakpoint } = Grid;
const { TextArea } = Input;

const OrderDetail = () => {
  const { t } = useTranslation("admin");
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [messageApi, contextHolder] = message.useMessage();
  const screens = useBreakpoint();

  // State cho modal lịch sử
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [historyData, setHistoryData] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // State cho modal tạo đơn hoàn trả
  const [refundModalVisible, setRefundModalVisible] = useState(false);
  const [refundLoading, setRefundLoading] = useState(false);
  const [returnItem, setReturnItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [returnMethod, setReturnMethod] = useState("");
  const [reason, setReason] = useState(null);
  const [description, setDescription] = useState("");
  const [returnStatuses, setReturnStatuses] = useState({});
  const [isLoadingReturnStatuses, setIsLoadingReturnStatuses] = useState(false);

  // State cho lỗi form
  const [formErrors, setFormErrors] = useState({
    quantity: false,
    return_method: false,
    reason: false,
    description: false,
  });

  // Kiểm tra thời hạn hoàn trả (CẬP NHẬT: Kiểm tra cả trạng thái 6)
  const isWithinReturnPeriod = useCallback(() => {
    if (!order?.statuses) return false;
    const deliveredStatus = order.statuses.find((s) => s.id === 4); // ID 4: Đã giao hàng
    const completedStatus = order.statuses.find((s) => s.id === 6); // ID 6: Hoàn thành
    if (!deliveredStatus && !completedStatus) return false;
    const referenceDate = completedStatus
      ? new Date(completedStatus.updated_at)
      : new Date(deliveredStatus.updated_at);
    const currentDate = new Date();
    const diffDays = (currentDate - referenceDate) / (1000 * 60 * 60 * 24);
    // console.log("isWithinReturnPeriod:", {
    //   referenceDate,
    //   diffDays,
    //   result: diffDays <= 7,
    // });
    return diffDays <= 7;
  }, [order]);

  // Xác thực form
  const validateForm = useCallback(() => {
    const errors = {
      quantity: !quantity || quantity < 1 || quantity > (returnItem?.quantity || 0),
      return_method: !returnMethod,
      reason: !reason,
      description: description.length > 500,
    };
    setFormErrors(errors);
    return !Object.values(errors).some((error) => error);
  }, [quantity, returnMethod, reason, description, returnItem]);

  // Lấy trạng thái hoàn trả
  const fetchReturnStatuses = useCallback(
    async (orderId) => {
      setIsLoadingReturnStatuses(true);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const response = await returnApi.checkReturnStatus(orderId, {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const data = response.data || response;
        // console.log("Return Statuses Data:", data); // Thêm log để debug
        if (data?.success) {
          const statusMap = data.order_details.reduce((acc, detail) => {
            acc[detail.order_detail_id] = {
              is_returned: detail.is_returned,
              can_return: detail.can_return,
              return_status: detail.return_status,
            };
            return acc;
          }, {});
          setReturnStatuses(statusMap);
        } else {
          setReturnStatuses({});
          console.warn("Không có dữ liệu trạng thái hoàn trả:", data);
        }
      } catch (error) {
        console.error("Lỗi khi lấy trạng thái hoàn trả:", error);
        setReturnStatuses({});
        messageApi.error(t("error.fetchReturnStatus"));
      } finally {
        setIsLoadingReturnStatuses(false);
      }
    },
    [messageApi, t]
  );

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [orderResponse, statusResponse] = await Promise.all([
          orderApi.getById(id),
          statusApi.getAll(),
        ]);
        setOrder(orderResponse.data);
        if (orderResponse.data.order_details?.length > 0) {
          await fetchReturnStatuses(id);
        }
        if (statusResponse?.success) {
          setStatuses(statusResponse.data.statuses);
        } else {
          messageApi.error(t("error.fetchStatuses"));
        }
      } catch (err) {
        console.error("Lỗi lấy dữ liệu:", err);
        setError(err.message || t("error.fetchData"));
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id, messageApi, fetchReturnStatuses, t]);

  const handleStatusChange = useCallback(
    async (trackingNumber, newStatusId) => {
      if (!newStatusId) {
        messageApi.error(t("error.invalidStatus"));
        return;
      }
      try {
        // console.log("Gửi request với dữ liệu:", { status_id: newStatusId });
        const res = await orderApi.updateOrderStatus(trackingNumber, {
          status_id: newStatusId,
        });
        if (res?.success) {
          messageApi.success(t("success.updateStatus"));
          const response = await orderApi.getById(id);
          setOrder(response.data);
        } else {
          messageApi.error(t("error.updateStatus"));
        }
      } catch (error) {
        console.error("Lỗi khi cập nhật trạng thái:", error);
        console.error("Chi tiết lỗi từ API:", error.response?.data);
        messageApi.error(t("error.updateStatus"));
      }
    },
    [messageApi, id, t]
  );

  const handleViewHistory = useCallback(
    async () => {
      setHistoryLoading(true);
      try {
        const res = await orderApi.getAllHistory(id);
        if (res.success && res.data && Array.isArray(res.data)) {
          const sortedData = [...res.data].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          );
          setHistoryData(sortedData);
          setHistoryModalVisible(true);
        } else {
          messageApi.error(res.message || t("error.fetchHistory"));
          setHistoryData([]);
        }
      } catch (error) {
        console.error("Lỗi khi lấy lịch sử:", error);
        messageApi.error(t("error.fetchHistory"));
        setHistoryData([]);
      } finally {
        setHistoryLoading(false);
      }
    },
    [id, messageApi, t]
  );

  const handleOpenReturnModal = useCallback(
    (item) => {
      if (!isWithinReturnPeriod()) {
        messageApi.error(t("error.returnPeriodExpired"));
        return;
      }
      if (returnStatuses[item.id]?.is_returned) {
        messageApi.error(t("error.alreadyReturned"));
        return;
      }
      setReturnItem(item);
      setQuantity(1);
      setReturnMethod("");
      setReason(null);
      setDescription("");
      setFormErrors({
        quantity: false,
        return_method: false,
        reason: false,
        description: false,
      });
      setRefundModalVisible(true);
    },
    [isWithinReturnPeriod, returnStatuses, messageApi, t]
  );

  const handleCloseReturnModal = useCallback(() => {
    setRefundModalVisible(false);
    setReturnItem(null);
    setQuantity(1);
    setReturnMethod("");
    setReason(null);
    setDescription("");
    setFormErrors({
      quantity: false,
      return_method: false,
      reason: false,
      description: false,
    });
  }, []);

  const handleCreateRefund = useCallback(
    async () => {
      setRefundLoading(true);
      if (!validateForm()) {
        messageApi.error(t("error.invalidForm"));
        setRefundLoading(false);
        return;
      }
      if (!reason) {
        messageApi.error(t("error.reasonRequired"));
        setRefundLoading(false);
        return;
      }
      if (!returnItem) {
        messageApi.error(t("error.noReturnItem"));
        setRefundLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append("order_id", order.id);
      formData.append("order_detail_id", returnItem.id);
      formData.append("quantity", quantity);
      formData.append("return_method", returnMethod);
      formData.append("reason", reason);
      formData.append("description", description);

      try {
        const response = await returnApi.createReturnAdmin(formData);
        // console.log("Phản hồi từ API hoàn trả:", response);
        messageApi.success(response.data.message || t("success.createRefund"));
        await fetchReturnStatuses(id);
        handleCloseReturnModal();
      } catch (err) {
        console.error("Lỗi khi gửi yêu cầu hoàn trả:", err);
        if (
          err?.response?.data?.error ===
          "Sản phẩm này đã được yêu cầu hoàn trả trước đó"
        ) {
          const existingReturn = err.response.data.existing_return;
          const returnDate = new Date(existingReturn.created_at).toLocaleDateString(
            "vi-VN"
          );
          const statusTranslations = {
            pending: t("status.pending"),
            processing: t("status.processing"),
            approved: t("status.approved"),
            refunded: t("status.refunded"),
            rejected: t("status.rejected"),
            completed: t("status.completed"),
          };
          const translatedStatus =
            statusTranslations[existingReturn.status] || existingReturn.status;

          Modal.error({
            title: t("error.alreadyReturned"),
            content: (
              <div>
                <p>{t("error.returnExists", { date: returnDate })}</p>
                <p>
                  {t("status.current")}: <strong>{translatedStatus}</strong>
                </p>
                {existingReturn.status === "refunded" && (
                  <p className="text-green-600">{t("status.refundedSuccess")}</p>
                )}
                {existingReturn.status === "rejected" && (
                  <p className="text-red-600">{t("status.rejectedReason")}</p>
                )}
              </div>
            ),
            okText: t("ok"),
          });
        } else if (err?.response?.data?.error) {
          messageApi.error(err.response.data.error);
        } else {
          console.error("Lỗi không xác định:", err);
          messageApi.error(t("error.createRefund", { message: err.message }));
        }
      } finally {
        setRefundLoading(false);
      }
    },
    [
      validateForm,
      reason,
      returnItem,
      order,
      quantity,
      returnMethod,
      description,
      messageApi,
      fetchReturnStatuses,
      id,
      handleCloseReturnModal,
      t,
    ]
  );

  const getCurrentStatusId = useCallback(() => {
    if (!order?.statuses || !Array.isArray(order.statuses) || order.statuses.length === 0) {
      return null;
    }
    const latestStatus = order.statuses.reduce((latest, current) =>
      new Date(current.updated_at) > new Date(latest.updated_at) ? current : latest
    );
    return latestStatus.id;
  }, [order]);

  const getAttributes = useCallback((item) => {
    try {
      const metaData = item?.meta_data ? JSON.parse(item.meta_data) : {};
      return metaData.product_variant?.attributes || [];
    } catch (error) {
      console.error("Lỗi phân tích meta_data:", error);
      return [];
    }
  }, []);

  const getStatusColor = useCallback((statusId, statusName) => {
    if (statusId !== undefined && statusId !== null) {
      switch (statusId) {
        case 1:
          return "orange";
        case 2:
          return "blue";
        case 3:
          return "gold";
        case 4:
          return "cyan";
        case 5:
          return "red";
        case 6:
          return "green";
        default:
          return "gray";
      }
    }
    if (statusName) {
      switch (statusName.toLowerCase()) {
        case "pending":
          return "orange";
        case "confirmed":
          return "blue";
        case "shipped":
          return "gold";
        case "delivered":
          return "cyan";
        case "cancelled":
          return "red";
        case "completed":
          return "green";
        default:
          return "gray";
      }
    }
    return "gray";
  }, []);

  // Tính currentStatusId sớm
  const currentStatusId = getCurrentStatusId();
  // console.log("currentStatusId:", currentStatusId); // Thêm log để debug
  const isDisabled = currentStatusId === 5 || currentStatusId === 6;
  const canCreateRefund = currentStatusId === 4 || currentStatusId === 6;

  const historyColumns = [
    {
      title: t("order.th"),
      dataIndex: "status_name",
      key: "status_name",
      render: (text, record) => (
        <Tag color={getStatusColor(record.status_id, text)}>{text}</Tag>
      ),
    },
    {
      title: t("tk.nguoitd"),
      dataIndex: "changed_by",
      key: "changed_by",
      render: (_, record) => {
        const user = record.changed_by;
        const userId = record.changed_by_id || user?.id;
        const userDetailUrl = `/admin/users/user-detail/${userId}`;
        return (
          <div className="flex items-center space-x-3">
            {typeof user === "object" && user ? (
              <>
                <a
                  href={userDetailUrl}
                  className="flex-shrink-0"
                  title={t("user.viewDetails")}
                >
                  <Avatar
                    src={record.changed_by.avatar}
                    size={40}
                    onError={() => true}
                  >
                    {record.changed_by?.name?.charAt(0) || "H"}
                  </Avatar>
                </a>
                <div>
                  <a
                    href={userDetailUrl}
                    className="font-medium hover:underline block"
                  >
                    {user.name || t("unknown")}
                  </a>
                  <Tooltip title={user.email}>
                    <a
                      href={userDetailUrl}
                      className="text-sm text-gray-500 truncate max-w-xs block hover:underline"
                    >
                      {user.email || t("noEmail")}
                    </a>
                  </Tooltip>
                </div>
              </>
            ) : (
              <>
                <Avatar
                  src="https://example.com/avatars/default.jpg"
                  size={40}
                  className="flex-shrink-0"
                >
                  H
                </Avatar>
                <div>
                  <div className="font-medium">{record.changed_by || t("system")}</div>
                  <div className="text-sm text-gray-500">{t("noEmail")}</div>
                </div>
              </>
            )}
          </div>
        );
      },
    },
    {
      title: t("tk.tgthaydoi"),
      dataIndex: "created_at",
      key: "created_at",
      render: (text) => (
        <div>
          <div>{new Date(text).toLocaleDateString("vi-VN")}</div>
          <div className="text-xs text-gray-500">
            {new Date(text).toLocaleTimeString("vi-VN")}
          </div>
        </div>
      ),
    },
  ];

  const handleSelectChange = useCallback(
    (value) => {
      if (
        value > currentStatusId + 1 &&
        value !== 5 &&
        !(currentStatusId === 4 && value === 6)
      ) {
        let warningMessage = "";
        switch (currentStatusId) {
          case 1:
            warningMessage = t("error.statusNotConfirmed");
            break;
          case 2:
            warningMessage = t("error.statusNotShipped");
            break;
          case 3:
            warningMessage = t("error.statusNotDelivered");
            break;
          default:
            warningMessage = t("error.statusSkip");
        }
        Modal.warning({
          title: t("error.statusChange"),
          content: warningMessage,
        });
        return;
      }

      if (value < currentStatusId && value !== 5) {
        Modal.warning({
          title: t("error.statusChange"),
          content: t("error.statusRevert"),
        });
        return;
      }

      if (
        value === 6 &&
        (currentStatusId === 2 || currentStatusId === 3 || currentStatusId < 4)
      ) {
        Modal.warning({
          title: t("error.statusChange"),
          content: t("error.statusComplete"),
        });
        return;
      }

      if (value === 5 && (currentStatusId === 3 || currentStatusId === 4)) {
        Modal.warning({
          title: t("error.statusChange"),
          content: t("error.statusCancel"),
        });
        return;
      }

      const currentStatus = order.statuses.find((s) => s.id === currentStatusId);
      const newStatus = statuses.find((s) => s.id === value);

      Modal.warning({
        title: t("confirm.statusChange"),
        content: (
          <div>
            <p>{t("confirm.statusChangeText")}</p>
            <div
              style={{
                margin: "10px 0",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Tag color={getStatusColor(currentStatusId)}>
                {currentStatus?.name || t("unknown")}
              </Tag>
              <span>→</span>
              <Tag color={getStatusColor(value)}>{newStatus?.name || t("unknown")}</Tag>
            </div>
            <p>{t("confirm.statusChangePrompt")}</p>
          </div>
        ),
        okText: t("confirm.ok"),
        cancelText: t("confirm.cancel"),
        okButtonProps: {
          style: { backgroundColor: "#1890ff", borderColor: "#1890ff" },
        },
        onOk: () => handleStatusChange(order.tracking_number, value),
      });
    },
    [currentStatusId, order, statuses, handleStatusChange, getStatusColor, t]
  );

  if (loading) return <Loading fullscreen />;
  if (error)
    return (
      <Alert
        message={t("error.title")}
        description={error}
        type="error"
        className="m-4"
      />
    );
  if (!order)
    return (
      <Alert message={t("error.noOrder")} type="warning" className="m-4" />
    );

  return (
    <App>
      {contextHolder}
      <div className="p-6 bg-white rounded-lg shadow-sm dark:bg-[#2E3248] dark:text-white">
        <h1 className="text-2xl font-bold mb-6">{t("order.orderDetail")}</h1>

        <div className="p-4 rounded-lg border border-gray-200">
          {/* Actions */}
          <div className="mb-4 flex justify-end space-x-4 items-center">
            <p className="text-base font-medium">{t("order.th")}:</p>
            <Select
              style={{ width: 200 }}
              value={currentStatusId}
              onChange={handleSelectChange}
              disabled={isDisabled}
            >
              {statuses.map((item) => (
                <Select.Option
                  key={item.id}
                  value={item.id}
                  disabled={item.id < currentStatusId && item.id !== 5}
                >
                  {item.name}
                </Select.Option>
              ))}
            </Select>
            <Button
              icon={<EyeOutlined />}
              type="primary"
              className="bg-blue-600 hover:bg-blue-700"
              onClick={handleViewHistory}
            >
              {t("tk.lichsu")}
            </Button>
          </div>

          {/* Order Information */}
          <Row gutter={24} className="mb-8 flex">
            <Col xs={24} md={12} className="flex">
              <div className="border p-4 rounded-lg flex-1">
                <h2 className="text-lg font-semibold mb-4">
                  {t("order.ttdh")}
                </h2>
                <Descriptions column={1}>
                  {[
                    {
                      label: t("order.db"),
                      content: (
                        <span className="font-medium">
                          {order.tracking_number}
                        </span>
                      ),
                    },
                    {
                      label: t("vch.createdAt"),
                      content: new Date(order.created_at).toLocaleString(),
                    },
                    {
                      label: t("order.th"),
                      content: (
                        <Tag color={getStatusColor(currentStatusId)} className="text-sm">
                          {order.statuses.find((s) => s.id === currentStatusId)?.name ||
                            t("unknown")}
                        </Tag>
                      ),
                    },
                    {
                      label: t("order.phuongttt"),
                      content: (
                        <>
                          <Tag
                            color={
                              order.payment_method === "cod" ? "orange" : "blue"
                            }
                          >
                            {order.payment_method === "cod"
                              ? "COD"
                              : t("transfer")}
                          </Tag>
                          <Tag
                            color={
                              order.payment_status === "paid" ? "green" : "red"
                            }
                            className="ml-2"
                          >
                            {order.payment_status === "paid"
                              ? t("paid")
                              : t("unpaid")}
                          </Tag>
                        </>
                      ),
                    },
                    {
                      label: t("voucher_code"),
                      content: (
                        <span className="">
                          {order.voucher_code || "Không có"}
                        </span>
                      ),
                    },
                  ].map((item, index) => (
                    <Descriptions.Item
                      key={index}
                      label={
                        <span
                          className="inline-block text-left font-medium"
                          style={{ width: "180px", minWidth: "180px" }}
                        >
                          {item.label}
                        </span>
                      }
                    >
                      {item.content}
                    </Descriptions.Item>
                  ))}
                </Descriptions>
              </div>
            </Col>

            <Col xs={24} md={12} className="flex">
              <div className="border p-4 rounded-lg flex-1">
                <h2 className="text-lg font-semibold mb-4">{t("order.ttkh")}</h2>
                <Descriptions column={1}>
                  {[
                    { label: t("order.kh"), content: order.user_name },
                    { label: t("us.email"), content: order.user_email },
                    { label: t("us.phone"), content: order.user_phone },
                    { label: t("account.address"), content: order.user_address },
                    {
                      label: t("tk.ghichu"),
                      content: order.note || t("noNote"),
                    },
                  ].map((item, index) => (
                    <Descriptions.Item
                      key={index}
                      label={
                        <span
                          className="inline-block text-left font-medium"
                          style={{ width: "180px", minWidth: "180px" }}
                        >
                          {item.label}
                        </span>
                      }
                    >
                      {item.content}
                    </Descriptions.Item>
                  ))}
                </Descriptions>
              </div>
            </Col>
          </Row>

          {/* Order Items */}
          <Divider orientation="left" className="text-lg font-semibold">
            {t("order.dssp")}
          </Divider>

          <Row gutter={[16, 16]}>
            {order.order_details.map((item) => {
              let attributes = getAttributes(item);
              let productData = item.product || {};
              if (item.meta_data) {
                try {
                  const meta = JSON.parse(item.meta_data);
                  if (meta.product) {
                    productData = meta.product;
                  }
                } catch (error) {
                  console.error("Lỗi phân tích meta_data:", error);
                }
              }

              // Thêm log để debug điều kiện hiển thị nút
              // console.log("Return Status for item", item.id, {
              //   canCreateRefund,
              //   isWithinReturnPeriod: isWithinReturnPeriod(),
              //   returnStatus: returnStatuses[item.id],
              //   isLoadingReturnStatuses,
              // });

              return (
                <Col xs={24} sm={12} key={item.id}>
                  <Card className="h-full hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row">
                      <div className="sm:w-1/3 mb-4 sm:mb-0">
                      <Img className="h-[120px] w-auto rounded-lg border border-gray-200 object-cover" src={productData.img_path} />
                      </div>
                      <div className="sm:w-2/3 sm:pl-4">
                        <div className="flex flex-col">
                          <div>
                            <h3 className="text-lg font-medium text-blue-600 mb-1">
                              <a href={`/products/${productData.slug || ""}`}>
                                {productData.name || t("noName")}
                              </a>
                            </h3>
                            <div className="mb-2">
                              <Tag color="purple">
                                SKU: {productData.type === "variable" ? item?.product_variant?.sku : productData?.sku}
                              </Tag>
                              {item.product_variant && (
                                <Tag color="orange">
                                  {t("sp.bienthe")}:{" "}
                                  {attributes?.length > 0 &&
                                    attributes.map((attr) => attr.name).join(", ")}
                                </Tag>
                              )}
                            </div>
                            {returnStatuses[item.id]?.is_returned && (
                              <p className="text-sm text-red-600">
                                {t("return.status", {
                                  status: returnStatuses[item.id].return_status,
                                })}
                              </p>
                            )}
                          </div>
                          <div className="text-lg font-semibold text-red-500">
                            {Number(item.total_price).toLocaleString()} đ
                          </div>
                        </div>

                        <div className="mt-2">
                          <div className="mb-1">
                            <span className="font-medium">{t("vch.price")}: </span>
                            <span>{Number(item.price).toLocaleString()} đ</span>
                            <span className="mx-2">×</span>
                            <span className="font-medium">{t("sp.sl")}: </span>
                            <span>{item.quantity}</span>
                          </div>
                          <div className="line-clamp-2">
                            {productData.short_description ||
                              productData.description?.replace(/<[^>]+>/g, "") ||
                              t("noDescription")}
                          </div>
                          {canCreateRefund &&
                            isWithinReturnPeriod() &&
                            returnStatuses[item.id] && (
                              <Button
                                size="small"
                                onClick={() => handleOpenReturnModal(item)}
                                disabled={
                                  returnStatuses[item.id].is_returned ||
                                  isLoadingReturnStatuses ||
                                  !returnStatuses[item.id].can_return
                                }
                                title={
                                  returnStatuses[item.id].is_returned
                                    ? t("error.alreadyReturned")
                                    : returnStatuses[item.id].can_return
                                      ? ""
                                      : t("error.cannotReturn")
                                }
                                className="mt-2"
                              >
                                {t("order.createReturn")}
                              </Button>
                            )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>

          {/* Order Summary */}
          <div className="mt-8 p-6 rounded-lg">
            <Row justify="end">
              <Col xs={24} md={12}>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-medium">{t("order.tt")}:</span>
                    <span>{Number(order.total_price).toLocaleString()} đ</span>
                  </div>

                  {order.voucher_value && (
                    <div className="flex justify-between">
                      <span className="font-medium">{t("sp.giamgia")}:</span>
                      <span className="text-red-500">
                        {order.voucher_type === "percent" ? formatPercent(order.voucher_value) : formatCurrency(order.voucher_value)}
                      </span>
                    </div>
                  )}

                  <Divider className="my-2" />

                  <div className="flex justify-between text-lg font-bold">
                    <span>{t("order.thanht")}:</span>
                    <span className="text-green-600">
                      {Number(order.final_price).toLocaleString()} đ
                    </span>
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </div>

        {/* Modal lịch sử thay đổi trạng thái */}
        <Modal
          title={
            <div>
              <div className="text-xl font-bold">{t("tk.lstdtt")}</div>
              <div className="text-md">
                {t("order.dh")}: {order.tracking_number}
              </div>
            </div>
          }
          open={historyModalVisible}
          onCancel={() => setHistoryModalVisible(false)}
          footer={null}
          width={900}
        >
          {historyLoading ? (
            <div className="flex justify-center py-8">
              <Spin size="large" />
            </div>
          ) : historyData.length === 0 ? (
            <Alert
              message={t("error.noHistory")}
              description={t("error.noHistoryDesc")}
              type="info"
              showIcon
            />
          ) : (
            <Table
              columns={historyColumns}
              dataSource={historyData.map((item, index) => ({
                ...item,
                key: index,
              }))}
              pagination={false}
              scroll={{ x: true }}
              className="mt-4"
            />
          )}
        </Modal>

        {/* Modal tạo đơn hoàn trả */}
        <Modal
          title={t("order.createReturn")}
          open={refundModalVisible}
          onCancel={handleCloseReturnModal}
          footer={[
            <Button
              key="back"
              onClick={handleCloseReturnModal}
              disabled={refundLoading}
            >
              {t("order.cancel")}
            </Button>,
            <Button
              key="submit"
              type="primary"
              onClick={handleCreateRefund}
              loading={refundLoading}
              disabled={refundLoading}
            >
              {t("order.submit")}
            </Button>,
          ]}
          width={600}
        >
          {returnItem && (
            <div>
              <div className="mb-4 flex items-center gap-4">
                <Image
                  src={
                    returnItem?.meta_data
                      ? JSON.parse(returnItem.meta_data).product?.img_path ||
                        "https://via.placeholder.com/64"
                      : "https://via.placeholder.com/64"
                  }
                  alt={returnItem.product?.name || t("product")}
                  width={64}
                  height={64}
                  className="object-contain border rounded"
                  fallback="https://via.placeholder.com/64"
                />
                <div>
                  <h4 className="font-medium">
                    {returnItem.product?.name ||
                      (returnItem.meta_data
                        ? JSON.parse(returnItem.meta_data).product?.name
                        : t("noName"))}
                  </h4>
                  {getAttributes(returnItem).length > 0 && (
                    <p className="text-sm text-gray-600">
                      {t("variant")}:{" "}
                      {getAttributes(returnItem)
                        .map((attr) => attr.name)
                        .join(", ")}
                    </p>
                  )}
                  <p className="text-sm text-gray-600">
                    {t("quantity")}: {returnItem.quantity}
                  </p>
                  <p className="text-sm text-gray-600">
                    {t("price")}: {Number(returnItem.price || 0).toLocaleString()} đ
                  </p>
                </div>
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-medium">{t("return.quantity")}</label>
                <InputNumber
                  min={1}
                  max={returnItem.quantity}
                  value={quantity}
                  onChange={(value) => {
                    setQuantity(value || 1);
                    setFormErrors((prev) => ({ ...prev, quantity: false }));
                  }}
                  style={{ width: "100%" }}
                  status={formErrors.quantity ? "error" : ""}
                  placeholder={t("return.quantityPlaceholder", {
                    max: returnItem.quantity,
                  })}
                />
                {formErrors.quantity && (
                  <p className="text-red-500 text-sm mt-1">
                    {t("error.quantity", { max: returnItem.quantity })}
                  </p>
                )}
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-medium">{t("return.method")}</label>
                <Select
                  placeholder={t("return.methodPlaceholder")}
                  value={returnMethod}
                  onChange={(value) => {
                    setReturnMethod(value);
                    setFormErrors((prev) => ({ ...prev, return_method: false }));
                  }}
                  style={{ width: "100%" }}
                  status={formErrors.return_method ? "error" : ""}
                  options={[
                    { value: "in_store", label: t("return.in_store") },
                    { value: "shipped", label: t("return.shipped") },
                  ]}
                />
                {formErrors.return_method && (
                  <p className="text-red-500 text-sm mt-1">{t("error.returnMethod")}</p>
                )}
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-medium">{t("return.reason")}</label>
                <Select
                  placeholder={t("return.reasonPlaceholder")}
                  value={reason}
                  onChange={(value) => {
                    setReason(value);
                    setFormErrors((prev) => ({ ...prev, reason: false }));
                  }}
                  style={{ width: "100%" }}
                  status={formErrors.reason ? "error" : ""}
                  options={[
                    { value: "product_defect", label: t("return.product_defect") },
                    { value: "wrong_item", label: t("return.wrong_item") },
                    {
                      value: "not_as_described",
                      label: t("return.not_as_described"),
                    },
                    { value: "change_of_mind", label: t("return.change_of_mind") },
                  ]}
                />
                {formErrors.reason && (
                  <p className="text-red-500 text-sm mt-1">{t("error.reason")}</p>
                )}
              </div>
            </div>
          )}
        </Modal>
      </div>
    </App>
  );
};

export default OrderDetail;
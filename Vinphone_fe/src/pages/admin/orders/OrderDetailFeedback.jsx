import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Image,
  Spin,
  message,
  Tag,
  Card,
  Divider,
  Button,
  Modal,
  Form,
  InputNumber,
  Input,
  Select,
  Table,
  Avatar,
  Tooltip,
} from "antd";
import returnApi from "../../../api/returnApi";
import { useTranslation } from "react-i18next";
import Img from "../../../components/client/Img";

const { TextArea } = Input;
const { Option } = Select;

const OrderDetailFeedback = () => {
  const { id } = useParams();
  const { t } = useTranslation('admin');
  const statusMap = {
    pending: { text: t("tk.choxl"), color: "orange" },
    approved: { text: t("tk.dad"), color: "blue" },
    refunded: { text: t("tk.daht"), color: "green" },
    rejected: { text: t("tk.datc"), color: "red" },
    cancelled: { text: t("tk.dah"), color: "gray" },
  };

  const reasonMap = {
    product_defect: t("tk.spbl"),
    wrong_item: t("tk.saimh"),
    not_as_described: t("tk.spkgmota"),
    change_of_mind: t("tk.ktspnn"),
  };

  const refundMethods = [
    { value: "bank_transfer", label: t("tk.ck") },
    { value: "cash", label: t("tk.tm") },
  ];

  const [returnDetail, setReturnDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    const fetchReturnDetail = async () => {
      try {
        setLoading(true);
        const response = await returnApi.getReturnById(id);
        if (!response?.data) {
          throw new Error("Không tìm thấy yêu cầu trả hàng");
        }
        setReturnDetail(response.data);
      } catch (err) {
        console.error("Error fetching return detail:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Lỗi khi tải chi tiết trả hàng"
        );
        message.error("Không thể tải thông tin trả hàng");
      } finally {
        setLoading(false);
      }
    };

    fetchReturnDetail();
  }, [id]);

  const showApproveModal = () => {
    setModalType("approve");
    form.setFieldsValue({ action: "approve" });
    setModalVisible(true);
  };

  const showRejectModal = () => {
    setModalType("reject");
    form.setFieldsValue({ action: "reject" });
    setModalVisible(true);
  };

  const showCompleteModal = () => {
    setModalType("complete");
    form.setFieldsValue({
      action: "complete",
      refund_amount: returnDetail.order_detail?.total_price,
    });
    setModalVisible(true);
  };

  const showHistoryModal = () => {
    setHistoryModalVisible(true);
  };

  const handleModalOk = () => {
    form.validateFields().then((values) => {
      if (values.action === "approve") {
        handleApproveReturn(values);
      } else if (values.action === "reject") {
        handleRejectReturn(values);
      } else {
        handleCompleteReturn(values);
      }
    });
  };

  const handleApproveReturn = async (values) => {
    setIsApproving(true);
    try {
      await returnApi.updateStatus(id, {
        status: "approved",
        admin_note: values.admin_note,
      });
      message.success("Đã duyệt yêu cầu hoàn trả!");
      setModalVisible(false);
      const response = await returnApi.getReturnById(id);
      setReturnDetail(response.data);
    } catch (error) {
      console.error("Failed to approve return:", error);
      message.error(
        error.response?.data?.message || "Có lỗi khi duyệt đơn hoàn trả"
      );
    } finally {
      setIsApproving(false);
    }
  };

  const handleRejectReturn = async (values) => {
    setIsRejecting(true);
    try {
      await returnApi.updateStatus(id, {
        status: "rejected",
        admin_note: values.admin_note,
      });
      message.success("Đã từ chối yêu cầu hoàn trả!");
      setModalVisible(false);
      const response = await returnApi.getReturnById(id);
      setReturnDetail(response.data);
    } catch (error) {
      console.error("Failed to reject return:", error);
      message.error(
        error.response?.data?.message || "Có lỗi khi từ chối đơn hoàn trả"
      );
    } finally {
      setIsRejecting(false);
    }
  };

  const handleCompleteReturn = async (values) => {
    setIsCompleting(true);
    try {
      await returnApi.updateStatus(id, {
        status: "refunded",
        refund_amount: values.refund_amount,
        refund_method: values.refund_method,
        admin_note: values.admin_note,
      });
      message.success("Đã hoàn thành quá trình hoàn trả và hoàn tiền!");
      setModalVisible(false);
      const response = await returnApi.getReturnById(id);
      setReturnDetail(response.data);
    } catch (error) {
      console.error("Failed to complete return:", error);
      message.error(
        error.response?.data?.message || "Có lỗi khi hoàn thành đơn hoàn trả"
      );
    } finally {
      setIsCompleting(false);
    }
  };

  const getModalTitle = () => {
    switch (modalType) {
      case "approve":
        return t("tk.duyetycht");
      case "reject":
        return t("tk.tuchoicht");
      case "complete":
        return t("tk.xnht");
      default:
        return "";
    }
  };

  const getModalOkText = () => {
    switch (modalType) {
      case "approve":
        return t("tk.duyet");
      case "reject":
        return t("tk.tchoi");
      case "complete":
        return t("tk.xn");
      default:
        return t("tk.ok");
    }
  };

  const parseMetaData = (metaDataString) => {
    try {
      return metaDataString ? JSON.parse(metaDataString) : null;
    } catch (e) {
      console.error("Lỗi khi parse meta_data:", e);
      return null;
    }
  };

  const getProductInfo = () => {
    if (!returnDetail?.order_detail?.meta_data) return null;
    const metaData = parseMetaData(returnDetail.order_detail.meta_data);
    return {
      product: metaData?.product || null,
      variant: metaData?.product_variant || null,
    };
  };

  const formatCurrency = (value) => {
    if (!value) return "0 đ";
    return parseFloat(value).toLocaleString("vi-VN") + " đ";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("vi-VN");
  };

  const handleImageError = (e) => {
    console.warn("Image load error:", e.target.src);
    e.target.src = "/images/no-image.png";
    e.target.onerror = null;
  };

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) {
      console.warn("getAvatarUrl: avatarPath is missing");
      return "/images/no-image.png";
    }
    const url = avatarPath.startsWith("http")
      ? avatarPath
      : `http://vinphonebe.com:8000/storage/${avatarPath}`;
    console.log("Avatar URL:", url);
    return url;
  };

  const historyColumns = [
    {
      title: t("tk.trangthai"),
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={statusMap[status]?.color || "gray"}>
          {statusMap[status]?.text || status}
        </Tag>
      ),
    },
    {
      title: t("tk.thoigian"),
      dataIndex: "changed_at",
      key: "changed_at",
      render: (changed_at) => formatDate(changed_at),
    },
    {
      title: t("tk.nguoithaydoi"),
      dataIndex: "changed_by",
      key: "changed_by",
      render: (_, record) => {
        const user = {
          id: record.changed_by,
          name: record.changed_by_name || returnDetail?.meta_data?.user?.name || returnDetail?.order?.user_name || t("tk.khongxacdinh"),
          email: record.changed_by_email || returnDetail?.meta_data?.user?.email || returnDetail?.order?.user_email || t("tk.khongcoemail"),
          avatar: record.changed_by_avatar || returnDetail?.meta_data?.user?.avatar || returnDetail?.order?.user_avatar,
        };
        const userId = user.id;
        const userDetailUrl = userId ? `/admin/users/user-detail/${userId}` : null;

        return (
          <div className="flex items-center space-x-3">
            {userId && user.name !== t("tk.khongxacdinh") ? (
              <>
                <Link to={userDetailUrl} className="flex-shrink-0" title="Xem chi tiết người dùng">
                  <Avatar
                    src={getAvatarUrl(user.avatar)}
                    size={40}
                    onError={() => {
                      console.warn("Avatar load error for user:", user);
                      return true;
                    }}
                  >
                    {user.name?.charAt(0) || 'H'}
                  </Avatar>
                </Link>
                <div>
                  <Link to={userDetailUrl} className="font-medium hover:underline block">
                    {user.name}
                  </Link>
                  <Tooltip title={user.email}>
                    <Link
                      to={userDetailUrl}
                      className="text-sm text-gray-500 truncate max-w-xs block hover:underline"
                    >
                      {user.email}
                    </Link>
                  </Tooltip>
                </div>
              </>
            ) : (
              <>
                <Avatar
                  src="/images/no-image.png"
                  size={40}
                  className="flex-shrink-0"
                >
                  H
                </Avatar>
                <div>
                  <div className="font-medium">{t("tk.hethong")}</div>
                  <div className="text-sm text-gray-500">{t("tk.khongcoemail")}</div>
                </div>
              </>
            )}
          </div>
        );
      },
    },
    {
      title: t("tk.ghichu"),
      dataIndex: "note",
      key: "note",
      render: (note) => note || t("tk.khongco"),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return <div style={{ padding: "20px", color: "red" }}>{error}</div>;
  }

  if (!returnDetail) {
    return <div style={{ padding: "20px" }}>{t("tk.khongtimthaythongtin")}</div>;
  }

  const productInfo = getProductInfo();
  const isPending = returnDetail.status === "pending";
  const isApproved = returnDetail.status === "approved";
  const isRefunded = returnDetail.status === "refunded";
  const isRejected = returnDetail.status === "rejected";

  return (
    <div className="bg-white p-6 rounded-md shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">
          {t("tk.chitietycht")}
        </h1>
        <div className="flex items-center gap-2">
          <Tag color={statusMap[returnDetail.status]?.color || "gray"}>
            {statusMap[returnDetail.status]?.text || t("tk.khongxacdinh")}
          </Tag>
          <div className="flex gap-2">
            <Button
              type="primary"
              disabled={!isPending}
              onClick={showApproveModal}
              loading={isApproving}
            >
              {t("tk.duyet")}
            </Button>
            <Button
              danger
              disabled={isRefunded || isRejected}
              onClick={showRejectModal}
              loading={isRejecting}
            >
              {t("tk.tchoi")}
            </Button>
            <Button
              type="primary"
              disabled={!isApproved || isRefunded}
              onClick={showCompleteModal}
              loading={isCompleting}
            >
              {t("tk.Hthanh")}
            </Button>
            <Button
              type="primary"
              onClick={showHistoryModal}
            >
              {t("tk.lichsu")}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title={t("tk.ttkhth")} className="rounded-md">
          <div className="flex flex-col gap-1">
            <div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("account.hoTen")} :</h4>
                <p className="text-base">
                  {returnDetail.order?.user_name || "N/A"}
                </p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("us.email")} :</h4>
                <p className="text-base">
                  {returnDetail.order?.user_email || "N/A"}
                </p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("us.phone")} :</h4>
                <p className="text-base">
                  {returnDetail.order?.user_phone || "N/A"}
                </p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("account.address")} :</h4>
                <p className="text-base">
                  {returnDetail.order?.user_address || "N/A"}
                </p>
              </div>
            </div>

            <Divider />

            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("tk.mht")}:</h4>
                <p className="text-base">{returnDetail.return_code}</p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("sp.sl")} :</h4>
                <p className="text-base">{returnDetail.quantity}</p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("vch.createdAt")} :</h4>
                <p className="text-base">
                  {formatDate(returnDetail.created_at)}
                </p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("tk.lydoth")} :</h4>
                <p className="text-base">
                  {reasonMap[returnDetail.reason] || returnDetail.reason || "N/A"}
                </p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("tk.ghichu")} :</h4>
                <p className="text-base">
                  {returnDetail.description || t("tk.khongcomota")}
                </p>
              </div>
            </div>

            {returnDetail.images?.length > 0 && (
              <div>
                <p className="text-base font-medium my-2">{t("tk.acmht")} :</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {returnDetail.images.map((image, index) => (
                    <Image
                      key={index}
                      width={150}
                      src={`${import.meta.env.VITE_REACT_APP_API_URL || ""}/storage/${image.image_path}`}
                      alt={`Hình ảnh ${index + 1}`}
                      className="rounded-md"
                      fallback="/images/no-image.png"
                      onError={handleImageError}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          <Divider className="my-6" />
          <Card title={t("tk.phtuadmin")} className="rounded-md">
            <div className="flex justify-between">
              <div className="flex gap-2">
                <h4 className="text-base font-medium">{t("vch.active")} :</h4>
                <Tag color={statusMap[returnDetail.status]?.color || "gray"}>
                  {statusMap[returnDetail.status]?.text || t("tk.khongxacdinh")}
                </Tag>
              </div>
              {returnDetail.approved_at && (
                <div className="flex gap-2">
                  <h4 className="text-base font-medium">{t("tk.ngayd")} :</h4>
                  <p className="text-base">{formatDate(returnDetail.approved_at)}</p>
                </div>
              )}
              {returnDetail.rejected_at && (
                <div className="flex gap-2">
                  <h4 className="text-base font-medium">{t("tk.ngaytc")} :</h4>
                  <p className="text-base">{formatDate(returnDetail.rejected_at)}</p>
                </div>
              )}
              {returnDetail.cancelled_at && (
                <div className="flex gap-2">
                  <h4 className="text-base font-medium">{t("tk.ngayh")} :</h4>
                  <p className="text-base">{formatDate(returnDetail.cancelled_at)}</p>
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-2">
              <h4 className="text-base font-medium">{t("sp.phanhoi")} :</h4>
              <p className="text-base">{returnDetail.admin_note || t("da.koco")}</p>
            </div>
          </Card>
        </Card>

        <Card title={t("tk.ttdhsp")} className="rounded-md">
          <div className="space-y-4 text-sm text-gray-700">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("order.dh")} :</h4>
                <p className="text-base">{returnDetail.order?.tracking_number || "N/A"}</p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("vch.createdAt")} :</h4>
                <p className="text-base">{formatDate(returnDetail.order?.created_at)}</p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("order.tt")} :</h4>
                <p className="text-base">{formatCurrency(returnDetail.order?.final_price)}</p>
              </div>
              <div className="flex justify-between">
                <h4 className="text-base font-medium">{t("order.phuongttt")} :</h4>
                <p className="text-base font-medium">
                  {returnDetail.order?.payment_method === "cod" ? t("tk.tm") : t("tk.ck")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Link
                to={`/admin/orders/${returnDetail.order?.id}`}
                className="inline-block bg-blue-500 hover:bg-blue-600 !text-white font-medium py-2 px-4 rounded-md shadow transition duration-200"
              >
                {t("order.orderDetail")}
              </Link>
            </div>
            <Divider />

            <div>
              <p className="font-semibold mb-2 text-base">{t("tk.sphoantra")}</p>
              {productInfo?.product ? (
                <div className="flex items-start gap-4">
                  <Img className="rounded-md h-[120px] w-auto" src={productInfo.product.img_path} />
                  <div className="flex flex-col gap-1">
                    <p className="text-base font-medium">{productInfo.product.name || "N/A"}</p>
                    {productInfo.variant?.attributes?.length > 0 && (
                      <div className="flex gap-2">
                        <p className="text-base">
                          {productInfo.variant.attributes.map((attr) => attr.name).join(", ")}
                        </p>
                      </div>
                    )}
                    <div className="flex gap-4 items-center">
                      <p className="text-base">{t("vch.price")}:</p>
                      <p className="text-lg text-red-600">
                        {formatCurrency(productInfo.variant?.price || productInfo.product.price)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p>{t("tk.khongcothongtinsanpham")}</p>
              )}
            </div>
          </div>
        </Card>
      </div>

      <Modal
        title={getModalTitle()}
        visible={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        okText={getModalOkText()}
        cancelText={t("voucher.cancel")}
        width={600}
        confirmLoading={isApproving || isRejecting || isCompleting}
      >
        <Spin spinning={isApproving || isRejecting || isCompleting}>
          <Form
            form={form}
            layout="vertical"
            initialValues={{ action: modalType }}
          >
            <Form.Item name="action" hidden>
              <Input />
            </Form.Item>

            {modalType === "complete" && (
              <>
                <Form.Item
                  label={t("tk.sotienht")}
                  name="refund_amount"
                  rules={[{ required: true, message: t("tk.vuilongnhapsotienhoantra") }]}
                >
                  <InputNumber
                    style={{ width: "100%" }}
                    min={0}
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                  />
                </Form.Item>

                <Form.Item
                  label={t("tk.pthoantien")}
                  name="refund_method"
                  rules={[{ required: true, message: t("tk.vuilongchonphuongthuchoantien") }]}
                >
                  <Select placeholder={t("tk.chonptht")}>
                    {refundMethods.map((method) => (
                      <Option key={method.value} value={method.value}>
                        {method.label}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </>
            )}

            <Form.Item
              label={t("tk.ghichu")}
              name="admin_note"
              rules={[{ required: true, message: t("tk.vuilongnhapghichu") }]}
            >
              <TextArea rows={4} placeholder={t("tk.nhapgc")} />
            </Form.Item>
          </Form>
        </Spin>
      </Modal>

      <Modal
        title={t("tk.lstdtt")}
        visible={historyModalVisible}
        onCancel={() => setHistoryModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setHistoryModalVisible(false)}>
            {t("voucher.cancel")}
          </Button>,
        ]}
        width={800}
      >
        {returnDetail?.status_histories?.length > 0 ? (
          <Table
            columns={historyColumns}
            dataSource={returnDetail.status_histories}
            rowKey="id"
            pagination={false}
            scroll={{ x: true }}
          />
        ) : (
          <p>{t("tk.chuacolichsutrangthai")}</p>
        )}
      </Modal>
    </div>
  );
};

export default OrderDetailFeedback;
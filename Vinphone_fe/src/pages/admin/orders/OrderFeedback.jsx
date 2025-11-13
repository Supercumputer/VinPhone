import {
  Table,
  Tag,
  Input,
  Select,
  Button,
  message,
  Modal,
  Form,
  InputNumber,
  Spin,
} from "antd";
import { useEffect, useState } from "react";
import returnApi from "./../../../api/returnApi";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Img from "../../../components/client/Img";

const { Option } = Select;
const { TextArea } = Input;

const OrderReturnFeedback = () => {
  const { t } = useTranslation('admin');
  const statusMap = {
    pending: t("tk.choxl"),
    approved: t("tk.dad"),
    refunded: t("tk.daht"),
    rejected: t("tk.datc"),
    cancelled: t("tk.dah"),
  };
  const reasonMap = {
    product_defect: t("tk.spbl"),
    wrong_item: t("tk.saimh"),
    not_as_described: t("tk.spkgmota"),
    change_of_mind: t("tk.ktspnn"),
  };
  const statusColors = {
    pending: "orange",
    approved: "blue",
    refunded: "green",
    rejected: "red",
    cancelled: "gray",
  };
  
  const refundMethods = [
    { value: "bank_transfer", label: t("tk.ck") },
    { value: "cash", label: t("tk.tm") },
  ];
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [currentReturn, setCurrentReturn] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchReturns();
  }, [pagination.current]);

  const fetchReturns = async () => {
    try {
      setLoading(true);
      const response = await returnApi.getAllReturns(
        pagination.current,
        pagination.pageSize
      );
      setReturns(response.data);
      setPagination({
        ...pagination,
        total: response.meta.total,
      });
    } catch (error) {
      console.error("Failed to fetch returns:", error);
      message.error("Không thể tải dữ liệu đơn hoàn trả");
    } finally {
      setLoading(false);
    }
  };

  const showApproveModal = (returnItem) => {
    setCurrentReturn(returnItem);
    setModalType("approve");
    form.setFieldsValue({ action: "approve" });
    setModalVisible(true);
  };

  const showRejectModal = (returnItem) => {
    setCurrentReturn(returnItem);
    setModalType("reject");
    form.setFieldsValue({ action: "reject" });
    setModalVisible(true);
  };

  const showCompleteModal = (returnItem) => {
    setCurrentReturn(returnItem);
    setModalType("complete");
    form.setFieldsValue({
      action: "complete",
      refund_amount: returnItem.order_detail?.total_price,
    });
    setModalVisible(true);
  };

  const handleModalOk = () => {
    form.validateFields().then((values) => {
      setActionLoading(true);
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
    try {
      await returnApi.updateStatus(currentReturn.id, {
        status: "approved",
        admin_note: values.admin_note,
      });
      message.success("Đã duyệt yêu cầu hoàn trả!");
      setModalVisible(false);
      fetchReturns();
    } catch (error) {
      console.error("Failed to approve return:", error);
      message.error("Có lỗi khi duyệt đơn hoàn trả");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectReturn = async (values) => {
    try {
      await returnApi.updateStatus(currentReturn.id, {
        status: "rejected",
        admin_note: values.admin_note,
      });
      message.success("Đã từ chối yêu cầu hoàn trả!");
      setModalVisible(false);
      fetchReturns();
    } catch (error) {
      console.error("Failed to reject return:", error);
      message.error("Có lỗi khi từ chối đơn hoàn trả");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteReturn = async (values) => {
    try {
      await returnApi.updateStatus(currentReturn.id, {
        status: "refunded",
        refund_amount: values.refund_amount,
        refund_method: values.refund_method,
        admin_note: values.admin_note,
      });
      message.success("Đã hoàn thành quá trình hoàn trả và hoàn tiền!");
      setModalVisible(false);
      fetchReturns();
    } catch (error) {
      console.error("Failed to complete return:", error);
      message.error("Có lỗi khi hoàn thành đơn hoàn trả");
    } finally {
      setActionLoading(false);
    }
  };

  const handleTableChange = (pagination) => {
    setPagination(pagination);
  };

  const getModalTitle = () => {
    switch (modalType) {
      case "approve":
        return "Duyệt yêu cầu hoàn trả";
      case "reject":
        return "Từ chối yêu cầu hoàn trả";
      case "complete":
        return "Xác nhận hoàn thành";
      default:
        return "";
    }
  };

  const getModalOkText = () => {
    switch (modalType) {
      case "approve":
        return "Duyệt";
      case "reject":
        return "Từ chối";
      case "complete":
        return "Xác nhận";
      default:
        return "OK";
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

  const formatCurrency = (value) => {
    if (!value) return "0 đ";
    return parseFloat(value).toLocaleString("vi-VN") + " đ";
  };

  const filteredData = returns.filter((item) => {
    const metaData = parseMetaData(item.order_detail?.meta_data);
    const returnCodeMatch = item.return_code
      ?.toLowerCase()
      .includes(searchText.toLowerCase());
    const orderNumberMatch = item.order?.tracking_number
      ?.toLowerCase()
      .includes(searchText.toLowerCase());
    const customerMatch = item.user?.name
      ?.toLowerCase()
      .includes(searchText.toLowerCase());
    const productMatch = metaData?.product?.name
      ?.toLowerCase()
      .includes(searchText.toLowerCase());

    const searchMatch =
      returnCodeMatch || orderNumberMatch || customerMatch || productMatch;
    const statusMatch = filterStatus ? item.status === filterStatus : true;

    return searchMatch && statusMatch;
  });

  const columns = [
    {
      title: t("tk.mht"),
      dataIndex: "return_code",
      key: "return_code",
      render: (text) => <Tag color="blue">{text}</Tag>,
      width: 150,
      fixed: "left",
    },
    {
      title: t("tk.khachhang"),
      key: "customer",
      render: (_, record) => {
        const user = record.meta_data?.user;
    
        return (
          <div className="min-w-[180px]">
            <div className="truncate">{user?.name}</div>
            <div className="text-gray-500 text-sm truncate">
              {user?.email}
            </div>
          </div>
        );
      },
      width: 200,
    },
    {
      title: t("sp.spham"),
      key: "product",
      render: (_, record) => {
        const metaData = parseMetaData(record.order_detail?.meta_data);
        const attributes = metaData?.product_variant?.attributes || [];
        return (
          <div className="flex items-center gap-2 min-w-[250px]">
            <Img
              src={metaData?.product?.img_path}
              className="w-12 h-12 object-cover rounded"
            />
            <div className="overflow-hidden">
              <div className="truncate">{metaData?.product?.name}</div>
              {attributes.length > 0 && (
                <div className="text-gray-500 text-sm">
                   {attributes.map((attr) => attr.name).join(", ")}
                </div>
              )}
              <div className="text-gray-500 text-sm">
                Giá: {formatCurrency(metaData?.product_variant?.price || metaData?.product?.price)}
              </div>
            </div>
          </div>
        );
      },
      width: 300,
    },
    
    {
      title: t("vch.active"),
      key: "status",
      render: (_, record) => (
        <Tag color={statusColors[record.status]}>
          {statusMap[record.status]}
        </Tag>
      ),
      width: 120,
    },
    {
      title: t("tk.ldoht"),
      key: "reason",
      render: (_, record) => (
        <div className="min-w-[200px]">
          <div className="truncate">{reasonMap[record.reason] || record.reason || "N/A"}</div>
          {record.description && (
            <div className="text-gray-500 text-sm truncate">
              {record.description}
            </div>
          )}
        </div>
      ),
      width: 200,
    },
    {
      title: t("vch.createdAt"),
      dataIndex: "created_at",
      key: "created_at",
      render: (text) => new Date(text).toLocaleDateString(),
      width: 120,
    },
    {
      title: t("vch.action"),
      key: "action",
      render: (_, record) => {
        const isPending = record.status === "pending";
        const isApproved = record.status === "approved";
        const isRefunded = record.status === "refunded";
        const isRejected = record.status === "rejected";

        return (
          <div className="flex flex-col gap-2">
            <div className="w-full grid grid-cols-2 gap-2">
              <Button
                type="primary"
                disabled={!isPending}
                onClick={() => showApproveModal(record)}
                size="small"
              >
                {t("tk.duyet")}
              </Button>
              <Button
                danger
                disabled={isRefunded || isRejected}
                onClick={() => showRejectModal(record)}
                size="small"
              >
                {t("tk.tchoi")}
              </Button>
            </div>
            <div className="w-full grid grid-cols-2 gap-2">
              <Button
                type="primary"
                disabled={!isApproved || isRefunded}
                onClick={() => showCompleteModal(record)}
                size="small"
              >
               {t("tk.Hthanh")}
              </Button>
              <Link
                to={`/admin/order-feedback/${record.id}`}
                className="text-sm text-blue-400 font-medium border rounded-sm text-center"
              >
               {t("tk.xem")}
              </Link>
            </div>
          </div>
        );
      },
      width: 180,
      fixed: "right",
    },
  ];

  return (
    <div className="p-4 bg-white dark:bg-[#2E3248] mx-auto rounded-lg overflow-hidden">
      <h2 className="text-2xl font-semibold dark:text-white mb-4">
      {t("tk.qlhoantra")}
      </h2>

      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
        <Input.Search
          placeholder={t("tk.tkhoantra")}
          allowClear
          enterButton={t("tk.timk")}
          size="large"
          onSearch={(value) => setSearchText(value)}
          className="w-full md:w-2/3"
        />
        <Select
          allowClear
          placeholder={t("tk.locttt")}
          size="large"
          className="w-full md:w-1/3"
          onChange={(value) => setFilterStatus(value)}
        >
          <Option value="pending">{t("tk.choxl")}</Option>
          <Option value="approved">{t("tk.dad")}</Option>
          <Option value="refunded">{t("tk.daht")}</Option>
          <Option value="rejected">{t("tk.datc")}</Option>
          <Option value="cancelled">{t("tk.dah")}</Option>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          bordered
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            showTotal: (total) => `Tổng ${total} đơn hoàn trả`,
          }}
          onChange={handleTableChange}
        />
      </div>

      <Modal
        title={getModalTitle()}
        visible={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        okText={getModalOkText()}
        cancelText={t("voucher.cancel")}
        width={600}
        okButtonProps={{ disabled: actionLoading }}
      >
        <Spin spinning={actionLoading}>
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
                  rules={[
                    { required: true, message: "Vui lòng nhập số tiền hoàn trả" },
                  ]}
                >
                  <InputNumber
                    style={{ width: "100%" }}
                    min={0}
                    formatter={(value) =>
                      `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    }
                    parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                  />
                </Form.Item>

                <Form.Item
                  label={t("tk.pthoantien")}
                  name="refund_method"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn phương thức hoàn tiền",
                    },
                  ]}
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
              rules={[{ required: true, message: "Vui lòng nhập ghi chú" }]}
            >
              <TextArea rows={4} placeholder={t("tk.nhapgc")} />
            </Form.Item>
          </Form>
        </Spin>
      </Modal>
    </div>
  );
};

export default OrderReturnFeedback;
import {
  Table,
  Space,
  Button,
  Dropdown,
  message,
  Modal,
  Checkbox,
  Input,
  Select,
  Switch,
  Drawer,
  Form,
  Row,
  Col,
  InputNumber,
  Typography,
} from "antd";
import { useEffect, useRef, useState } from "react";
import {
  DownOutlined,
  SettingOutlined,
  FormOutlined,
  DeleteOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { duplicateOutline } from "ionicons/icons";
import { IonIcon } from "@ionic/react";
import voucherApi from "../../../api/voucherApi";
import { usePagination, useFetchData } from "../../../hooks/shared";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { createStyles } from "antd-style";
import confirmAction from "../../../utils/showAlert";
import dayjs from "dayjs";

const { Search } = Input;

// Define custom styles for the table
const useStyle = createStyles(({ css, token }) => {
  const { antCls } = token;
  return {
    customTable: css`
      ${antCls}-table {
        ${antCls}-table-container {
          ${antCls}-table-body,
          ${antCls}-table-content {
            scrollbar-width: thin;
            scrollbar-color: #eaeaea transparent;
            scrollbar-gutter: stable;
          }
        }
      }
    `,
  };
});

function ListVoucher() {
  const navigate = useNavigate();
  const { t } = useTranslation("admin");
  const items = [
    {
      label: t("vch.deleteItem"),
      key: "1",
      icon: <DeleteOutlined />,
    },
  ];
  const { styles } = useStyle();
  const [form] = Form.useForm();

  const goToProductPage = (path) => {
    navigate(`/admin/vouchers/${path}`);
  };

  // Formatting utilities
  const formatDate = (dateString) => {
    return dateString ? dayjs(dateString).format("DD/MM/YYYY") : "";
  };

  const formatCurrency = (value) =>
    value != null ? `${Math.round(value).toLocaleString()} đ` : "";
  const formatPercent = (value) =>
    value != null ? `${Math.round(value)}%` : "";

  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: "left",
      width: 50,
      render: (text, record, index) => (
        <Typography.Text>{index + 1}</Typography.Text>
      ),
    },
    {
      title: t("vch.code"),
      dataIndex: "code",
      key: "code",
      width: 150,
      render: (text) => (
        <Typography.Text className="text-blue-500 font-medium">
          {text || ""}
        </Typography.Text>
      ),
      sorter: (a, b) =>
        (a.code || "").toLowerCase().localeCompare((b.code || "").toLowerCase()),
    },
    {
      title: t("vch.discountType"),
      dataIndex: "discount_type",
      key: "discount_type",
      width: 120,
      render: (text) => <Typography.Text>{text || ""}</Typography.Text>,
    },
    {
      title: t("vch.discountValue"),
      dataIndex: "discount_value",
      key: "discount_value",
      width: 150,
      render: (value, record) => (
        <Typography.Text strong type="success">
          {record.discount_type === "percent"
            ? formatPercent(value)
            : formatCurrency(value)}
        </Typography.Text>
      ),
    },
    {
      title: t("vch.minOrder"),
      dataIndex: "min_order_value",
      key: "min_order_value",
      width: 150,
      render: (value) => (
        <Typography.Text>{formatCurrency(value)}</Typography.Text>
      ),
    },
    {
      title: t("vch.startDate"),
      dataIndex: "start_date",
      key: "start_date",
      width: 120,
      render: (date) => (
        <Typography.Text>{formatDate(date)}</Typography.Text>
      ),
    },
    {
      title: t("vch.endDate"),
      dataIndex: "end_date",
      key: "end_date",
      width: 120,
      render: (date) => (
        <Typography.Text>{formatDate(date)}</Typography.Text>
      ),
    },
    {
      title: t("vch.maxUsage"),
      dataIndex: "max_usage",
      key: "max_usage",
      width: 100,
      render: (value) => <Typography.Text>{value ?? 0}</Typography.Text>,
    },
    {
      title: t("vch.usagePer"),
      dataIndex: "usage_per_user",
      key: "usage_per_user",
      width: 100,
      render: (value) => <Typography.Text>{value ?? 0}</Typography.Text>,
    },
    {
      title: t("vch.usedCount"),
      dataIndex: "used_count",
      key: "used_count",
      width: 100,
      render: (used_count) => (
        <Typography.Text>{used_count ?? 0}</Typography.Text>
      ),
    },
    {
      title: t("vch.max_discount"),
      dataIndex: "max_discount",
      key: "max_discount",
      width: 100,
      render: (value) => (value ? `${value.toLocaleString()} đ` : ""),
    },
    {
      title: t("vch.active"),
      dataIndex: "is_active",
      key: "is_active",
      width: 100,
      render: (is_active, record) => (
        <Switch
          checked={is_active}
          disabled={record.is_expired || record.used_count >= record.max_usage}
          onChange={async (checked) => {
            try {
              let res = await voucherApi.update(record.id, {
                is_active: checked ? 1 : 0,
              });

              if (res && res.success) {
                message.success("Update status successfully!");
                fetchData(pagination.current, pagination.pageSize);
              } else {
                message.error("Failed to update status");
              }
            } catch (error) {
              message.error("Failed to update status");
            }
          }}
        />
      ),
    },
    {
      title: t("vch.action"),
      key: "action",
      fixed: "right",
      width: 100,
      render: (_, record) => (
        <Space size="middle">
          <Button
            color="danger"
            variant="solid"
            icon={<DeleteOutlined />}
            onClick={() => handlerDeleteSoft(record.id)}
          />
          {!record.is_expired && (
            <Button
              color="warning"
              variant="solid"
              icon={<FormOutlined />}
              onClick={() => {
                setEditData(record);
                showDrawer();
                form.setFieldsValue({
                  ...record,
                  start_date: record.start_date
                    ? dayjs(record.start_date).format("YYYY-MM-DD")
                    : null,
                  end_date: record.end_date
                    ? dayjs(record.end_date).format("YYYY-MM-DD")
                    : null,
                });
                setImage(record.image);
              }}
            />
          )}
        </Space>
      ),
    },
  ];

  const { pagination, setPagination } = usePagination(0, 10);
  const { data, loading: voucherLoading, error, fetchData } = useFetchData(
    voucherApi.getAll,
    [],
    setPagination
  );

  const handlerDeleteMultiple = async (ids) => {
    if (ids.length === 0) {
      message.error("Please select at least one item to delete!");
      return;
    }

    await confirmAction({
      title: t("vch.areYouSure"),
      text: t("vch.thisActionCannot"),
      confirmButtonText: t("vch.yesDelete"),
      onConfirm: async () => {
        try {
          let res = await voucherApi.deleteMulti(ids.join(","));

          if (res && res.success) {
            Swal.fire({
              title: t("vch.delete"),
              text: t("vch.hasBeenDelete"),
              icon: "success",
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: t("vch.error"),
              text: t("vch.wentWrong"),
              icon: "error",
            });
          }
        } catch (error) {
          Swal.fire({
            title: t("vch.error"),
            text: t("vch.wentWrong"),
            icon: "error",
          });
        }
      },
    });
  };

  const handlerDeleteSoft = async (id) => {
    await confirmAction({
      title: t("vch.areYouSure"),
      text: t("vch.thisActionCannot"),
      confirmButtonText: t("vch.yesDelete"),
      onConfirm: async () => {
        try {
          let res = await voucherApi.deleteSoft(id);

          if (res && res.success) {
            Swal.fire({
              title: t("vch.delete"),
              text: t("vch.hasBeenDelete"),
              icon: "success",
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: t("vch.error"),
              text: t("vch.wentWrong"),
              icon: "error",
            });
          }
        } catch (error) {
          Swal.fire({
            title: t("vch.error"),
            text: t("vch.wentWrong"),
            icon: "error",
          });
        }
      },
    });
  };

  const handleMenuClick = async (e) => {
    switch (e.key) {
      case "1":
        await handlerDeleteMultiple(selectedRowKeys);
        break;
      default:
        break;
    }
  };

  const menuProps = {
    items,
    onClick: handleMenuClick,
  };

  const defaultCheckedList = columns.map((item) => item.key);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [checkedList, setCheckedList] = useState(
    JSON.parse(localStorage.getItem("checkedList"))?.listVoucher ||
      defaultCheckedList
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterName, setFilterName] = useState("code");
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState(null);
  const [editData, setEditData] = useState(null);
  const [loading, setLoading] = useState(false);
  const firstRender = useRef(true);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const showDrawer = () => {
    setOpen(true);
  };

  const onClose = () => {
    setOpen(false);
    form.resetFields();
    setImage(null);
    setEditData(null);
  };

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const handlerSearch = (value) => {
    fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
  };

  const sorts = [
    { value: "discount_value", label: t("vch.discountValue") },
    { value: "min_order_value", label: t("vch.minOrder") },
  ];

  const handleSortChange = (value) => {
    setSortField(value);
    if (value) {
      fetchData(
        pagination.current,
        pagination.pageSize,
        null,
        `${value}_${sortOrder}`
      );
    } else {
      fetchData(pagination.current, pagination.pageSize);
    }
  };

  const toggleSortOrder = () => {
    const newOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(newOrder);
    if (sortField) {
      fetchData(
        pagination.current,
        pagination.pageSize,
        null,
        `${sortField}_${newOrder}`
      );
    }
  };

  useEffect(() => {
    fetchData(pagination.current, pagination.pageSize);
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    fetchData(pagination.current, pagination.pageSize);
  }, [pagination.current, pagination.pageSize]);

  const handleSubmit = async (values) => {
    setLoading(true);

    try {
      // Kiểm tra ngày bắt đầu và ngày kết thúc
      const startDate = new Date(values.start_date);
      const endDate = new Date(values.end_date);
      const now = new Date();

      if (startDate > endDate) {
        form.setFields([
          {
            name: "end_date",
            errors: [t("vch.endDateMustGreaterThanStartDate")],
          },
        ]);
        setLoading(false);
        return;
      }

      // Kiểm tra voucher hết hạn khi chỉnh sửa ngày
      if (
        editData &&
        endDate < now &&
        (values.start_date !== editData.start_date ||
          values.end_date !== editData.end_date)
      ) {
        message.error(t("vch.expiredCannotEditDates"));
        setLoading(false);
        return;
      }

      // Chuẩn bị formData để gửi dữ liệu
      const formData = new FormData();
      formData.append("code", values.code);
      formData.append("discount_type", values.discount_type);
      formData.append("discount_value", values.discount_value);
      formData.append("min_order_value", values.min_order_value);
      formData.append("start_date", values.start_date);
      formData.append("end_date", values.end_date);
      formData.append("max_usage", values.max_usage);
      formData.append("usage_per_user", values.usage_per_user);
      formData.append(
        "max_discount",
        (values.max_discount || 0).toString().replace(/,/g, "")
      );
      formData.append("is_active", values.is_active ? 1 : 0);

      let res;
      if (editData) {
        formData.append("_method", "PUT");
        res = await voucherApi.updateFull(editData.id, formData);
      } else {
        res = await voucherApi.create(formData);
      }

      if (res && res.success) {
        message.success(res.message);
        form.resetFields();
        fetchData(pagination.current, pagination.pageSize);
        onClose();
      } else {
        message.error(res.message);
      }
    } catch (error) {
      if (error.response && error.response.status === 422) {
        const { errors } = error.response.data;
        form.setFields(
          Object.keys(errors).map((key) => ({
            name: key,
            errors: errors[key],
          }))
        );
      } else {
        message.error(
          error.response?.data?.message ||
            error.message ||
            t("vch.submitFailed")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const discountType = Form.useWatch("discount_type", form);
  const minOrderValue = Form.useWatch("min_order_value", form);

  useEffect(() => {
    if (discountType === "fixed") {
      form.setFieldsValue({ max_discount: null });
    }
  }, [discountType, form]);

  useEffect(() => {
    if (editData && editData.discount_type === "fixed") {
      form.setFieldsValue({ max_discount: null });
    }
  }, [editData, form]);

  return (
    <div className="bg-white p-5 dark:bg-[#2E3248]">
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">
        {t("vouchers.title")}
      </h1>
      <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
        <div className="flex gap-3">
          <Dropdown menu={menuProps}>
            <Button>
              <Space>
                {t("vch.actions")} <DownOutlined />
              </Space>
            </Button>
          </Dropdown>
          <Select
            defaultValue={t("vch.filter")}
            options={options.filter((item) =>
              ["code", "discount_type", "is_active"].includes(item.value)
            )}
            onChange={(value) => setFilterName(value)}
            className="w-[150px]"
          />
          <Search
            placeholder={t("vch.inputSearch")}
            onSearch={handlerSearch}
            className="w-[200px]"
            allowClear
          />
          <Button
            type="primary"
            icon={<DeleteOutlined />}
            onClick={() => goToProductPage("trash")}
          >
            {t("vch.trashCan")}
          </Button>
        </div>
        <div className="flex gap-3">
          <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
          <Button type="primary" onClick={showDrawer}>
            <IonIcon icon={duplicateOutline} className="text-lg" />
            {t("vch.create")}
          </Button>
        </div>
      </div>

      <Modal
        title={t("vch.viewColumns")}
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
      >
        <Checkbox.Group
          value={checkedList}
          options={options}
          onChange={(value) => {
            setCheckedList(value);
            let checkedList = JSON.parse(localStorage.getItem("checkedList")) || {};
            checkedList.listVoucher = value;
            localStorage.setItem("checkedList", JSON.stringify(checkedList));
          }}
          className="grid grid-cols-2 gap-5"
        />
      </Modal>

      <Table
        className={styles.customTable}
        loading={voucherLoading}
        rowSelection={{
          type: "checkbox",
          onChange: (selectedRowKeys, selectedRows) => {
            setSelectedRowKeys(selectedRowKeys);
          },
        }}
        columns={newColumns}
        dataSource={data.vouchers?.map((voucher) => ({
          ...voucher,
          key: voucher.id,
        }))}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ["5", "10", "20", "50"],
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} items`,
          showQuickJumper: true,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      <Drawer
        title={editData ? t("vch.edit") : t("vch.create")}
        width={600}
        onClose={onClose}
        open={open}
        styles={{ body: { paddingBottom: 80 } }}
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          onFinishFailed={(errorInfo) =>
            console.log("Validation Failed:", errorInfo)
          }
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="code"
                label={t("vch.code")}
                rules={[{ required: true, message: t("vch.requiredCode") }]}
              >
                <Input placeholder={t("vch.inputCode")} disabled={editData} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="discount_type"
                label={t("vch.discountType")}
                rules={[
                  { required: true, message: t("vch.requiredDiscountType") },
                ]}
              >
                <Select
                  placeholder={t("vch.inputDiscountType")}
                  disabled={editData}
                >
                  <Select.Option value="percent">{t("vch.percent")}</Select.Option>
                  <Select.Option value="fixed">{t("vch.amount")}</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="discount_value"
                label={t("vch.discountValue")}
                rules={[
                  { required: true, message: t("vch.requiredDiscountValue") },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const discountType = getFieldValue("discount_type");
                      const minOrderValue = getFieldValue("min_order_value");

                      if (value === undefined || value === "") {
                        return Promise.resolve();
                      }

                      if (value <= 0) {
                        return Promise.reject(
                          new Error(t("vch.mustBeGreaterThanZero"))
                        );
                      }

                      if (discountType === "percent") {
                        if (value > 100) {
                          return Promise.reject(
                            new Error(t("vch.maxPercentError"))
                          );
                        }
                      } else if (discountType === "fixed") {
                        if (
                          minOrderValue !== undefined &&
                          Number(value) > Number(minOrderValue)
                        ) {
                          return Promise.reject(
                            new Error(t("vch.discountGreaterThanMinOrder"))
                          );
                        }
                      }

                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <InputNumber
                  placeholder={t("vch.inputDiscountValue")}
                  style={{ width: "100%" }}
                  min={1}
                  max={99999999}
                  disabled={editData}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="min_order_value"
                label={t("vch.minOrder")}
                rules={[
                  { required: true, message: t("vch.requiredMinOrder") },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const discountValue = getFieldValue("discount_value");
                      const discountType = getFieldValue("discount_type");

                      if (value === undefined || value === "") {
                        return Promise.resolve();
                      }

                      if (value <= 0) {
                        return Promise.reject(
                          new Error(t("vch.mustBeGreaterThanZero"))
                        );
                      }

                      if (
                        discountType === "fixed" &&
                        discountValue !== undefined &&
                        Number(value) < Number(discountValue)
                      ) {
                        return Promise.reject(
                          new Error(t("vch.minOrderMustGreaterThanDiscount"))
                        );
                      }

                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <InputNumber
                  placeholder={t("vch.inputMinOrder")}
                  style={{ width: "100%" }}
                  min={1}
                  max={99999999}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="start_date"
                label={t("vch.startDate")}
                rules={[
                  { required: true, message: t("vch.requiredStartDate") },
                  () => ({
                    validator(_, value) {
                      if (!editData && value) {
                        const selectedDate = dayjs(value).format("YYYY-MM-DD");
                        const today = dayjs().format("YYYY-MM-DD");

                        if (selectedDate < today) {
                          return Promise.reject(
                            new Error(t("vch.startDateMustBeFuture"))
                          );
                        }
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input type="date" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="end_date"
                label={t("vch.endDate")}
                rules={[
                  { required: true, message: t("vch.requiredEndDate") },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const startDate = getFieldValue("start_date");
                      const today = dayjs().format("YYYY-MM-DD");

                      if (value) {
                        const endDateFormatted = dayjs(value).format("YYYY-MM-DD");
                        if (endDateFormatted <= today) {
                          return Promise.reject(
                            new Error(t("vch.endDateMustBeAfterToday"))
                          );
                        }

                        if (startDate) {
                          const startDateFormatted = dayjs(startDate).format("YYYY-MM-DD");
                          if (startDateFormatted > endDateFormatted) {
                            return Promise.reject(
                              new Error(t("vch.endDateMustGreaterThanStartDate"))
                            );
                          }
                        }
                      }

                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <Input type="date" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="max_usage"
                label={t("vch.maxUsage")}
                rules={[
                  { required: true, message: t("vch.requiredMaxUsage") },
                  {
                    validator: (_, value) => {
                      if (value <= 0) {
                        return Promise.reject(
                          new Error(t("vch.mustBeGreaterThanZero"))
                        );
                      }
                      if (
                        value !== undefined &&
                        !Number.isInteger(Number(value))
                      ) {
                        return Promise.reject(
                          new Error(t("vch.mustBeInteger"))
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber
                  placeholder={t("vch.inputMaxUsage")}
                  style={{ width: "100%" }}
                  min={1}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="usage_per_user"
                label={t("vch.usagePer")}
                dependencies={["max_usage"]}
                rules={[
                  { required: true, message: t("vch.requiredUsagePer") },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const maxUsage = getFieldValue("max_usage");

                      if (value <= 0) {
                        return Promise.reject(
                          new Error(t("vch.mustBeGreaterThanZero"))
                        );
                      }
                      if (
                        value !== undefined &&
                        !Number.isInteger(Number(value))
                      ) {
                        return Promise.reject(
                          new Error(t("vch.mustBeInteger"))
                        );
                      }
                      if (maxUsage !== undefined && value > maxUsage) {
                        return Promise.reject(
                          new Error(t("vch.usagePerExceedMax"))
                        );
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <InputNumber
                  placeholder={t("vch.inputUsagePer")}
                  style={{ width: "100%" }}
                  min={1}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="max_discount"
                label={t("vch.maxDiscount")}
                rules={[
                  {
                    validator: (_, value) => {
                      if (discountType === "percent") {
                        if (value === undefined || value === null) {
                          return Promise.reject(
                            new Error(t("vch.requiredMaxDiscount"))
                          );
                        }
                        if (value <= 0) {
                          return Promise.reject(
                            new Error(t("vch.mustBeGreaterThanZero"))
                          );
                        }
                        if (
                          value !== undefined &&
                          minOrderValue !== undefined &&
                          Number(value) > Number(minOrderValue)
                        ) {
                          return Promise.reject(
                            new Error(t("vch.maxDiscountGreaterThanMinOrder"))
                          );
                        }
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={1}
                  placeholder={t("vch.maxDiscount")}
                  disabled={discountType !== "percent"}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="is_active"
                label={t("vch.active")}
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24} style={{ textAlign: "right" }}>
              <Button type="primary" htmlType="submit" loading={loading}>
                {t("vch.submit")}
              </Button>
            </Col>
          </Row>
        </Form>
      </Drawer>
    </div>
  );
}

export default ListVoucher;

//hoan==================================
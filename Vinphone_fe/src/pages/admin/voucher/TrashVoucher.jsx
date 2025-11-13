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
  Form,
  Tooltip,
  Typography,
} from "antd";
import { useEffect, useRef, useState } from "react";
import {
  DownOutlined,
  SettingOutlined,
  DeleteOutlined,
  UndoOutlined,
  RollbackOutlined,
  RetweetOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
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



function TrashVoucher() {
  const navigate = useNavigate();
  const { t } = useTranslation("admin");
  const items = [
    {
      label: t("vch.restoreItem"),
      key: "1",
      icon: <RetweetOutlined />,
    },
    {
      label: t("vch.deleteItem"),
      key: "2",
      icon: <DeleteOutlined />,
    },
  ];
  const { styles } = useStyle();

  const goToProductPage = (path) => {
    navigate(`/admin/vouchers/${path}`);
  };

  // Formatting utilities
  const formatDate = (dateString) => {
    return dateString ? dayjs(dateString).format("DD/MM/YYYY") : "";
  };

  const formatCurrency = (value) =>
    value != null ? `${Math.round(value).toLocaleString()} VND` : "";
  const formatPercent = (value) =>
    value != null ? `${Math.round(value)}%` : "";

  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: "left",
      width: 50,
      render: (text, record, index) => index + 1,
    },
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 50,
      render: (id) => <Typography.Text>{id}</Typography.Text>,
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
    // {
    //   title: t("vch.active"),
    //   dataIndex: "is_active",
    //   key: "is_active",
    //   width: 100,
    //   render: (is_active, record) => (
    //     <Switch
    //       checked={is_active}
    //       disabled={record.is_expired || record.used_count >= record.max_usage}
    //       onChange={async (checked) => {
    //         try {
    //           let res = await voucherApi.update(record.id, {
    //             is_active: checked ? 1 : 0,
    //           });

    //           if (res && res.success) {
    //             message.success(t("vch.updateSuccess"));
    //             fetchData(pagination.current, pagination.pageSize);
    //           } else {
    //             // message.error(t("vch.updateFailed"));
    //           }
    //         } catch (error) {
    //           // message.error(t("vch.updateFailed"));
    //         }
    //       }}
    //     />
    //   ),
    // },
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
            onClick={() => handlerDestroyVoucher(record.id)}
          />
          <Button
            color="warning"
            variant="solid"
            icon={<UndoOutlined />}
            onClick={() => handlerRestoreVoucher(record.id)}
          />
        </Space>
      ),
    },
  ];

  const defaultCheckedList = columns.map((item) => item.key);
  const { pagination, setPagination } = usePagination(0, 10);
  const {
    data,
    loading: voucherLoading,
    error,
    fetchData,
  } = useFetchData(voucherApi.getAllTrash, [], setPagination);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [filterName, setFilterName] = useState("code");
  const [checkedList, setCheckedList] = useState(
    JSON.parse(localStorage.getItem("checkedList"))?.listTrashVoucher ||
    defaultCheckedList
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const firstRender = useRef(true);
  const [form] = Form.useForm();

  const handlerDestroyVoucher = async (id) => {
    await confirmAction({
      title: t("vch.areYouSure"),
      text: t("vch.thisActionCannot"),
      confirmButtonText: t("vch.yesDelete"),
      onConfirm: async () => {
        try {
          let res = await voucherApi.delete(id);

          if (res && res.success) {
            Swal.fire({
              title: "Deleted!",
              text: "Your file has been deleted.",
              icon: "success",
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: "Error!",
              text: "Something went wrong. Please try again.",
              icon: "error",
            });
          }
        } catch (error) {
          Swal.fire({
            title: "Error!",
            text: "Something went wrong. Please try again.",
            icon: "error",
          });
        }
      },
    });
  };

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
          let res = await voucherApi.destroyMulti(ids.join(","));

          if (res && res.success) {
            Swal.fire({
              title: "Deleted!",
              text: "Your file has been deleted.",
              icon: "success",
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: "Error!",
              text: "Something went wrong. Please try again.",
              icon: "error",
            });
          }
        } catch (error) {
          Swal.fire({
            title: "Error!",
            text: "Something went wrong. Please try again.",
            icon: "error",
          });
        }
      },
    });
  };

  const handlerRestoreMultiple = async (ids) => {
    if (ids.length === 0) {
      message.error("Please select at least one item to restore!");
      return;
    }

    await confirmAction({
      title: "Are you sure?",
      text: "Do you want to restore the selected items?",
      confirmButtonText: "Yes, restore it!",
      onConfirm: async () => {
        try {
          let res = await voucherApi.restoreMulti(ids.join(","));

          if (res && res.success) {
            Swal.fire({
              title: "Restored!",
              text: "Your file has been restored.",
              icon: "success",
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: "Error!",
              text: "Something went wrong. Please try again.",
              icon: "error",
            });
          }
        } catch (error) {
          Swal.fire({
            title: "Error!",
            text: "Something went wrong. Please try again.",
            icon: "error",
          });
        }
      },
    });
  };

  const handlerRestoreVoucher = async (id) => {
    await confirmAction({
     
      onConfirm: async () => {
        try {
          let res = await voucherApi.restore(id);

          if (res && res.success) {
            Swal.fire({
              title: "Restored!",
              text: "Your file has been restored.",
              icon: "success",
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: "Error!",
              text: "Something went wrong. Please try again.",
              icon: "error",
            });
          }
        } catch (error) {
          Swal.fire({
            title: "Error!",
            text: "Something went wrong. Please try again.",
            icon: "error",
          });
        }
      },
    });
  };

  const handleMenuClick = async (e) => {
    switch (e.key) {
      case "1":
        await handlerRestoreMultiple(selectedRowKeys);
        break;
      case "2":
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

  const sorts = [
    { value: "discount_value", label: t("vch.discountValue") },
    { value: "used_count", label: t("vch.usedCount") },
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

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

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

  const handlerSearch = (value) => {
    fetchData(
      pagination.current,
      pagination.pageSize,
      `&${filterName}=${value}`
    );
  };

  return (
    <div className="bg-white p-5 dark:bg-[#2E3248]">
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">
        {t("vouchers.title")} - {t("vch.trashCan")}
      </h1>
      <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
        <div className="flex gap-3">
          <Dropdown menu={menuProps}>
            <Button>
              <Space>
                {t("vch.actions")}
                <DownOutlined />
              </Space>
            </Button>
          </Dropdown>
          <Select
            defaultValue={t("vch.filter")}
            options={options.filter((item) =>
              ["code"].includes(item.value)
            )}
            onChange={(value) => setFilterName(value)}
            className="w-[150px]"
          />
          <Search
            placeholder={t("vch.inputSearch")}
            onSearch={(value) => handlerSearch(value)}
            className="w-[200px]"
            allowClear
          />
          <Button
            type="primary"
            icon={<RollbackOutlined />}
            onClick={() => goToProductPage("")}
          >
            {t("vch.IntrashCan")}
          </Button>
        </div>
        <div className="flex gap-3">
          {/* <Select
            placeholder={t("vch.sortBy")}
            options={sorts}
            onChange={handleSortChange}
            className="w-[150px]"
            allowClear
          /> */}
          {/* <Tooltip
            title={
              sortOrder === "asc"
                ? t("vch.sortDescending")
                : t("vch.sortAscending")
            }
          >
            <Button onClick={toggleSortOrder} type="default">
              {sortOrder === "asc" ? (
                <SortAscendingOutlined />
              ) : (
                <SortDescendingOutlined />
              )}
            </Button>
          </Tooltip> */}
          <Button
            type="primary"
            icon={<SettingOutlined />}
            onClick={showModal}
          />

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
            checkedList.listTrashVoucher = value;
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
        scroll={{
          x: "max-content",
        }}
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
    </div>
  );
}

export default TrashVoucher;
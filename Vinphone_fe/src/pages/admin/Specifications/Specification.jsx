import { useState, useEffect, useRef } from "react";
import { Table, Input, Form, Dropdown, Button, Switch, Select, Space, Card, Modal, Checkbox, message, Tooltip } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, DownOutlined, EyeOutlined, UserOutlined, SettingOutlined, DownloadOutlined, SortAscendingOutlined, SortDescendingOutlined } from "@ant-design/icons";

import { usePagination, useFetchData } from "../../../hooks/shared";
import Swal from "sweetalert2";
import specificationApi from "../../../api/specificationApi";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const { Search } = Input;

const Specification = () => {
  const { t } = useTranslation('admin');
  const columns = [
    { title: t("vch.name"), dataIndex: "name", key: "name" },
    { title: t("vch.duongdantinh"), dataIndex: "slug", key: "slug" },
    { title: t("vch.description"), dataIndex: "description", key: "description" },
    {
      title: t("vch.action"),
      key: "action",
      render: (_, record) => (
        <Space>
          <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDeleteSoft(record.id)}></Button>
          <Button color="warning" variant="solid" icon={<EditOutlined />} onClick={() => {
            setEditData(record);
            form.setFieldsValue(record);
          }}></Button>
        </Space>
      ),
    },
  ];

  const { pagination, setPagination } = usePagination(0, 10);
  const { data, loading: specificationsLoading, error, fetchData } = useFetchData(specificationApi.getAll, [], setPagination);

  const [specifications, setSpecifications] = useState([
    { key: 1, name: "Màu sắc", slug: "mau-sac", sort: "Tùy chỉnh sắp xếp", category: "Đỏ" },
  ]);
  const defaultCheckedList = columns.map((item) => item.key);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listSpecification || defaultCheckedList);
  const [editData, setEditData] = useState(null);
  const [filterType, setFilterType] = useState('name'); // State cho loại bộ lọc
  const [sortField, setSortField] = useState(null); // State cho trường sắp xếp
  const [sortOrder, setSortOrder] = useState("asc"); // State cho thứ tự sắp xếp

  const navigate = useNavigate();

  const goToSpecificationPage = (path) => {
    navigate(`/admin/specifications/${path}`);
  };

  const handlerDeleteSoft = async (id) => {
    try {
      Swal.fire({
        title: t("vch.areYouSure"),
        text: t("vch.thisActionCannot"),
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: t("vch.yesDelete")
      }).then(async (result) => {
        if (result.isConfirmed) {
          let res = await specificationApi.deleteSoft(id);

          if (res && res.success) {
            message.success(t("vch.deleteSucc"));
          } else {
            message.error(t("vch.deleteFail"));
          }

          fetchData(pagination.current, pagination.pageSize);
        }
      });
    } catch (error) {
      message.error(t("vch.deleteFail"));
    }
  };

  const handlerDeleteMultiple = async (ids) => {
    try {
      if (ids.length === 0) {
        message.error(t("vch.tbDeleteAll"));
        return;
      }

      let res = await specificationApi.deleteMulti(ids.join(','));

      if (res && res.success) {
        message.success(t("vch.deleteSucc"));
      } else {
        message.error(t("vch.deleteFail"));
      }

      fetchData(pagination.current, pagination.pageSize);
    } catch (error) {
      message.error(t("vch.deleteFail"));
    }
  };

  const items = [
    {
      label: t("vch.deleteItem"),
      key: '1',
      icon: <DeleteOutlined />,
    }
  ];

  const handleMenuClick = async (e) => {
    switch (e.key) {
      case '1':
        await handlerDeleteMultiple(selectedRowKeys);
        break;
      case '2':
        break;
      case '3':
        break;
    }
  };

  const menuProps = {
    items,
    onClick: handleMenuClick,
  };

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const filterOptions = [
    { label: t("vch.name"), value: "name" },
    { label: t("vch.description"), value: "description" },
  ];

  const sortOptions = [
    { value: "name", label: t("vch.name") },
    { value: "description", label: t("vch.description") },
  ];

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleDelete = (key) => {
    setSpecifications(specifications.filter((attr) => attr.key !== key));
  };

  const handlerSearch = (value) => {
    const query = `&${filterType}=${value}`;
    fetchData(pagination.current, pagination.pageSize, query);
  };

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

  const firstRender = useRef(true);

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

  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    setLoading(true);

    try {
      let res;

      if (editData) {
        res = await specificationApi.updateFull(editData.id, values);
      } else {
        res = await specificationApi.create(values);
      }

      console.log("res", res);

      if (res && res.success) {
        message.success(res.message);
        form.resetFields();
        setEditData(null);
        fetchData(pagination.current, pagination.pageSize);
      } else {
        message.error(res.message);
      }
    } catch (error) {
      if (error.response.data.errors) {
        Object.keys(error.response.data.errors).forEach((item) => {
          message.error(error.response.data.errors[item]);
        });
      } else {
        message.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white shadow-lg rounded-lg dark:bg-[#2E3248]">
      <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('sidebar.specifications')}</h1>

      <div className="flex gap-6">
        {/* Form Thêm Thuộc Tính */}
        <Card className="mx-auto w-1/3 p-0 bg-white dark:bg-[#2E3248] shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">{editData ? t("sp.updatets") : t("sp.addts")}</h3>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{ store: false }}
            className="space-y-4"
          >
            <Form.Item
              label={<span className="">{t("sp.thongso")}</span>}
              name="name"
              rules={[{ required: true, message: "Vui lòng nhập thông số!" }]}
            >
              <Input placeholder={t("sp.nhapts")} className="rounded-lg p-2 border-gray-300" />
            </Form.Item>

            <Form.Item
              label={<span className="">{t("vch.duongdantinh")}</span>}
              name="slug"
              rules={[]}
            >
              <Input placeholder={t("vch.nhapddtinh")} className="rounded-lg p-2 border-gray-300" />
            </Form.Item>

            <Form.Item
              label={<span className="">{t("vch.description")}</span>}
              name="description"
              rules={[{ required: true, message: "Vui lòng nhập mô tả!" }]}
            >
              <Input.TextArea
                placeholder={t("vch.inputDescription")}
                className="rounded-lg p-2 border-gray-300"
                autoSize={{ minRows: 3 }}
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                icon={editData ? "" : <PlusOutlined />}
                className="w-full h-10 text-lg font-medium"
                htmlType="submit"
                loading={loading}
              >
                {editData ? t("sp.updatets") : t("sp.addts")}
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {/* Danh Sách Thuộc Tính */}
        <div className="w-2/3">
          <div className='flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white'>
            <div className='flex gap-2'>
              <Dropdown menu={menuProps}>
                <Button>
                  <Space>
                    {t("vch.actions")}
                    <DownOutlined />
                  </Space>
                </Button>
              </Dropdown>
              <Space.Compact>
                <Select
                  defaultValue="name"
                  options={filterOptions}
                  onChange={(value) => setFilterType(value)}
                  className="w-[150px]"
                />
                <Search
                  placeholder={t("vch.inputSearch")}
                  onSearch={(value) => handlerSearch(value)}
                  style={{ width: 200 }}
                  allowClear
                />
              </Space.Compact>
              {/* <Select
                allowClear
                options={sortOptions}
                placeholder={t("vch.sortBy")}
                onChange={handleSortChange}
                className="w-[150px]"
              />
              <Tooltip title={sortOrder === "asc" ? t("vch.sortAsc") : t("vch.sortDesc")}>
                <Button
                  icon={
                    sortOrder === "asc" ? (
                      <SortAscendingOutlined />
                    ) : (
                      <SortDescendingOutlined />
                    )
                  }
                  onClick={toggleSortOrder}
                />
              </Tooltip> */}
              <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToSpecificationPage('trash')}>
                {t("vch.trashCan")}
              </Button>
            </div>
            <div className='flex gap-2'>
              <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
            </div>
          </div>

          <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
            <Checkbox.Group
              value={checkedList}
              options={options}
              onChange={(value) => {
                setCheckedList(value);
                let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
                checkedList.listSpecification = value;
                localStorage.setItem('checkedList', JSON.stringify(checkedList));
              }}
              className='flex flex-col gap-5'
            />
          </Modal>

          <Table
            loading={specificationsLoading}
            rowSelection={{
              type: "checkbox",
              onChange: (selectedRowKeys) => {
                setSelectedRowKeys(selectedRowKeys);
              },
            }}
            columns={newColumns}
            dataSource={data.specifications?.map((brand) => ({
              ...brand,
              key: brand.id,
            }))}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50', '100'],
              onChange: (page, pageSize) => {
                setPagination({ current: page, pageSize });
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Specification;
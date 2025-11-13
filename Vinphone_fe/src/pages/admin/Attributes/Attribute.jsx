import React, { useState, useEffect, useRef, useContext, useMemo } from "react";
import { Table, Input, Form, Dropdown, Button, Switch, Select, Space, Card, Modal, Checkbox, message, InputNumber } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, DownOutlined, EyeOutlined, UserOutlined, SettingOutlined, DownloadOutlined, HolderOutlined } from "@ant-design/icons";
import attributeApi from "../../../api/attributeApi";
import { usePagination, useFetchData } from "../../../hooks/shared";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { DndContext } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from "react-i18next";

const { Search } = Input;

// Context để truyền các thuộc tính kéo thả
const RowContext = React.createContext({});

// Component nút kéo (DragHandle)
const DragHandle = () => {
  const { setActivatorNodeRef, listeners } = useContext(RowContext);
  return (
    <Button
      type="text"
      size="small"
      icon={<HolderOutlined />}
      style={{ cursor: 'move' }}
      ref={setActivatorNodeRef}
      {...listeners}
    />
  );
};

// Component Row tùy chỉnh để hỗ trợ kéo thả
const Row = (props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props['data-row-key'] });

  const style = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 9999 } : {}),
  };

  const contextValue = useMemo(
    () => ({ setActivatorNodeRef, listeners }),
    [setActivatorNodeRef, listeners],
  );

  return (
    <RowContext.Provider value={contextValue}>
      <tr {...props} ref={setNodeRef} style={style} {...attributes} />
    </RowContext.Provider>
  );
};

const Attribute = () => {
  const { t } = useTranslation("admin");
  // Cột của bảng, thêm cột "Sort" để kéo thả
  const columns = [
    {
      key: 'sort',
      align: 'center',
      width: 80,
      render: () => <DragHandle />,
    },
    { title: t("vch.name"), dataIndex: "name", key: "name" },
    { title: t("vch.duongdantinh"), dataIndex: "slug", key: "slug" },
    { title: t("vch.description"), dataIndex: "description", key: "description" },
    // { title: "Trang thái", dataIndex: "active", key: "active", render: (active) => <Switch checked={active} /> },
    {
      title: t("vch.action"),
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            color="danger"
            variant="solid"
            icon={<DeleteOutlined />}
            onClick={() => handlerDeleteSoft(record.id)}
          />
          <Button
            color="warning"
            variant="solid"
            icon={<EditOutlined />}
            onClick={() => {
              setEditData(record);
              form.setFieldsValue(record);
            }}
          />
          <Button
            color="cyan"
            variant="solid"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/admin/attribute-values?attribute_id=${record.id}`)}
          />
        </Space>
      ),
    },
  ];

  const { pagination, setPagination } = usePagination(0, 5);
  const { data, loading: attributesLoading, error, fetchData } = useFetchData(attributeApi.getAll, [], setPagination);
  const defaultCheckedList = columns.map((item) => item.key);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listAttributes || defaultCheckedList);
  const [editData, setEditData] = useState(null);
  const [dataSource, setDataSource] = useState([]); // Dữ liệu bảng

  const navigate = useNavigate();

  const goToAttributePage = (path) => {
    navigate(`/admin/attributes/${path}`);
  };

  // Cập nhật dataSource khi dữ liệu từ API thay đổi
  useEffect(() => {
    if (data.attributes) {
      const sortedData = data.attributes
        .map((item) => ({
          ...item,
          key: item.id.toString(), // Đảm bảo key là string để phù hợp với dnd-kit
        }))
        .sort((a, b) => a.priority - b.priority); // Sắp xếp theo priority
      setDataSource(sortedData);
    }
  }, [data.attributes]);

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
          let res = await attributeApi.deleteSoft(id);
          if (res && res.success) {
            message.success(t("vch.hasBeenDelete"));
          } else {
            message.error(t("vch.wentWrong"));
          }
          fetchData(pagination.current, pagination.pageSize);
        }
      });
    } catch (error) {
      message.error(t("vch.wentWrong"));
    }
  };

  const handlerDeleteMultiple = async (ids) => {
    try {
      if (ids.length === 0) {
        message.error(t("vch.tbDeleteAll"));
        return;
      }
      let res = await attributeApi.deleteMulti(ids.join(','));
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
      default:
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

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handlerSearch = (value) => {
    fetchData(pagination.current, pagination.pageSize, `&name=${value}`);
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
        res = await attributeApi.updateFull(editData.id, values);
      } else {
        res = await attributeApi.create(values);
      }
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
        })
      } else {
        message.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Xử lý kéo thả để cập nhật priority
  const onDragEnd = async ({ active, over }) => {
    if (active.id !== over?.id) {
      setDataSource((prevState) => {
        const activeIndex = prevState.findIndex((record) => record.key === active.id);
        const overIndex = prevState.findIndex((record) => record.key === over.id);
        const newData = arrayMove(prevState, activeIndex, overIndex).map((item, index) => ({
          ...item,
          priority: index + 1, // Cập nhật priority theo thứ tự mới
        }));

        // Gửi API để cập nhật priority vào database
        updatePriorityToDatabase(newData);

        return newData;
      });
    }
  };

  // Hàm gửi API cập nhật priority
  const updatePriorityToDatabase = async (data) => {
    try {
      const response = await attributeApi.updateOrder(
        data.map((item) => ({ id: item.id, priority: item.priority }))
      );
      if (response && response.success) {
        message.success(t("vch.updateSuccess"));
      } else {
        message.error(t("vch.updateFail"));
      }
    } catch (error) {
      message.error('t("vch.errorUpdate")' + error.message);
    }
  };

  return (
    <div className="p-6 bg-white shadow-lg rounded-lg dark:bg-[#2E3248]">
      <h2 className="text-xl font-semibold mb-4 dark:text-white">{t("vch.quanlytt")}</h2>

      <div className="flex gap-6">
        {/* Form Thêm Thuộc Tính */}
        <Card className="mx-auto w-1/3 p-0 bg-white dark:bg-[#2E3248] shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">{t("sp.themthuoctinh")}</h3>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{ store: false }}
            className="space-y-4"
          >
            <Form.Item
              label={<span>{t("vch.tenthuoctinh")}</span>}
              name="name"
              rules={[{ required: true, message: "Vui lòng nhập tên thuộc tính!" }]}
            >
              <Input placeholder={t("vch.nhaptentt")} className="rounded-lg p-2 border-gray-300" />
            </Form.Item>
            <Form.Item
              label={<span>{t("vch.duongdantinh")}</span>}
              name="slug"
              rules={[]}
            >
              <Input placeholder={t("vch.nhapddtinh")} className="rounded-lg p-2 border-gray-300" />
            </Form.Item>
            <Form.Item
              label={<span>{t("vch.description")}</span>}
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
                // icon={editData ? "" : <PlusOutlined />}
                className="w-full h-10 text-lg font-medium"
                htmlType="submit"
                loading={loading}
              >
                {editData ? t("vch.capnhattt") : t("sp.themthuoctinh")}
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
                <Search
                  placeholder={t("vch.inputSearch")}
                  onSearch={(value) => handlerSearch(value)}
                  style={{ width: 200 }}
                />
              </Space.Compact>
              <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToAttributePage('trash')}>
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
                checkedList.listAttributes = value;
                localStorage.setItem('checkedList', JSON.stringify(checkedList));
              }}
              className='flex flex-col gap-5'
            />
          </Modal>

          <DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={onDragEnd}>
            <SortableContext
              items={dataSource.map((i) => i.key)}
              strategy={verticalListSortingStrategy}
            >
              <Table
                loading={attributesLoading}
                rowSelection={{
                  type: "checkbox",
                  onChange: (selectedRowKeys) => setSelectedRowKeys(selectedRowKeys),
                }}
                columns={newColumns}
                dataSource={dataSource}
                pagination={{
                  current: pagination.current,
                  pageSize: pagination.pageSize,
                  total: pagination.total,
                  showSizeChanger: true,
                  pageSizeOptions: ['5', '10'],
                  onChange: (page, pageSize) => {
                    setPagination({ current: page, pageSize });
                  },
                }}
                components={{ body: { row: Row } }}
                rowKey="key"
              />
            </SortableContext>
          </DndContext>
        </div>
      </div>
    </div>
  );
};

export default Attribute;
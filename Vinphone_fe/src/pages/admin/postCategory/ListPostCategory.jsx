import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Col, Drawer, Form, Row } from 'antd';
import { useEffect, useRef, useState, useCallback } from 'react';
import { DownloadOutlined, DownOutlined, SettingOutlined, FormOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons'
import { IonIcon } from '@ionic/react';
import postCategoryApi from '../../../api/postCategoryApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const { Search } = Input;

function ListPostCategory() {
  const navigate = useNavigate();

    const goToProductPage = (path) => {
        navigate(`/admin/post-categories/${path}`); // Điều hướng đến trang sản phẩm
    };
  const { t } = useTranslation("admin");
  
  const items = [
    {
      label: t("vch.deleteItem"),
      key: "1",
      icon: <DeleteOutlined />,
    },
  ];
  
  const defaultColumns = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      render: (text, record, index) => index + 1,
    },
   
    {
      title: t("vch.name"),
      dataIndex: "name",
      key: "name",
      render: (text) => <a>{text}</a>,
      sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
    },
    {
      title: t("vch.description"),
      dataIndex: "description",
      key: "description",
    },
    {
      title: t("vch.action"),
      key: "action",
      render: (_, record) => (
        <Space size="middle">
          <Button
            color="danger" variant="solid"
            icon={<DeleteOutlined />}
            onClick={() => handlerDeleteSoft(record.id)}
            loading={deleteLoading === record.id}
          />
          <Button
            type="primary"
            icon={<FormOutlined />}
            onClick={() => {
              setEditData(record);
              showDrawer();
              form.setFieldsValue(record);
            }}
          />
        </Space>
      ),
    },
  ];

  const { pagination, setPagination } = usePagination(0, 10);
  const {
    data,
    loading: postCategoryLoading,
    error,
    fetchData,
  } = useFetchData(postCategoryApi.getAll, [], setPagination);

  const [deleteLoading, setDeleteLoading] = useState(null);
  const [open, setOpen] = useState(false);
  const [checkedList, setCheckedList] = useState(defaultColumns.map((item) => item.key));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterName, setFilterName] = useState("name");
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const firstRender = useRef(true);

  const handlerDeleteSoft = async (id) => {
    try {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
      });

      if (result.isConfirmed) {
        setDeleteLoading(id);
        const res = await postCategoryApi.deleteSoft(id);

        if (res?.success) {
          message.success(t("message.deleteSuccess"));
          fetchData(pagination.current, pagination.pageSize);
        } else {
          message.error(res?.message || t("message.deleteError"));
        }
      }
    } catch (error) {
      message.error(error.message || t("message.deleteError"));
    } finally {
      setDeleteLoading(null);
    }
  };

  const handlerDeleteMultiple = async (ids) => {
    try {
      if (ids.length === 0) {
        message.error(t(""));
        return;
      }

      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
      });

      if (result.isConfirmed) {
        setDeleteLoading("multiple");
        const res = await postCategoryApi.deleteMulti(ids.join(","));

        if (res?.success) {
          message.success(t("message.deleteSuccess"));
          setSelectedRowKeys([]);
          fetchData(pagination.current, pagination.pageSize);
        } else {
          message.error(res?.message || t("message.deleteError"));
        }
      }
    } catch (error) {
      message.error(error.message || t("message.deleteError"));
    } finally {
      setDeleteLoading(null);
    }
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

  const options = defaultColumns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const columns = defaultColumns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const showDrawer = () => {
    setOpen(true);
  };

  const onClose = useCallback(() => {
    setOpen(false);
    form.resetFields();
    setEditData(null);
  }, [form]);

  const handlerSearch = useCallback(
    (value) => {
      fetchData(1, pagination.pageSize, `&${filterName}=${value}`);
    },
    [pagination.pageSize, filterName, fetchData]
  );

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      let res;
      if (editData) {
        res = await postCategoryApi.update(editData.id, values);
      } else {
        res = await postCategoryApi.create(values);
      }

      if (res?.success) {
        message.success(res.message || t("message.success"));
        fetchData(pagination.current, pagination.pageSize);
        onClose();
      } else {
        message.error(res?.message || t("message.error"));
      }
    } catch (error) {
      message.error(error.message || t("message.error"));
    } finally {
      setLoading(false);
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

  return (
    <div className="bg-white p-5 dark:bg-[#2E3248]">
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">
        {t("post-categories.title")}
      </h1>
      
      <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
        <div className="flex gap-2">
          <Dropdown menu={menuProps} >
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
              options={options.filter((item) => ["name", "description"].includes(item.value))}
              onChange={(value) => setFilterName(value)}
              className="w-[150px]"
            />
            <Search
              placeholder={t("vch.inputSearch")}
              onSearch={handlerSearch}
              allowClear
              style={{ width: 200 }}
            />
          </Space.Compact>

          <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToProductPage('trash')}>
          {t("vch.trashCan")}
                    </Button>
        </div>
        
        <div className="flex gap-2">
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
          onChange={setCheckedList}
          className="flex flex-col gap-5"
        />
      </Modal>

      <Table
        loading={postCategoryLoading}
        rowSelection={{
          selectedRowKeys,
          type: "checkbox",
          onChange: setSelectedRowKeys,
        }}
        columns={columns.filter((col) => !col.hidden)}
        dataSource={data.post_categories?.map((item) => ({ ...item, key: item.id }))}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ["5", "10", "20", "50"],
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          onChange: (page, pageSize) => setPagination({ current: page, pageSize }),
        }}
        scroll={{ x: true }}
      />

      <Drawer
        title={editData ? t("vch.edit") : t("vch.create")}
        width={600}
        onClose={onClose}
        open={open}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ description: "" }}
        >
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="name"
                label={t("postC.postCategory")}
                rules={[{ required: true, message: t("postC.requiredPostCategory") }]}
              >
                <Input placeholder={t("postC.inputPostCategory")} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="description"
                label={t("vch.description")}
                rules={[{ required: true, message: t("vch.requiredDescription") }]}
              >
                <Input.TextArea rows={4} placeholder={t("vch.inputDescription")} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              {t("vch.submit")}
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
}

export default ListPostCategory;
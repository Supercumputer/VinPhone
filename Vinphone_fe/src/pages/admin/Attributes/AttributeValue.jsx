import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Table, Input, Dropdown, Button, Form, Space, Card, Modal, Checkbox, message } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined, DownOutlined, UserOutlined, SettingOutlined, DownloadOutlined, LeftCircleOutlined } from "@ant-design/icons";
import attributeValueApi from "../../../api/attributeValueApi";
import { usePagination, useFetchData } from "../../../hooks/shared";
import Swal from "sweetalert2";
const { Search } = Input;
import { useTranslation } from 'react-i18next';

const AttributeValue = () => {

  const { t } = useTranslation('admin');
  const navigate = useNavigate();

  const goToAttributeValuePage = (path) => {
    navigate(`/admin/attribute-values/${path}`);
  };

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

  let [searchParams] = useSearchParams();
  let attributeId = searchParams.get("attribute_id");

  const { pagination, setPagination } = usePagination(0, 10);

  const { data, loading: attributeValueLoading, error, fetchData } = useFetchData(attributeValueApi.getAll, [], setPagination);

  const defaultCheckedList = columns.map((item) => item.key);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listAttributeValue || defaultCheckedList);
  const [editData, setEditData] = useState(null);
  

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

          let res = await attributeValueApi.deleteSoft(id);

          if (res && res.success) {
            message.success(t("vch.deleteSucc"));
          } else {
            message.error(t("vch.deleteFail"));
          }

          fetchData(pagination.current, pagination.pageSize, attributeId);
        }
      });

    } catch (error) {
      message.error(t("vch.deleteFail"));
    }
  }

  const handlerDeleteMultiple = async (ids) => {
    try {

      if (ids.length === 0) {
        message.error(t("vch.tbDeleteAll"));
        return;
      }

      let res = await attributeValueApi.deleteMulti(ids.join(','));

      if (res && res.success) {
        message.success(t("vch.updateSuccess"));
      } else {
        message.error(t("vch.deleteFail"));
      }

      fetchData(pagination.current, pagination.pageSize, attributeId);

    } catch (error) {
      message.error(t("vch.deleteFail"));
    }
  }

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
    fetchData(pagination.current, pagination.pageSize, attributeId, `&name=${value}`);
  }

  const firstRender = useRef(true); // Dùng để chặn lần render đầu tiên

  useEffect(() => {
    fetchData(pagination.current, pagination.pageSize, attributeId);
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false; // Chặn lần render đầu tiên
      return;
    }

    fetchData(pagination.current, pagination.pageSize, attributeId);
  }, [pagination.current, pagination.pageSize, attributeId]);

  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {

    let newValue = {
      ...values,
      attribute_id: attributeId
    }

    setLoading(true);

    try {

      let res

      if (editData) {
        res = await attributeValueApi.updateFull(editData.id, newValue);
      } else {
        res = await attributeValueApi.create(newValue);
      }

      if (res && res.success) {
        message.success(res.message);
        form.resetFields();
        setEditData(null);
        fetchData(pagination.current, pagination.pageSize, attributeId);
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

  return (
    <div className="p-6 bg-white shadow-lg rounded-lg dark:bg-[#2E3248] dark:text-white">
      <div className="flex items-center gap-2 mb-2">
        <LeftCircleOutlined onClick={() => navigate('/admin/attributes')} />
        <h2 className="text-xl font-semibold ">{t('attribute-values.title')}</h2>
      </div>
      <div className="flex gap-6">
        {/* Form Thêm Thuộc Tính */}
        <Card className="mx-auto w-1/3 bg-white dark:bg-[#2E3248] dark:text-white shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">{editData ? t("vch.edit") :  t("vch.create")}</h3>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{ store: false }}
            className="space-y-4"
          >
            {/* Tên thuộc tính */}
            <Form.Item
              label={<span className="">{t("sp.tengttt")}</span>}
              name="name"
              rules={[{ required: true, message: "Vui lòng nhập tên thuộc tính!" }]}
            >
              <Input placeholder={t("sp.nhaptengttt")} className="rounded-lg p-2 border-gray-300" />
            </Form.Item>

            {/* Đường dẫn tĩnh */}
            <Form.Item
              label={<span className="">{t("vch.duongdantinh")}</span>}
              name="slug"
              rules={[]}
            >
              <Input placeholder={t("vch.nhapddtinh")} className="rounded-lg p-2 border-gray-300" />
            </Form.Item>

            {/* Mô tả */}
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

            {/* Nút thêm thuộc tính */}
            <Form.Item>
              <Button
                type="primary" 
                className="w-full h-10 text-lg font-medium"
                htmlType="submit"
                loading={loading}
              >
                {editData ? t("vch.edit") : t("vch.create")}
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
                  style={{
                    width: 200,
                  }}
                />
              </Space.Compact>

              <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToAttributeValuePage("trash")} >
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
                checkedList.listAttributeValue = value;
                localStorage.setItem('checkedList', JSON.stringify(checkedList));
              }}
              className='flex flex-col gap-5'
            />
          </Modal>

          <Table
            loading={attributeValueLoading}
            rowSelection={{
              type: "checkbox",
              onChange: (selectedRowKeys) => {
                setSelectedRowKeys(selectedRowKeys);
              },
            }}
            columns={newColumns}
            dataSource={data.attributevalues?.map((brand) => ({
              ...brand,
              key: brand.id, // Thêm key cho từng item
            }))}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50', '100'],
              onChange: (page, pageSize) => {
                setPagination({ current: page, pageSize }); // Cập nhật pageSize khi chọn
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default AttributeValue;

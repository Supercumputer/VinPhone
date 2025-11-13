import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Typography, Tooltip, Drawer, Form } from 'antd';
import { useEffect, useRef, useState, useMemo } from 'react';
import { DownOutlined, SettingOutlined, FormOutlined, DeleteOutlined, SortAscendingOutlined, SortDescendingOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import tagApi from '../../../api/tagApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import confirmAction from '../../../utils/showAlert';
import { createStyles } from 'antd-style';
import usePusherListener from '../../../hooks/shared/usePusherListener';

const { Search } = Input;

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

function ListTag() {
  const { t } = useTranslation('admin');
  const items = [
    {
      label: t("vch.deleteItem"),
      key: '1',
      icon: <DeleteOutlined />,
    },
  ];
  
  const navigate = useNavigate();
  const { styles } = useStyle();
  const [form] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [filterName, setFilterName] = useState('name');
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');
  const firstRender = useRef(true);

  const { pagination, setPagination } = usePagination(0, 10);
  const { data, loading: tagLoading, fetchData } = useFetchData(tagApi.getAll, [], setPagination);

  const goToTagPage = (path) => {
    navigate(`/admin/tags/${path}`);
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'stt',
      key: 'stt',
      fixed: 'left',
      width: 50,
      render: (text, record, index) => index + 1,
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 50,
      render: (id) => <Typography.Text>{id}</Typography.Text>,
    },
    {
      title: t("vch.name"),
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text) => (
        <Typography.Text className="text-blue-500 font-medium line-clamp-2">
          {text}
        </Typography.Text>
      ),
      sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
    },
    {
      title: t("sp.loaithe"),
      dataIndex: 'type',
      key: 'type',
      width: 150,
      render: (type) => (
        <Typography.Text>{type === 'product' ? t("sp.spham") : t("sp.bviet")}</Typography.Text>
      ),
    },
    {
      title: t("vch.action"),
      key: 'action',
      fixed: 'right',
      width: 100,
      render: (_, record) => (
        <Space size="middle">
          <Button
            color="danger"
            variant="solid"
            icon={<DeleteOutlined />}
            onClick={() => handlerDeleteSoft(record.id)}
          />
          <Button
            color="warning"
            variant="solid"
            icon={<FormOutlined />}
            onClick={() => {
              setEditData(record);
              showDrawer();
              form.setFieldsValue({
                name: record.name,
                type: record.type,
              });
            }}
          />
        </Space>
      ),
    },
  ];

  const defaultCheckedList = columns.map((item) => item.key);
  const [checkedList, setCheckedList] = useState(
    JSON.parse(localStorage.getItem('checkedList'))?.listTag || defaultCheckedList
  );

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const tagEvents = useMemo(() => [
    "tags.created",
  ], []);

  usePusherListener(fetchData, "tags", tagEvents);

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const handlerSearch = (value) => {
    fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
  };

  const handleSortChange = (value) => {
    setSortField(value);
    if (value) {
      fetchData(pagination.current, pagination.pageSize, null, `${value}_${sortOrder}`);
    }
  };

  const handlerDeleteSoft = async (id) => {
    await confirmAction({
      title: 'Bạn có chắc chắn?',
      text: 'Thẻ sẽ được chuyển vào thùng rác!',
      confirmButtonText: 'Vâng, xóa nó!',
      onConfirm: async () => {
        try {
          const res = await tagApi.deleteSoft(id);
          if (res?.success) {
            Swal.fire({
              title: 'Đã xóa!',
              text: 'Thẻ đã được chuyển vào thùng rác.',
              icon: 'success',
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: 'Lỗi!',
              text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
              icon: 'error',
            });
          }
        } catch (error) {
          Swal.fire({
            title: 'Lỗi!',
            text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
            icon: 'error',
          });
        }
      },
    });
  };

  const handlerDeleteMultiple = async (ids) => {
    if (ids.length === 0) {
      message.error('Vui lòng chọn ít nhất một mục để xóa!');
      return;
    }
    await confirmAction({
      title: 'Bạn có chắc chắn?',
      text: 'Các thẻ sẽ được chuyển vào thùng rác!',
      confirmButtonText: 'Vâng, xóa chúng!',
      onConfirm: async () => {
        try {
          const res = await tagApi.deleteMulti(ids.join(','));
          if (res?.success) {
            Swal.fire({
              title: 'Đã xóa!',
              text: 'Các thẻ đã chọn đã được chuyển vào thùng rác.',
              icon: 'success',
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: 'Lỗi!',
              text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
              icon: 'error',
            });
          }
        } catch (error) {
          Swal.fire({
            title: 'Lỗi!',
            text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
            icon: 'error',
          });
        }
      },
    });
  };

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
    setEditData(null);
    form.resetFields();
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('type', values.type); // Gửi trực tiếp 'product' hoặc 'post'

      let res;
      if (editData) {
        formData.append('_method', 'PUT');
        res = await tagApi.updateFull(editData.id, formData);
      } else {
        res = await tagApi.create(formData);
      }

      if (res?.success) {
        message.success(res.message || 'Thao tác thành công!');
        form.resetFields();
        fetchData(pagination.current, pagination.pageSize);
        onClose();
      } else {
        message.error(res.message || 'Đã xảy ra lỗi!');
      }
    } catch (error) {
      message.error(error.response?.data?.message || 'Không thể thực hiện thao tác');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishFailed = (errorInfo) => {
    console.log('Validation Failed:', errorInfo);
  };

  const handleOpenDrawer = () => {
    form.resetFields();
    setEditData(null);
    setOpen(true);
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
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t('tags.title')}</h1>
      <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
        <div className="flex gap-3">
          <Dropdown menu={menuProps}>
            <Button>
              <Space>
                {t("vch.actions")}<DownOutlined />
              </Space>
            </Button>
  </Dropdown>
          <Select
            defaultValue={t("vch.filter")}
            options={options.filter((item) => ['name', 'type'].includes(item.value))}
            onChange={setFilterName}
            className="w-[150px]"
          />
          <Search
            placeholder={t("vch.inputSearch")}
            onSearch={handlerSearch}
            className="w-[200px]"
            allowClear
          />
          <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToTagPage('trash')}>
            {t("vch.trashCan")}
          </Button>
        </div>
        <div className="flex gap-3">
          <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
          <Button type="primary" onClick={handleOpenDrawer}>
            <IonIcon icon={duplicateOutline} className="text-lg" /> {t("vch.create")}
          </Button>
        </div>
      </div>

      <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
        <Checkbox.Group
          value={checkedList}
          options={options}
          onChange={(value) => {
            setCheckedList(value);
            let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
            checkedList.listTag = value;
            localStorage.setItem('checkedList', JSON.stringify(checkedList));
          }}
          className="grid grid-cols-2 gap-5"
        />
      </Modal>

      <Table
        className={styles.customTable}
        loading={tagLoading}
        rowSelection={{
          type: 'checkbox',
          onChange: (selectedRowKeys) => {
            setSelectedRowKeys(selectedRowKeys);
          },
        }}
        columns={newColumns}
        dataSource={data.tags?.map((tag) => ({
          ...tag,
          key: tag.id,
        }))}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ['5', '10', '20', '50'],
          showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} mục`,
          showQuickJumper: true,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      <Drawer
        title={`${editData ? t("vch.edit") : t("vch.create")}`}
        width={600}
        onClose={onClose}
        open={open}
        styles={{ body: { paddingBottom: 80 } }}
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          onFinishFailed={handleFinishFailed}
        >
          <Form.Item
            name="name"
            label={t("vch.tags")}
            rules={[{ required: true, message: 'Vui lòng nhập tên thẻ' }]}
          >
            <Input placeholder={t("vch.tags")} />
          </Form.Item>
          <Form.Item
            name="type"
            label={t("sp.loaithe")}
            rules={[{ required: true, message: 'Vui lòng chọn loại thẻ' }]}
          >
            <Select placeholder={t("sp.loaithe")}>
              <Select.Option value="product">{t("sp.spham")}</Select.Option>
              <Select.Option value="post">{t("sp.bviet")}</Select.Option>
            </Select>
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            {t("vch.submit")}
          </Button>
        </Form>
      </Drawer>
    </div>
  );
}

export default ListTag;
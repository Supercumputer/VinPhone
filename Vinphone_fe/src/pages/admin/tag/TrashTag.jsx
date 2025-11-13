import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Typography, Tooltip } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownOutlined, SettingOutlined, DeleteOutlined, RollbackOutlined, SortAscendingOutlined, SortDescendingOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import tagApi from '../../../api/tagApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import confirmAction from '../../../utils/showAlert';
import { createStyles } from 'antd-style';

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



function TrashTag() {
  const { t } = useTranslation('admin');
  const items = [
    {
      label:  t("vch.restoreItem"),
      key: '1',
      icon: <RollbackOutlined />,
    },
    {
      label:  t("vch.deleteItem"),
      key: '2',
      icon: <DeleteOutlined />,
    },
  ];
  const navigate = useNavigate();
  const { styles } = useStyle();
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterName, setFilterName] = useState('name');
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');
  const firstRender = useRef(true);

  const { pagination, setPagination } = usePagination(0, 10);
  const { data, loading: tagLoading, fetchData } = useFetchData(tagApi.getAllTrash, [], setPagination);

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
        <Typography.Text>{type === 'product' ? 'Sản phẩm' : 'Bài viết'}</Typography.Text>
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
            onClick={() => handlerDestroyTag(record.id)}
          />
          <Button
            color="warning"
            variant="solid"
            icon={<RollbackOutlined />}
            onClick={() => handlerRestoreTag(record.id)}
          />
        </Space>
      ),
    },
  ];

  const defaultCheckedList = columns.map((item) => item.key);
  const [checkedList, setCheckedList] = useState(
    JSON.parse(localStorage.getItem('checkedList'))?.listTagTrash || defaultCheckedList
  );

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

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



  const handlerDestroyTag = async (id) => {
    await confirmAction({
      title: 'Bạn có chắc chắn?',
      text: 'Hành động này không thể hoàn tác!',
      confirmButtonText: 'Vâng, xóa vĩnh viễn!',
      onConfirm: async () => {
        try {
          const res = await tagApi.delete(id);
          if (res?.success) {
            Swal.fire({
              title: 'Đã xóa!',
              text: 'Thẻ đã được xóa vĩnh viễn.',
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

  const handlerRestoreTag = async (id) => {
    try {
      const res = await tagApi.restore(id);
      if (res?.success) {
        message.success('Khôi phục thành công!');
        fetchData(pagination.current, pagination.pageSize);
      } else {
        message.error('Không thể khôi phục!');
      }
    } catch (error) {
      message.error('Không thể khôi phục!');
    }
  };

  const handlerDeleteMultiple = async (ids) => {
    if (ids.length === 0) {
      message.error('Vui lòng chọn ít nhất một mục để xóa!');
      return;
    }
    await confirmAction({
      title: 'Bạn có chắc chắn?',
      text: 'Hành động này không thể hoàn tác!',
      confirmButtonText: 'Vâng, xóa vĩnh viễn!',
      onConfirm: async () => {
        try {
          const res = await tagApi.destroyMulti(ids.join(','));
          if (res?.success) {
            Swal.fire({
              title: 'Đã xóa!',
              text: 'Các thẻ đã chọn đã được xóa vĩnh viễn.',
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

  const handlerRestoreMultiple = async (ids) => {
    if (ids.length === 0) {
      message.error('Vui lòng chọn ít nhất một mục để khôi phục!');
      return;
    }
    await confirmAction({
      title: 'Bạn có chắc chắn?',
      text: 'Bạn muốn khôi phục các thẻ đã chọn?',
      confirmButtonText: 'Vâng, khôi phục!',
      onConfirm: async () => {
        try {
          const res = await tagApi.restoreMulti(ids.join(','));
          if (res?.success) {
            Swal.fire({
              title: 'Đã khôi phục!',
              text: 'Các thẻ đã chọn đã được khôi phục.',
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
        await handlerRestoreMultiple(selectedRowKeys);
        break;
      case '2':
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
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t('tags.title')} - {t("vch.trashCan")}</h1>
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
          <Button type="primary" icon={<RollbackOutlined />} onClick={() => goToTagPage('')}>
          {t("vch.trashCan")}
          </Button>
        </div>
        <div className="flex gap-3">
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
            checkedList.listTagTrash = value;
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
    </div>
  );
}

export default TrashTag;
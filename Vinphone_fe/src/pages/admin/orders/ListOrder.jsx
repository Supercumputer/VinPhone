
import { Table, Tag, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, DatePicker } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownloadOutlined, DownOutlined, SettingOutlined, FormOutlined, DeleteOutlined, EyeOutlined, RollbackOutlined, SearchOutlined } from '@ant-design/icons';
const { Search } = Input;
import { usePagination, useFetchData } from '../../../hooks/shared';
import orderApi from '../../../api/orderApi';
import statusApi from '../../../api/statusApi';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import Swal from 'sweetalert2';
import { createStyles } from 'antd-style';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Typography from 'antd/es/typography/Typography';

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

// const items = [
//   {
//     label: 'Rollback đơn hàng',
//     key: '1',
//     icon: <RollbackOutlined />,
//   },
// ];

function ListOrder() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const [statuses, setStatuses] = useState([]);
  const [selectedStatusId, setSelectedStatusId] = useState(null);
  const [createdFrom, setCreatedFrom] = useState(null);
  const [createdTo, setCreatedTo] = useState(null);
  const [limit, setLimit] = useState(10);
  const [messageApi, contextHolder] = message.useMessage();
  const { styles } = useStyle();
  const fetchStatuses = async () => {
    try {
      const res = await statusApi.getAll();
      if (res?.success) setStatuses(res.data.statuses);
      else messageApi.error('Không thể lấy danh sách trạng thái!');
    } catch {
      messageApi.error('Lỗi khi lấy danh sách trạng thái!');
    }
  };

  const goToOrderDetailPage = (id) => {
    console.log("Navigating to:", `/admin/orders/${id}`);
    navigate(`/admin/orders/${id}`);
  };

  const handleStatusChange = async (trackingNumber, newStatusId) => {
    if (!newStatusId) {
      messageApi.error('Vui lòng chọn trạng thái hợp lệ!');
      return;
    }

    try {
      const res = await orderApi.updateOrderStatus(trackingNumber, {
        status_id: newStatusId,
      });

      if (res?.success) {
        message.success('Cập nhật trạng thái thành công!');
        fetchData(pagination.current, pagination.pageSize, buildQueryParams());
      } else {
        message.error('Không thể cập nhật trạng thái!');
      }
    } catch (error) {
      console.error('Lỗi khi cập nhật trạng thái:', error);
      message.error('Lỗi khi cập nhật trạng thái!');
    }
  };

  useEffect(() => {
    fetchStatuses();
  }, []);

  const getStatusColor = (statusId) => {
    switch (statusId) {
      case 1: return 'orange'; // Chờ xác nhận
      case 2: return 'blue'; // Đã xác nhận
      case 3: return 'gold'; // Đang giao hàng
      case 4: return 'cyan'; // Đã giao hàng
      case 5: return 'green'; // Hoàn thành
      case 6: return 'red'; // Đã hủy
      default: return 'gray';
    }
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'stt',
      key: 'stt',
      fixed: 'left',
      render: (text, record, index) => index + 1,
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: t("order.db"),
      dataIndex: 'tracking_number',
      key: 'tracking_number',
    },
    {
      title: t("order.ttkh"),
      key: 'customer_info',
      render: (_, record) => (
        <div>
          <div><a>{record.user_name}</a></div>
          <div><a>{record.user_phone}</a></div>
          <div><a>{record.user_email}</a></div>
        </div>
      ),
    },
    {
          title: t("vch.code"),
          dataIndex: "voucher_code",
          key: "voucher_code",
          width: 150,
          render: (text) => (
            <Typography.Text className="text-blue-500 font-medium">
              {text ||  "Không có"}
            </Typography.Text>
          ),
          // sorter: (a, b) =>
          //   (a.voucher_code || "").toLowerCase().localeCompare((b.voucher_code || "").toLowerCase()),
    },
    {
      title: t("order.tt"),
      dataIndex: 'total_price',
      key: 'total_price',
      render: (total_price) => Number(total_price).toLocaleString('vi-VN'),
    },
    {
      title: t("order.thanht"),
      dataIndex: 'final_price',
      key: 'final_price',
      render: (final_price) => Number(final_price).toLocaleString('vi-VN'),
    },
    {
      title: t("vch.active"),
      key: 'status',
      dataIndex: 'status',
      width: 200,
      render: (status, record) => {
        let currentStatusId = null;

        if (Array.isArray(status) && status.length > 0) {
          const latestStatus = status.reduce((latest, current) =>
            new Date(current.updated_at) > new Date(latest.updated_at) ? current : latest
          );
          currentStatusId = latestStatus.id;
        }

        const isDisabled = currentStatusId === 5 || currentStatusId === 6;

        const handleSelectChange = (value) => {
          // Kiểm tra nhảy cóc trạng thái
          if (value > currentStatusId + 1 && value !== 5 && !(currentStatusId === 4 && value === 6)) {
            let warningMessage = '';
            switch (currentStatusId) {
              case 1:
                warningMessage = 'Đơn hàng chưa được xác nhận!';
                break;
              case 2:
                warningMessage = 'Đơn hàng chưa được giao cho đơn vị vận chuyển!';
                break;
              case 3:
                warningMessage = 'Đơn hàng chưa được giao đến khách!';
                break;
              default:
                warningMessage = 'Không thể nhảy cóc trạng thái!';
            }
            Modal.warning({
              title: 'Không thể thay đổi trạng thái',
              content: warningMessage,
            });
            return;
          }

          // Kiểm tra trạng thái không được phép quay lại
          if (value < currentStatusId && value !== 5) {
            Modal.warning({
              title: 'Không thể quay lại trạng thái cũ',
              content: 'Bạn không thể cập nhật trạng thái lùi về trạng thái trước!',
            });
            return;
          }

          // Kiểm tra hoàn thành đơn hàng (trạng thái 6)
          if (value === 6 && (currentStatusId === 2 || currentStatusId === 3 || currentStatusId < 4)) {
            Modal.warning({
              title: 'Không thể hoàn thành đơn hàng',
              content: 'Đơn hàng phải được giao đến khách trước khi hoàn thành!',
            });
            return;
          }

          // Kiểm tra hủy đơn hàng (trạng thái 5)
          if (value === 5 && (currentStatusId === 3 || currentStatusId === 4)) {
            Modal.warning({
              title: 'Không thể hủy đơn hàng',
              content: 'Không thể hủy đơn hàng khi đơn hàng đang được giao tới bạn!',
            });
            return;
          }

          // if (value === 5 && record.payment_status === 'paid') {
          //   Modal.warning({
          //     title: 'Không thể hủy đơn hàng',
          //     content: 'Không thể hủy đơn hàng vì đơn hàng đã thanh toán vui lòng liên hệ khách hàng để tạo yêu cầu',
          //   });
          //   return;
          // }

          const currentStatus = status.find((s) => s.id === currentStatusId);
          const newStatus = statuses.find((s) => s.id === value);

          Modal.confirm({
            title: 'Xác nhận thay đổi trạng thái đơn hàng',
            content: (
              <div>
                <p>Bạn đang thay đổi trạng thái đơn hàng từ:</p>
                <div style={{ margin: '10px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Tag color={getStatusColor(currentStatusId)}>
                    {currentStatus?.name || 'Chưa xác định'}
                  </Tag>
                  <span>→</span>
                  <Tag color={getStatusColor(value)}>{newStatus?.name || 'Chưa xác định'}</Tag>
                </div>
                <p>Bạn có chắc chắn muốn thực hiện thay đổi này?</p>
              </div>
            ),
            okText: 'Xác nhận',
            cancelText: 'Hủy',
            okButtonProps: {
              style: { backgroundColor: '#1890ff', borderColor: '#1890ff' },
            },
            onOk: () => handleStatusChange(record.tracking_number, value),
          });
        };

        return (
          <Select
            style={{ width: 180 }}
            value={currentStatusId}
            onChange={handleSelectChange}
            disabled={isDisabled || (record.payment_method == 'vnp' && record.payment_status == 'unpaid')}
          >
            {statuses.map((item) => {
              const isOptionDisabled = item.id < currentStatusId && item.id !== 5; // Chỉ ngăn chọn trạng thái trước, trừ trạng thái 5

              return (
                <Select.Option
                  key={item.id}
                  value={item.id}
                  disabled={isOptionDisabled}
                >
                  {item.name}
                </Select.Option>
              );
            })}
          </Select>
        );
      },
    },
    {
      title: t("order.phuongttt"),
      dataIndex: 'payment_method',
      key: 'payment_method',
      render: (method) => <Tag color="blue">{method.toUpperCase()}</Tag>,
    },
    {
      title: t("order.trangttt"),
      dataIndex: 'payment_status',
      key: 'payment_status',
      render: (payment_status) => (
        <Tag color={payment_status === 'paid' ? 'green' : 'red'}>
          {payment_status === 'paid' ? t("order.datt") : t("order.chuatt")}
        </Tag>
      ),
    },
    {
      title: t("vch.createdAt"),
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => new Date(date).toLocaleString('vi-VN'),
    },
    {
      title: t("vch.active"),
      key: 'action',
      fixed: 'right',
      width: 100,
      render: (_, record) => (
        <Space size="middle">
          <Button
            color="cyan"
            variant="solid"
            icon={<EyeOutlined />}
            onClick={() => goToOrderDetailPage(record.id)} >
          </Button>
        </Space>
      ),
    },
  ];

  const handleMenuClick = async (e) => {
    if (e.key === '1') {
      await handlerolbackOrder();
    }
  };

  // const menuProps = {
  //   items,
  //   onClick: handleMenuClick,
  // };

  const handlerolbackOrder = async () => {
    try {

      if (selectedRowKeys.length === 0) {
        message.error('Vui lòng chọn ít nhất một đơn hàng để hoàn tác!');
        return;
      }

      let res = await orderApi.rolbackOrder(selectedRowKeys);

      if (res && res.success) {
        message.success(res.message);
        fetchData(pagination.current, pagination.pageSize, buildQueryParams());
      }

    } catch (error) {
      message.error(res.message);
    }
  }

  const defaultCheckedList = columns.map((item) => item.key);

  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const { pagination, setPagination } = usePagination(0, 10);

  const { data, loading: userLoading, fetchData } = useFetchData(orderApi.getAll, [], setPagination);
  const [filterName, setFilterName] = useState('name');
  // const [checkedList, setCheckedList] = useState(defaultCheckedList);
  const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listOrder || defaultCheckedList);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const firstRender = useRef(true);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handlerSearch = (value) => {
    fetchData(
      pagination.current,
      pagination.pageSize,
      buildQueryParams(value)
    );
  };

  const handleStatusFilter = (statusId) => {
    setSelectedStatusId(statusId);
    setPagination({ current: 1, pageSize: pagination.pageSize });
  };

  const handlerFilter = () => {
    if (createdFrom && createdTo && new Date(createdFrom) > new Date(createdTo)) {
      message.error('Ngày bắt đầu không thể lớn hơn ngày kết thúc!');
      return;
    }
    setPagination({ current: 1, pageSize: pagination.pageSize });
    fetchData(1, pagination.pageSize, buildQueryParams());
  };

  const buildQueryParams = (searchValue = '') => {
    let query = '';
    if (createdFrom) query += `&created_from=${createdFrom}`;
    if (createdTo) query += `&created_to=${createdTo}`;
    if (limit) query += `&limit=${limit}`;
    if (searchValue) query += `&${filterName}=${searchValue}`;
    return query;
  };

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  // Hàm lọc đơn hàng theo trạng thái mới nhất
  const filterByLatestStatus = (orders, statusId) => {
    if (!statusId) return orders;
    return orders.filter((order) => {
      if (!order.status || !Array.isArray(order.status) || order.status.length === 0) return false;
      const latestStatus = order.status.reduce((latest, current) =>
        new Date(current.updated_at) > new Date(latest.updated_at) ? current : latest
      );
      return latestStatus.id === statusId;
    });
  };

  useEffect(() => {
    fetchData(pagination.current, pagination.pageSize, buildQueryParams());
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    fetchData(pagination.current, pagination.pageSize, buildQueryParams());
  }, [pagination.current, pagination.pageSize, createdFrom, createdTo, limit]);

  return (
    <div className="bg-white p-5 dark:bg-[#2E3248]">
      {contextHolder}
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t("order.listOrder")}</h1>

      <div className='flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white'>
        <div className="flex gap-2">
          {/* <Dropdown menu={menuProps} >
            <Button>
              <Space>
                Thao tác
                <DownOutlined />
              </Space>
            </Button>
          </Dropdown> */}
          <Space.Compact>
            <Select
              defaultValue={t("vch.filter")}
              options={options.filter((item) => !['stt', 'action'].includes(item.value))}
              onChange={(value) => setFilterName(value)}
              style={{ width: 150 }}
            />
            <Search
              placeholder={t("vch.inputSearch")}
              onSearch={handlerSearch}
              style={{ width: 200 }}
            />
          </Space.Compact>
        </div>

        <div className='flex gap-2'>
          <Select
            placeholder={t("tk.theott")}
            style={{ width: 200 }}
            value={selectedStatusId}
            onChange={(value) => {
              setSelectedStatusId(value);
              setPagination({ current: 1, pageSize: pagination.pageSize });
            }}
            allowClear
          >
            <Select.Option value={null}>{t("tk.all")}</Select.Option>
            {statuses.map((status) => (
              <Select.Option key={status.id} value={status.id}>
                {status.name}
              </Select.Option>
            ))}
          </Select>
          <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
        </div>
      </div>

      <div className="mb-5">
        <div className="flex gap-2 flex-wrap">
          <Tag
            color={selectedStatusId === null ? 'blue' : 'default'}
            style={{ cursor: 'pointer', padding: '4px 8px' }}
            onClick={() => handleStatusFilter(null)}
          >
            {t("tk.all")}
          </Tag>
          {statuses.map((status) => (
            <Tag
              key={status.id}
              color={selectedStatusId === status.id ? getStatusColor(status.id) : 'default'}
              style={{ cursor: 'pointer', padding: '4px 8px' }}
              onClick={() => handleStatusFilter(status.id)}
            >
              {status.name}
            </Tag>
          ))}
        </div>
      </div>

      <div className="flex gap-4 mb-4 items-center">
        <div className="flex gap-4">
          <DatePicker
            onChange={(date, dateString) => setCreatedFrom(dateString)}
            className="border rounded-md p-1"
            placeholder={t("sp.tungay")}
          />
          <DatePicker
            onChange={(date, dateString) => setCreatedTo(dateString)}
            className="border rounded-md p-1"
            placeholder={t("sp.denngay")}
          />
        </div>
        {/* <Input
          placeholder="Limit"
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="w-20"
          type="number"
          min={1}
        /> */}
        <Button type="primary" onClick={handlerFilter}>
          <SearchOutlined /> 
        </Button>
      </div>

      <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
        <Checkbox.Group
          value={checkedList}
          options={options}
          onChange={(value) => {
            setCheckedList(value);
            let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
            checkedList.listOrder = value;
            localStorage.setItem('checkedList', JSON.stringify(checkedList));
          }}
          className='grid grid-cols-2 gap-5'
        />
      </Modal>
      <Table
        className={styles.customTable}
        loading={userLoading}
        rowSelection={{
          type: 'checkbox',
          onChange: (selectedRowKeys) => setSelectedRowKeys(selectedRowKeys),
        }}
        columns={newColumns}
        dataSource={filterByLatestStatus(data.orders || [], selectedStatusId)?.map((order) => ({
          ...order,
          key: order.id,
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
          onChange: (page, pageSize) => setPagination({ current: page, pageSize }),
        }}
      />
    </div>
  );
}

export default ListOrder;

import { useState, useEffect,useMemo } from "react";
import { Table, Tag, Button, message, Spin, Modal, Space, Image } from "antd";
import { EyeOutlined, CloseOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import returnApi from "../../api/returnApi";
import dayjs from "dayjs";
import usePusherListener from '../../hooks/shared/usePusherListener';
import Img from "./Img";

const ReturnList = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [cancelLoading, setCancelLoading] = useState({});
  const navigate = useNavigate();

  const fetchReturns = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const response = await returnApi.getUserReturns(page, pageSize);
      console.log(response);
      // Xử lý dữ liệu an toàn
      const data = response?.data || [];
      const meta = response?.meta || {};

      // Kiểm tra nếu data là array
      const processedData = Array.isArray(data) ? data : 
                          Array.isArray(data?.data) ? data.data : [];

      setReturns(processedData);
      
      setPagination({
        current: meta.current_page || page,
        pageSize: meta.per_page || pageSize,
        total: meta.total || processedData.length,
      });
      
    } catch (error) {
      message.error("Lỗi khi tải danh sách hoàn trả");
      console.error("Error fetching returns:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const returnEvent = useMemo(() => [
                    "return_requests.status",
                ], []);
                usePusherListener(fetchReturns, "return_requests", returnEvent);


  const handleTableChange = (pagination) => {
    fetchReturns(pagination.current, pagination.pageSize);
  };

  const handleCancelReturn = (id) => {
    Modal.confirm({
      title: "Xác nhận hủy yêu cầu",
      content: "Bạn có chắc chắn muốn hủy yêu cầu hoàn trả này không?",
      okText: "Xác nhận",
      cancelText: "Hủy bỏ",
      onOk: async () => {
        try {
          setCancelLoading(prev => ({ ...prev, [id]: true }));
          await returnApi.cancelReturn(id);
          message.success("Đã hủy yêu cầu hoàn trả thành công");
          fetchReturns(pagination.current, pagination.pageSize);
        } catch (error) {
          message.error("Lỗi khi hủy yêu cầu hoàn trả");
          console.error("Error cancelling return:", error);
        } finally {
          setCancelLoading(prev => ({ ...prev, [id]: false }));
        }
      },
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "orange";
      case "approved":
        return "blue";
      case "rejected":
        return "red";
      case "refunded":
        return "green";
      default:
        return "gray";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "pending":
        return "Chờ xử lý";
      case "approved":
        return "Đã duyệt";
      case "rejected":
        return "Đã từ chối";
      case "refunded":
        return "Đã hoàn thành";
      default:
        return status;
    }
  };

  const getReasonText = (reason) => {
    const reasons = {
      product_defect: "Sản phẩm bị lỗi",
      wrong_item: "Sai mặt hàng",
      not_as_described: "Sản phẩm không giống mô tả",
      change_of_mind: "Không thích sản phẩm này nữa"
    };
    return reasons[reason] || reason;
  };

  const getProductInfo = (metaData) => {
    try {
      const parsed = JSON.parse(metaData);
      return {
        name: parsed?.product?.name || 'Không xác định',
        image: parsed?.product?.img_path || null,
        quantity: parsed?.quantity || 1,
        price: parsed?.product_variant?.price || '0'
      };
    } catch (error) {
      console.error("Error parsing meta_data:", error);
      return {
        name: 'Không xác định',
        image: null,
        quantity: 1,
        price: '0'
      };
    }
  };

  // const formatCurrency = (value) => {
  //   return new Intl.NumberFormat('vi-VN', {
  //     style: 'currency',
  //     currency: 'VND'
  //   }).format(value || 0);
  // };
  const columns = [
    {
      title: "Mã hoàn trả",
      dataIndex: "return_code",
      key: "return_code",
      width: 150,
      render: (text) => text || 'N/A', // Xử lý trường hợp undefined
    },
    {
      title: "Ngày yêu cầu",
      dataIndex: "created_at",
      key: "created_at",
      render: (date) => date ? dayjs(date).format("DD/MM/YYYY HH:mm") : 'N/A',
      width: 150,
    },
    {
      title: "Sản phẩm/Lý do",
      key: "product_reason",
      render: (_, record) => {
        const productInfo = getProductInfo(record.order_detail?.meta_data);
        const reason = record.reason ? getReasonText(record.reason) : 'N/A';
        
        return (
          <div className="flex items-start gap-3">
            {productInfo.image && (
              <Img src={productInfo.image} 
              alt={productInfo.name}
              className="!w-12 !h-12 p-1 object-cover rounded border" />
            )}
            
            <div>
              <div className="font-medium line-clamp-2">{productInfo.name}</div>
              {/* <div className="text-gray-600 text-sm">
                SL: {productInfo.quantity} | {formatCurrency(productInfo.price)}
              </div> */}
              <div className="text-red-500 text-sm mt-1 font-medium">{reason}</div>
            </div>
          </div>
        );
      },
      width: 300,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status) => status ? (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ) : 'N/A',
      width: 120,
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => (
        <Space size="small">
          <Button
            icon={<EyeOutlined />}
            onClick={() => navigate(`/returns/${record.id}`)}
          >
            Xem
          </Button>
          
          {record?.status === "pending" && (
            <Button
              danger
              icon={<CloseOutlined />}
              loading={cancelLoading[record.id]}
              onClick={() => handleCancelReturn(record.id)}
            >
              Hủy
            </Button>
          )}
        </Space>
      ),
      width: 180,
    },
  ];

  return (
    <div className="p-6">
      <h2 className="text-xl font-medium mb-4">Danh sách yêu cầu hoàn trả</h2>
      
      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={returns}
          rowKey="id"
          pagination={{
            ...pagination,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total) => `Tổng ${total} yêu cầu`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 800 }}
          bordered
          locale={{
            emptyText: 'Không có dữ liệu'
          }}
        />
      </Spin>
    </div>
  );
};

export default ReturnList;
import { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Input,
  Button,
  Rate,
  Tag,
  Spin,
  Pagination,
  message,
  App as AntdApp,
  Space,
  Typography,
  Tooltip,
  Checkbox,
  Modal,
  Empty,
} from 'antd';
import { DeleteOutlined, SendOutlined, SettingOutlined, ReloadOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import productApi from '../../../api/productApi';
import reviewApi from '../../../api/reviewApi';
import { ImageWithFallback } from '../../../components/admin';
import Swal from 'sweetalert2';
import { createStyles } from 'antd-style';
import { useTranslation } from 'react-i18next';

const { TextArea } = Input;
const { Text } = Typography;

const useStyle = createStyles(({ css, token }) => {
  const { antCls } = token;

  return {
    customTable: css`
      ${antCls}-table {
        ${antCls}-table-container {
          ${antCls}-table-body,
          ${antCls}-table-content {
            scrollbar-width: thin;
            scrollbar-color: #d1d5db transparent;
            scrollbar-gutter: stable;
          }
        }
        ${antCls}-table-thead > tr > th {
          background: #f8fafc;
          font-weight: 600;
          color: #1f2937;
          border-bottom: 2px solid #e5e7eb;
          padding: 12px;
          text-align: left;
          white-space: nowrap;
          .dark & {
            background: #1f2937;
            color: #e5e7eb;
            border-bottom: 2px solid #374151;
          }
        }
        ${antCls}-table-tbody > tr {
          transition: background-color 0.2s ease;
          &:hover {
            background: #f1f5f9;
            .dark & {
              background: #2d3748;
            }
          }
        }
        ${antCls}-table-cell {
          max-width: 300px;
          overflow: hidden;
          text-overflow: ellipsis;
          word-break: break-word;
        }
      }
    `,
    actionBar: css`
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
      .dark & {
        background: #1f2937;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      }
    `,
    actionGroup: css`
      display: flex;
      gap: 12px;
      align-items: center;
    `,
    replyContainer: css`
      max-height: 140px;
      overflow-y: auto;
      padding: 8px;
      background: #f9fafb;
      border-radius: 8px;
      margin-bottom: 8px;
      max-width: 400px;
      .dark & {
        background: #2d3748;
      }
    `,
    replyItem: css`
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #ffffff;
      border-radius: 8px;
      padding: 8px 12px;
      margin-bottom: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      animation: fadeIn 0.3s ease-in;
      max-width: 100%;
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(4px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .dark & {
        background: #374151;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      }
      .ant-typography {
        max-width: 280px;
        overflow: hidden;
        text-overflow: ellipsis;
        word-break: break-word;
      }
    `,
    inputContainer: css`
      display: flex;
      align-items: center;
      gap: 8px;
      background: #ffffff;
      border-radius: 8px;
      padding: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      max-width: 400px;
      .dark & {
        background: #374151;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      }
    `,
    inputField: css`
      flex: 1;
      .ant-input {
        border-radius: 6px;
        border: 1px solid #d1d5db;
        &:focus, &:hover {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
        }
      }
    `,
  };
});

const ProductReviewsDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation("admin");
  
  const navigate = useNavigate();
  const { styles } = useStyle();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [messageApi, contextHolder] = message.useMessage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checkedList, setCheckedList] = useState([]);

  const storedUser = JSON.parse(localStorage.getItem('user')) || {
    name: 'Người dùng',
    avatar: '/default-avatar.png',
  };

  const columns = [
    {
      title: 'STT',
      dataIndex: 'stt',
      key: 'stt',
      fixed: 'left',
      width: 50,
      render: (text, record, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: t("us.avatar"),
      dataIndex: 'user',
      key: 'avatar',
      width: 60,
      render: (user) => (
        <ImageWithFallback
          src={user?.avatar || '/default-avatar.png'}
          alt="Avatar"
          width={50}
          style={{ borderRadius: 8, display: 'block', margin: '0 auto' }}
        />
      ),
    },
    {
      title: t("sp.nguoidg"),
      dataIndex: 'user',
      key: 'user',
      width: 160,
      render: (user) => (
        <Text className="text-blue-600 font-medium text-sm">{user?.name || 'Người dùng ẩn danh'}</Text>
      ),
    },
    {
      title: t("sp.sosao"),
      dataIndex: 'rating',
      key: 'rating',
      width: 140,
      render: (rating) => <Rate disabled value={rating} style={{ fontSize: 16, color: '#f59e0b' }} />,
    },
    {
      title: t("sp.noidung"),
      dataIndex: 'comment',
      key: 'comment',
      width: 300,
      render: (comment) => (
        <Tooltip title={comment}>
          <Text className="line-clamp-2 text-sm text-gray-700 dark:text-gray-300">{comment || '-'}</Text>
        </Tooltip>
      ),
    },
    {
      title: t("sp.phanhoi"),
      key: 'replies',
      width: 400,
      render: (_, record) => (
        <div className='w-full'>   
               {record.replies?.length > 0 && (
            <div >
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                {record.replies.map((reply) => (
                  <div key={reply.id} className={styles.replyItem}>
                    <Space size={8} align="center">
                      <ImageWithFallback
                        src={reply.user?.avatar || '/default-avatar.png'}
                        alt="Avatar"
                        width={32}  
                        style={{ borderRadius: '50%', display: 'block', margin: '0 auto' }}
                      />
                      <Text className="text-blue-600 font-medium text-xs">
                        {reply.user?.name || 'Người dùng'}
                      </Text>
                      <Tooltip title={reply.comment}>
                        <Text className="line-clamp-2 flex-1 px-2 text-sm text-gray-700 dark:text-gray-300">
                          {reply.comment}
                        </Text>
                      </Tooltip>
                    </Space>
                    <Space size={8} align="center">
                      <Text className="text-gray-500 text-xs">
                        {reply.created_at
                          ? new Date(reply.created_at).toLocaleString('vi-VN', {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })
                          : '-'}
                      </Text>
                      <Tooltip title={t("sp.xoaph")}>
                        <Button
                          type="text"
                          icon={<DeleteOutlined />}
                          onClick={() => handlerDestroyComment(reply.id, true)}
                          danger
                          size="small"
                          className="hover:text-red-600"
                        />
                      </Tooltip>
                    </Space>
                  </div>
                ))}
              </Space>
            </div>
          )}
          <div className="flex gap-2 mt-2">
            <TextArea
              placeholder={t("sp.nhapph")}
              value={responses[record.id] || ''}
              onChange={(e) => setResponses({ ...responses, [record.id]: e.target.value })}
              rows={1}
              className={`${styles.inputField} resize-none text-sm`}
              style={{ width: '100%' }}
            />
            <Space size={8}>
              <Tooltip title={t("sp.guiph")}>
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={() => submitResponse(record.id)}
                  loading={record.replies?.some((r) => r.isTemporary)}
                  size="small"
                  style={{ backgroundColor: '#3b82f6', borderColor: '#3b82f6' }}
                  className="hover:bg-blue-700"
                >
                  {t("vch.submit")}
                </Button>
              </Tooltip>
              <Tooltip title={t("sp.xoadg")}>
                <Button
                  type="default"
                  icon={<DeleteOutlined />}
                  onClick={() => handlerDestroyComment(record.id, false)}
                  danger
                  size="small"
                  style={{ borderColor: '#ef4444' }}
                  className="hover:bg-red-50"
                >
                  {t("sp.delete")}
                </Button>
              </Tooltip>
            </Space>
          </div>
        </div>
      ),
    },
  ];

  const defaultCheckedList = columns.map((item) => item.key);
  useEffect(() => {
    setCheckedList(JSON.parse(localStorage.getItem('checkedList'))?.listProductReviewsDetail || defaultCheckedList);
  }, []);

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const response = await productApi.getProductReviewDetail(id);
      if (response?.success && Array.isArray(response.data?.original?.reviews)) {
        setReviews(response.data.original.reviews);
      } else {
        messageApi.error('Không thể tải đánh giá sản phẩm!');
      }
    } catch (error) {
      console.error('Lỗi khi gọi API đánh giá sản phẩm:', error);
      messageApi.error('Lỗi khi tải đánh giá sản phẩm!');
    } finally {
      setLoading(false);
    }
  }, [id, messageApi]);

  const submitResponse = useCallback(
    async (reviewId) => {
      const commentText = responses[reviewId]?.trim();
      if (!commentText) {
        messageApi.warning('Vui lòng nhập nội dung phản hồi.', 2);
        return;
      }

      const tempReply = {
        id: `temp-${Date.now()}`,
        user: storedUser,
        comment: commentText,
        created_at: new Date().toISOString(),
        isTemporary: true,
      };

      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId
            ? { ...review, replies: [...(review.replies || []), tempReply] }
            : review
        )
      );
      setResponses((prev) => ({ ...prev, [reviewId]: '' }));

      try {
        const response = await productApi.replyToReview(reviewId, { comment: commentText });
        if (response?.success && response?.data) {
          setReviews((prev) =>
            prev.map((review) =>
              review.id === reviewId
                ? {
                    ...review,
                    replies: [
                      ...review.replies.filter((r) => !r.isTemporary),
                      response.data,
                    ],
                  }
                : review
            )
          );
          messageApi.success('Phản hồi đã gửi!', 2);
        } else {
          throw new Error(response?.message || 'Phản hồi không hợp lệ');
        }
      } catch (error) {
        console.error('Lỗi khi gửi phản hồi:', error);
        setReviews((prev) =>
          prev.map((review) =>
            review.id === reviewId
              ? { ...review, replies: review.replies.filter((r) => !r.isTemporary) }
              : review
          )
        );
        messageApi.error('Không thể gửi phản hồi!', 2);
      }
    },
    [responses, storedUser, messageApi]
  );

  const handlerDestroyComment = useCallback(
    async (commentId, isReply = false) => {
      try {
        const result = await Swal.fire({
          title: 'Xác nhận xóa?',
          text: isReply
            ? 'Bạn có chắc muốn xóa phản hồi này?'
            : 'Bạn có chắc muốn xóa đánh giá này?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          cancelButtonColor: '#6b7280',
          confirmButtonText: 'Xóa',
          cancelButtonText: 'Hủy',
          customClass: {
            title: 'text-lg font-semibold',
            htmlContainer: 'text-sm',
            confirmButton: 'px-4 py-2',
            cancelButton: 'px-4 py-2',
          },
        });

        if (result.isConfirmed) {
          const res = await reviewApi.delete(commentId);
          if (res?.success) {
            messageApi.success('Xóa thành công!', 2);
            fetchReviews();
          } else {
            messageApi.error('Không thể xóa!', 2);
          }
        }
      } catch (error) {
        console.error('Lỗi khi xóa:', error);
        messageApi.error('Không thể xóa!', 2);
      }
    },
    [messageApi, fetchReviews]
  );

  const resetFilters = () => {
    setResponses({});
    setCurrentPage(1);
    fetchReviews();
  };

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const paginatedReviews = reviews.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <AntdApp>
      {contextHolder}
      <div className="w-full mx-auto p-6 bg-white dark:bg-[#2E3248] shadow-md rounded-lg">
        <h1 className="text-2xl font-semibold mb-4 dark:text-white">{t("sp.chitietdgsp")}</h1>
        <div className={styles.actionBar}>
          <div className={styles.actionGroup}>
            <Tooltip title={t("sp.quaylaidsdg")}>
              <Button
                type="primary"
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/admin/products/reviews')}
                style={{ borderRadius: '8px', backgroundColor: '#3b82f6', borderColor: '#3b82f6' }}
                className="hover:bg-blue-600"
              >
                {t("vch.comeBack")}
              </Button>
            </Tooltip>
          </div>
          <div className={styles.actionGroup}>
            <Tooltip title={t("sp.lammoidl")}>
              <Button
                type="default"
                icon={<ReloadOutlined />}
                onClick={resetFilters}
                style={{ borderRadius: '8px' }}
                className="hover:bg-gray-100"
              >
                {t("sp.lammoi")}
              </Button>
            </Tooltip>
            <Tooltip title={t("vch.viewColumns")}>
              <Button
                type="primary"
                icon={<SettingOutlined />}
                onClick={showModal}
                style={{ borderRadius: '8px', backgroundColor: '#3b82f6', borderColor: '#3b82f6' }}
                className="hover:bg-blue-700"
              />
            </Tooltip>
          </div>
        </div>
        <Modal
          title={<span className="text-lg font-semibold">{t("vch.viewColumns")}</span>}
          open={isModalOpen}
          onCancel={handleCancel}
          footer={null}
          centered
          styles={{
            content: { borderRadius: '12px', padding: '24px' },
            header: { borderBottom: '1px solid #e5e7eb', paddingBottom: '16px' },
            body: { paddingTop: '16px' },
          }}
        >
          <Checkbox.Group
            value={checkedList}
            options={options}
            onChange={(value) => {
              setCheckedList(value);
              let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
              checkedList.listProductReviewsDetail = value;
              localStorage.setItem('checkedList', JSON.stringify(checkedList));
            }}
            className="grid grid-cols-2 gap-4"
          />
        </Modal>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Spin size="large" />
          </div>
        ) : reviews.length === 0 ? (
          <Empty
            description={<span className="text-gray-500 dark:text-gray-400">Không có đánh giá nào.</span>}
            className="py-16"
          />
        ) : (
          <>
            <Table
              className={styles.customTable}
              dataSource={paginatedReviews}
              columns={newColumns}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
              rowClassName="transition-all duration-200"
            />
            <div className="flex justify-end mt-6">
              <Pagination
                current={currentPage}
                total={reviews.length}
                pageSize={pageSize}
                onChange={(page) => setCurrentPage(page)}
                showSizeChanger
                pageSizeOptions={['5', '10', '20', '50']}
                onShowSizeChange={(_, size) => {
                  setPageSize(size);
                  setCurrentPage(1);
                }}
                showTotal={(total, range) => `${range[0]}-${range[1]} / ${total} mục`}
                showQuickJumper
                style={{ marginTop: '24px' }}
              />
            </div>
          </>
        )}
      </div>
    </AntdApp>
  );
};

export default ProductReviewsDetail;
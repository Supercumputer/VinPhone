import { useState, useEffect, useCallback } from "react";
import { Table, Button, DatePicker, Select, Spin, message, Switch, App, Image, Typography, Tooltip } from "antd";
import { EyeOutlined, EyeInvisibleOutlined, DeleteOutlined } from "@ant-design/icons";
import moment from "moment";
import postApi from "../../../api/postApi";
import { useParams } from "react-router-dom";
import commentApi from "../../../api/commentApi";
import { usePagination } from "../../../hooks/shared";
import Swal from "sweetalert2";
import Pusher from 'pusher-js';
import { useTranslation } from "react-i18next";
import { createStyles } from 'antd-style';

const { RangePicker } = DatePicker;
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
          padding: 12px 16px;
          text-align: center; /* Căn giữa tiêu đề */
          white-space: nowrap;
          .dark & {
            background: #1f2937;
            color: #e5e7eb;
            border-bottom: 2px solid #374151;
          }
        }
        ${antCls}-table-tbody > tr > td {
          padding: 12px 16px;
          text-align: center; /* Căn giữa nội dung ô */
          vertical-align: middle; /* Căn giữa theo chiều dọc */
          transition: background-color 0.2s ease;
          &:hover {
            background: #f1f5f9;
            .dark & {
              background: #2d3748;
            }
          }
        }
        ${antCls}-table-cell {
          max-width: 400px; /* Giới hạn chiều rộng tối đa */
          overflow: hidden;
          text-overflow: ellipsis;
          word-break: break-word;
        }
      }
    `,
    container: css`
      background: #ffffff;
      padding: 16px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      .dark & {
        background: #1f2937;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      }
    `,
    actionBar: css`
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    `,
  };
});

const PostDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation('admin');
  const { styles } = useStyle();
  
  const [post, setPost] = useState(null);
  const [allComments, setAllComments] = useState([]);
  const [filteredComments, setFilteredComments] = useState([]);
  const [hiddenComments, setHiddenComments] = useState({});
  const [loading, setLoading] = useState(false);
  const { pagination, setPagination } = usePagination(0, 10);

  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    if (!id) {
      console.warn("Không tìm thấy id từ URL");
      return;
    }
    fetchPost();
  }, [id]);

  const fetchPost = useCallback(async () => {
    setLoading(true);
    try {
      const res = await postApi.getByIdAdmin(id);
      if (res?.success) {
        setPost(res.data);
        setAllComments(res.data.comments || []);
        setFilteredComments(res.data.comments || []);
      } else {
        messageApi.error("Không thể lấy dữ liệu bài viết!");
      }
    } catch (error) {
      console.error("Lỗi khi gọi API:", error);
      messageApi.error("Lỗi khi lấy bài viết!");
    }
    setLoading(false);
  }, [id, messageApi]);

  useEffect(() => {
    setFilteredComments(allComments);
  }, [allComments]);

  const handleDateChange = (dates) => {
    if (!dates || dates.length !== 2) {
      setFilteredComments(allComments || []);
      return;
    }

    const [start, end] = dates.map((date) => date.startOf("day"));
    const endOfDay = end.endOf("day");

    const filtered = allComments.filter((comment) => {
      const commentDate = moment(comment.created_at, "YYYY-MM-DD HH:mm:ss");
      return commentDate.valueOf() >= start.valueOf() && commentDate.valueOf() <= endOfDay.valueOf();
    });

    setFilteredComments(filtered);
  };

  const handleSortChange = (value) => {
    const sorted = [...filteredComments].sort((a, b) => {
      const dateA = moment.utc(a.created_at, "YYYY-MM-DD HH:mm:ss");
      const dateB = moment.utc(b.created_at, "YYYY-MM-DD HH:mm:ss");
      return value === "newest" ? dateB.diff(dateA) : dateA.diff(dateB);
    });
    setFilteredComments(sorted);
  };

  const toggleCommentVisibility = (commentId) => {
    setHiddenComments((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const handlerToggleActive = async (id, active) => {
    try {
      let res = await commentApi.update(id, { active: active ? 1 : 0 });

      if (res && res.success) {
        messageApi.success("Updated successfully!");
      } else {
        messageApi.error("Failed to update!");
      }

      fetchPost();
    } catch (error) {
      messageApi.error("Failed to update!");
    }
  };

  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: t("us.avatar"),
      dataIndex: "user",
      key: "user",
      width: 80,
      render: (user) => (
        <Image
          src={user?.avatar}
          alt="Avatar"
          width={50}
          style={{ borderRadius: 8, display: 'block', margin: '0 auto' }}
        />
      ),
    },
    {
      title: t("sidebar.users"),
      dataIndex: "user",
      key: "user_name",
      width: 150,
      render: (user) => (
        <Text className="text-sm text-gray-700 dark:text-gray-300">{user?.name || "Ẩn danh"}</Text>
      ),
    },
    {
      title: t("da.binhluan"),
      dataIndex: "content",
      key: "content",
      width: 400,
      render: (_, record) =>
        hiddenComments[record.id] ? (
          <Text className="text-gray-500 italic">*** Bình luận đã ẩn ***</Text>
        ) : (
          <Tooltip title={record.content}>
            <Text className="line-clamp-2 text-sm text-gray-700 dark:text-gray-300">{record.content}</Text>
          </Tooltip>
        ),
    },
    {
      title: t("vch.createdAt"),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (date) => new Date(date).toLocaleString('vi-VN'),
    },
    {
      title: t("vch.active"),
      dataIndex: "active",
      key: "active",
      width: 100,
      render: (active, record) => (
        <Switch checked={active} onChange={(active) => handlerToggleActive(record.id, active)} />
      ),
    },
    {
      title: t("vch.action"),
      key: "action",
      width: 100,
      render: (_, record) => (
        <Button
          color="danger"
          variant="solid"
          icon={<DeleteOutlined />}
          onClick={() => handlerDestroyComment(record.id)}
        />
      ),
    },
  ];

  const handlerDestroyComment = async (id) => {
    try {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      });

      if (result.isConfirmed) {
        const res = await commentApi.delete(id);

        if (res?.success) {
          messageApi.success("Deleted successfully!");
        } else {
          messageApi.error("Failed to delete!");
        }

        fetchPost();
      }
    } catch (error) {
      messageApi.error("Failed to delete!");
      console.error("Delete error:", error);
    }
  };

  return (
    <App>
      {contextHolder}
      <div className="dark:bg-[#2E3248] bg-white rounded-sm">
        <div className="p-4">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Spin size="large" />
            </div>
          ) : (
            <>
              <h1 className="text-xl font-medium">{post?.title || "Tiêu đề bài viết"}</h1>
              <div className="flex items-center gap-6 text-gray-600 dark:text-gray-300 my-4">
                <span>👀 {post?.views || 0} {t("da.luotxem")}</span>
                <span>💬 {allComments?.length || 0} {t("da.binhluan")}</span>
                <span>👍 {post?.favorites_count || 0} {t("da.luotthich")}</span>
              </div>

              <div className={styles.actionBar}>
                <RangePicker onChange={handleDateChange} />
                <Select
                  defaultValue="newest"
                  onChange={handleSortChange}
                  options={[
                    { value: "newest", label: t("da.moinhat") },
                    { value: "oldest", label: t("da.cunhat") },
                  ]}
                />
              </div>

              <Table
                className={styles.customTable}
                columns={columns}
                dataSource={filteredComments || []}
                rowKey={(record) => record.id}
                pagination={{
                  current: pagination.current + 1,
                  pageSize: pagination.pageSize,
                  total: filteredComments.length,
                  onChange: (page, pageSize) => {
                    setPagination({ current: page - 1, pageSize });
                  },
                }}
                scroll={{ x: 'max-content' }}
              />
            </>
          )}
        </div>
      </div>
    </App>
  );
};

export default PostDetail;
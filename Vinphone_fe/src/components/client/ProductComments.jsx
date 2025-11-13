import { useState, useEffect,useMemo } from "react";
import { Rate, Button, Input, message, Spin, Pagination, Modal, Form } from "antd";
import { SendOutlined, StarFilled, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import reviewApi from "./../../api/reviewApi";
import productApi from "../../api/productApi";
import Img from "../../components/client/Img"
import usePusherListener from "../../hooks/shared/usePusherListener";

const getUserFromLocalStorage = () => {
  try {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error("Error parsing user data:", error);
    return null;
  }
};

const ProductComments = ({ productId }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalReviews, setTotalReviews] = useState(0);
  const [editingReview, setEditingReview] = useState(null);
  const [editForm] = Form.useForm();
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);
  
  const commentsPerPage = 5;
  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

  useEffect(() => {
    const user = getUserFromLocalStorage();
    setCurrentUser(user);
    if (productId) fetchComments();
  }, [productId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await productApi.getProductReviewDetail(productId);
      
      if (response?.data?.original) {
        const { reviews, reviews_avg_rating, reviews_count } = response.data.original;
        
        const formattedComments = reviews.map(item => ({
          id: item.id,
          userId: item.user?.id, // Đảm bảo có userId
          username: item.user?.name || "Khách",
          avatar: item.user?.avatar || defaultAvatar,
          rating: item.rating || 0,
          comment: item.comment || "",
          createdAt: item.created_at,
          replies: item.replies?.map(reply => ({
            id: reply.id,
            username: reply.user?.name || "Quản trị viên",
            avatar: reply.user?.avatar || defaultAvatar,
            comment: reply.comment,
            createdAt: reply.created_at
          })) || []
        }));
  
        console.log('Formatted first comment:', formattedComments[0]); // Debug dữ liệu sau khi format
        setComments(formattedComments);
        setAverageRating(parseFloat(reviews_avg_rating) || 0);
        setTotalReviews(reviews_count || 0);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
      // message.error("Lỗi khi tải bình luận");
    } finally {
      setLoading(false);
    }
  };

  const categoriesEvent = useMemo(() => [
                     "reviews.updated",
                     "reviews.created",
                    "reviews.deleted",
                    "reviews.replied", 
                ], []);
                usePusherListener(fetchComments, "reviews", categoriesEvent);

  const handleSubmitReview = async () => {
    if (!newComment.trim() || newRating === 0) {
      message.warning("Vui lòng nhập đánh giá và bình luận");
      return;
    }

    try {
      setSubmitting(true);
      await reviewApi.create({
        product_id: productId,
        rating: newRating,
        comment: newComment,
      });

      message.success("Đánh giá thành công!");
      setNewRating(0);
      setNewComment("");
      await fetchComments();
    } catch (error) {
      console.error("Error submitting review:", error);
      message.error(error.response?.data?.message || "Gửi đánh giá thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditReview = (review) => {
    editForm.setFieldsValue({
      rating: review.rating,
      comment: review.comment
    });
    setEditingReview(review.id);
  };
  
  const handleUpdateReview = async (reviewId, values) => {
    try {
      console.log('Submitting update:', {
        reviewId,
        values,
        timestamp: new Date().toISOString()
      });
      
      const response = await reviewApi.update(reviewId, values);
      
      message.success("Cập nhật đánh giá thành công");
      setEditingReview(null);
      
      // Thêm timeout để tránh race condition
      setTimeout(() => fetchComments(), 500);
      
    } catch (error) {
      console.error("Update failed:", {
        error: error.response?.data || error.message,
        request: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data
        }
      });
      
      message.error(
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Cập nhật thất bại"
      );
    }
  };

  const showDeleteConfirm = (review) => {
    setReviewToDelete(review);
    setDeleteModalVisible(true);
  };

  const handleDeleteReview = async () => {
    if (!reviewToDelete) return;
    
    try {
      await reviewApi.delete(reviewToDelete.id);
      message.success("Xóa đánh giá thành công");
      setDeleteModalVisible(false);
      await fetchComments();
    } catch (error) {
      console.error("Error deleting review:", error);
      message.error(error.response?.data?.message || "Xóa thất bại");
    }
  };

  // Filter and pagination logic
  const filteredComments = selectedRating > 0
    ? comments.filter(comment => comment.rating === selectedRating)
    : comments;

  const ratingCounts = [5, 4, 3, 2, 1].reduce((acc, star) => {
    acc[star] = comments.filter(c => c.rating === star).length;
    return acc;
  }, {});

  const totalPages = Math.ceil(filteredComments.length / commentsPerPage);
  const paginatedComments = filteredComments.slice(
    (currentPage - 1) * commentsPerPage,
    currentPage * commentsPerPage
  );


  return (
    <div className="max-w-[1200px] mx-auto rounded-lg bg-white p-4">
      <h2 className="text-[28px] font-semibold pb-4">
        Khách hàng nói gì về sản phẩm
      </h2>

      {!currentUser && (
        <div className="bg-blue-50 text-blue-800 p-3 rounded-md mb-4">
          Bạn cần{" "}
          <a href="/login" className="font-semibold">
            đăng nhập
          </a>{" "}
          để có thể đánh giá và phản hồi bình luận.
        </div>
      )}

      {/* Rating summary */}
      <div className="container grid grid-cols-4 p-4">
        <div className="col-span-1 flex flex-col items-center justify-center">
          <h3 className="text-5xl font-semibold">{averageRating.toFixed(1)}</h3>
          <p className="text-sm text-gray-500 mt-2">
            {totalReviews} lượt đánh giá
          </p>
          <Rate
            disabled
            value={averageRating}
            allowHalf
            className="text-lg mt-2"
          />
        </div>

        <div className="col-span-3">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingCounts[star];
            const percent = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

            return (
              <div key={star} className="flex items-center flex-nowrap gap-2 p-2">
                <div className="flex gap-1 text-sm items-center">
                  <p>{star}</p>
                  <StarFilled className="text-yellow-400 text-base" />
                </div>
                <div className="ml-2 bg-gray-200 w-full h-4 rounded-md">
                  <div
                    className="bg-red-500 h-full rounded-md"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="ml-2 text-sm text-gray-400 text-nowrap">
                  {count} đánh giá
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rating filter */}
      <div className="mb-2 p-4 text-right">
        <div>
          <Button
            className={`mr-4 ${
              selectedRating === 0 ? "bg-red-500 text-white" : "bg-gray-200"
            } hover:border-red-500`}
            onClick={() => setSelectedRating(0)}
          >
            Tất cả
          </Button>
          {[5, 4, 3, 2, 1].map((star) => (
            <Button
              key={star}
              className={`mr-4 ${
                selectedRating === star ? "bg-red-500 text-white" : "bg-gray-200"
              } hover:border-red-500`}
              onClick={() => setSelectedRating(star === selectedRating ? 0 : star)}
            >
              {star} ★
            </Button>
          ))}
        </div>
      </div>

      {/* Review form */}
      {currentUser ? (
        <div className="mt-6 mx-4 border-b border-gray-300 pb-4">
          <h4 className="text-base font-medium text-gray-500">
            Đánh giá sản phẩm ngay nào
          </h4>
          <div className="mt-4">
            <Rate value={newRating} onChange={setNewRating} />
          </div>
          <div className="mt-4">
            <Input.TextArea
              rows={3}
              placeholder="Nhập bình luận của bạn..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              disabled={submitting}
            />
          </div>
          <div className="mt-4">
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSubmitReview}
              loading={submitting}
              disabled={submitting}
            >
              Gửi đánh giá
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 mx-4 border-b border-gray-300 pb-4 text-center py-4">
          <p className="text-gray-600">
            Vui lòng{" "}
            <a href="/login" className="text-blue-500">
              đăng nhập
            </a>{" "}
            để đánh giá sản phẩm
          </p>
        </div>
      )}

      {/* Comments list */}
      <div className="container p-4">
  {loading ? (
    <div className="flex justify-center items-center py-8">
      <Spin size="large" />
    </div>
  ) : paginatedComments.length > 0 ? (
    paginatedComments.map((comment) => {
      const isOwner =
        currentUser &&
        (currentUser.id === comment.userId || currentUser.id === comment.user?.id);

      const formattedDate = new Date(comment.updatedAt || comment.createdAt).toLocaleString(
        "vi-VN",
        {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }
      );

      return (
        <div key={comment.id} className="py-4 border-b">
          <div className="flex gap-4">
            {/* Avatar người bình luận */}
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
            <Img src={comment.avatar} alt={comment.username} className="w-full h-full object-cover" />
              {/* <img
                src={comment.avatar}
                alt={comment.username}
                className="w-full h-full object-cover"
              /> */}
            </div>
      
            {/* Nội dung bình luận */}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center mb-1 flex-wrap gap-2">
                <p className="font-semibold text-base">{comment.username}</p>
                <p className="text-xs text-gray-400">{formattedDate}</p>
              </div>
      
              {editingReview === comment.id ? (
                <Form
                  form={editForm}
                  onFinish={(values) => handleUpdateReview(comment.id, values)}
                  initialValues={{
                    rating: comment.rating,
                    comment: comment.comment,
                  }}
                >
                  <Form.Item name="rating" rules={[{ required: true }]}>
                    <Rate />
                  </Form.Item>
                  <Form.Item name="comment">
                    <Input.TextArea rows={3} />
                  </Form.Item>
                  <div className="flex gap-2">
                    <Button type="primary" htmlType="submit">
                      Lưu
                    </Button>
                    <Button onClick={() => setEditingReview(null)}>Hủy</Button>
                  </div>
                </Form>
              ) : (
                <>
                  <Rate disabled value={comment.rating} className="text-sm" />
                  <p className="mt-2 text-gray-700 whitespace-pre-line break-words">
                    {comment.comment}
                  </p>
      
                  {isOwner && (
                    <div className="flex gap-3 mt-3">
                      <Button
                        type="link"
                        size="small"
                        onClick={() => handleEditReview(comment)}
                      >
                        Chỉnh sửa
                      </Button>
                      <Button
                        type="link"
                        size="small"
                        danger
                        onClick={() => showDeleteConfirm(comment)}
                      >
                        Xóa
                      </Button>
                    </div>
                  )}
                </>
              )}
      
              {/* Các phản hồi */}
              {comment.replies.length > 0 && (
                <div className="mt-4 ml-8 border-l-2 border-gray-200 pl-4 space-y-4">
                  {comment.replies.map((reply) => {
                    const replyDate = new Date(reply.updatedAt || reply.createdAt).toLocaleString(
                      "vi-VN",
                      {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    );
                    return (
                      <div
                        key={reply.id}
                        className="flex gap-3 max-w-full overflow-hidden break-words"
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden shrink-0">
                          <Img src={reply.avatar} alt={reply.username} className="w-full h-full object-cover" />

                          {/* <img
                            src={reply.avatar}
                            alt={reply.username}
                            className="w-full h-full object-cover"
                          /> */}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1 flex-wrap gap-2">
                            <p className="font-semibold">{reply.username}</p>
                            <p className="text-xs text-gray-400">{replyDate}</p>
                          </div>
                          <p className="text-gray-700 whitespace-pre-line break-words text-sm">
                            {reply.comment}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      );
      
    })
  ) : (
    <p className="text-center text-gray-600 py-8">
      {selectedRating === 0
        ? "Không có bình luận nào"
        : `Không có bình luận ${selectedRating} sao`}
    </p>
  )}

  {/* Pagination */}
  {totalPages > 1 && (
    <div className="mt-6 flex justify-center">
      <Pagination
        current={currentPage}
        total={filteredComments.length}
        pageSize={commentsPerPage}
        onChange={(page) => setCurrentPage(page)}
        showSizeChanger={false}
      />
    </div>
  )}
</div>




      {/* Delete confirmation modal */}
      <Modal
        title="Xác nhận xóa đánh giá"
        open={deleteModalVisible}
        onOk={handleDeleteReview}
        onCancel={() => setDeleteModalVisible(false)}
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        <p>Bạn có chắc chắn muốn xóa đánh giá này?</p>
        <p className="text-gray-500 text-sm mt-2">Hành động này không thể hoàn tác.</p>
      </Modal>
    </div>
  );
};

export default ProductComments;
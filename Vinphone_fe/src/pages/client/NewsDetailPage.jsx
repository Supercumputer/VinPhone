import { useState, useEffect } from "react";
import { Input, Button, message, Modal, Pagination } from "antd";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import postApi from "../../api/postApi";
import commentApi from "../../api/commentApi";
import Loading from "../../components/client/Loading";
import ReadOnlyJodit from "../../components/client/ReadOnlyJodit";
import { EyeOutlined } from "@ant-design/icons";
import FavoriteNews from "../../components/client/FavoriteNews";

const { TextArea } = Input;

const NewsDetailPage = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState([]);
  const [randomPosts, setRandomPosts] = useState([]);
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const commentsPerPage = 5;

  // Tính toán comments hiển thị theo trang
  const indexOfLastComment = currentPage * commentsPerPage;
  const indexOfFirstComment = indexOfLastComment - commentsPerPage;
  const currentComments = comments.slice(
    indexOfFirstComment,
    indexOfLastComment
  );

  // Thay đổi trang
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await postApi.getById(id);
        setPost({ ...response.data, is_favorited: response.is_favorited });
        setComments(response.data.comments);
      } catch (error) {
        console.error("Lỗi khi lấy bài viết:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchRandomPosts = async () => {
      try {
        const response = await postApi.getAll(1, 20);
        let filteredPosts = response.data.posts.filter((p) => p.id !== id);
        setRandomPosts(filteredPosts.slice(0, 4));
      } catch (error) {
        console.error("Lỗi khi lấy bài viết ngẫu nhiên:", error);
      }
    };

    fetchPost();
    fetchRandomPosts();
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) {
      message.warning("Vui lòng nhập nội dung bình luận.");
      return;
    }

    try {
      const newComment = {
        post_id: id,
        content: commentText,
      };

      const response = await commentApi.create(newComment);

      if (response?.success && response?.comment) {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        setComments((prev) => [
          {
            ...response.comment,
            user: storedUser || {
              name: "Người dùng ẩn danh",
              avatar: "/default-avatar.png",
            },
          },
          ...prev,
        ]);

        setCommentText("");
        message.success("Bình luận đã được gửi!");
      } else {
        message.error("Không thể gửi bình luận, vui lòng thử lại!");
      }
    } catch (error) {
      console.error("Lỗi khi gửi bình luận:", error);
      message.error("Không thể gửi bình luận, vui lòng thử lại!");
    }
  };

  const handleDeleteComment = async (commentId) => {
    Modal.confirm({
      title: "Xác nhận xóa bình luận",
      content: "Bạn có chắc chắn muốn xóa bình luận này?",
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          await commentApi.delete(commentId);
          setComments((prev) => prev.filter((c) => c.id !== commentId));
          message.success("Đã xóa bình luận.");
        } catch (error) {
          console.error("Lỗi khi xóa bình luận:", error);
          message.error("Xóa bình luận thất bại.");
        }
      },
      onCancel() {
        console.log("Hủy xóa bình luận");
      },
    });
  };

  const handleEditComment = (comment) => {
    setEditingCommentId(comment.id);
    setEditText(comment.content);
  };

  const handleUpdateComment = async (commentId) => {
    if (!editText.trim()) {
      message.warning("Nội dung không được để trống.");
      return;
    }

    try {
      await commentApi.update(commentId, { content: editText });
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, content: editText, updated_at: new Date() }
            : c
        )
      );
      setEditingCommentId(null);
      message.success("Cập nhật bình luận thành công.");
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      message.error("Cập nhật bình luận thất bại.");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return `${date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    })} ${date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })}`;
  };

  if (loading) return <Loading fullscreen />;
  if (!post)
    return (
      <div className="text-center text-red-500">Không tìm thấy bài viết.</div>
    );

  return (
    <div className="w-full h-full bg-[#f9fafb]">
      <div className="max-w-[1200px] mx-auto bg-white p-4">
        {/* Bài viết chính */}
        <div className=" overflow-hidden">
          <div className="h-[450px] w-full overflow-hidden rounded-xl">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-500 ease-in-out hover:scale-105"
            />
          </div>
          <div className="relative border rounded-xl z-10 mx-auto -mt-20 md:-mt-32 w-full max-w-4xl p-4 md:px-8 bg-white">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-900 leading-tight mb-4">
                {post.title}
              </h1>
              <p className="text-sm text-gray-500 mb-6">
                {formatDate(post.created_at)}
              </p>
              <div className="text-right">
                <FavoriteNews
                  postId={post.id}
                  isFavoriteInit={post.is_favorited}
                />
              </div>
            </div>
            <div className="">
              <ReadOnlyJodit content={post.content} />
            </div>
          </div>
        </div>

        {/* Bình luận */}
        <section className="mt-12">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Bình luận
            </h2>

            {/* Chỉ hiển thị ô bình luận khi đã đăng nhập */}
            {storedUser && (
              <div className="mb-6">
                <TextArea
                  rows={3}
                  placeholder="Viết bình luận của bạn..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="text-right mt-2">
                  <Button type="primary" danger onClick={handleAddComment}>
                    Gửi
                  </Button>
                </div>
              </div>
            )}

            {/* Hiển thị thông báo khi chưa đăng nhập */}
            {!storedUser && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg text-center">
                <p className="text-blue-600">
                  Vui lòng{" "}
                  <Link to="/login" className="font-semibold hover:underline">
                    đăng nhập
                  </Link>{" "}
                  để bình luận
                </p>
              </div>
            )}

            {comments.length > 0 ? (
              <>
                <div className="divide-y divide-gray-200">
                  {currentComments.map((comment) => {
                    const isOwner = storedUser?.id === comment.user?.id;
                    const isEditing = editingCommentId === comment.id;

                    return (
                      <div key={comment.id} className="py-4 flex gap-4 max-w-full">
                        {/* Avatar */}
                        <img
                          src={comment?.user?.avatar || "/default-avatar.png"}
                          alt={comment?.user?.name || "Ẩn danh"}
                          className="w-14 h-14 rounded-full object-cover mt-1 shrink-0"
                        />
                    
                        {/* Nội dung bình luận */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1 flex-wrap gap-2">
                            <p className="text-sm font-medium text-gray-800 truncate">
                              {comment?.user?.name || "Người dùng ẩn danh"}
                            </p>
                            <span className="text-xs text-gray-400">
                              {formatDate(comment.updated_at || comment.created_at)}
                            </span>
                          </div>
                    
                          {isEditing ? (
                            <>
                              <TextArea
                                rows={2}
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="rounded-md border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                              />
                              <div className="flex gap-2 mt-2">
                                <Button
                                  type="primary"
                                  onClick={() => handleUpdateComment(comment.id)}
                                >
                                  Lưu
                                </Button>
                                <Button onClick={() => setEditingCommentId(null)}>Hủy</Button>
                              </div>
                            </>
                          ) : (
                            <p className="text-sm text-gray-700 whitespace-pre-line break-words mt-1">
                              {comment.content}
                            </p>
                          )}
                    
                          {isOwner && !isEditing && storedUser && (
                            <div className="flex gap-4 text-sm text-blue-600 mt-2">
                              <Button
                                type="link"
                                size="small"
                                onClick={() => handleEditComment(comment)}
                              >
                                Chỉnh sửa
                              </Button>
                              <Button
                                type="link"
                                size="small"
                                danger
                                onClick={() => handleDeleteComment(comment.id)}
                              >
                                Xóa
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                    
                  })}
                </div>
                <div className="mt-4 flex justify-center">
                  <Pagination
                    current={currentPage}
                    total={comments.length}
                    pageSize={commentsPerPage}
                    onChange={handlePageChange}
                    showSizeChanger={false}
                  />
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">Chưa có bình luận nào.</p>
            )}
          </div>
        </section>

        {/* Bài viết liên quan */}
        {randomPosts?.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Bài viết liên quan
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {randomPosts.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md border border-gray-200 transition duration-300"
                >
                  <Link to={`/tin-tuc/${item.id}`}>
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  <div className="p-4">
                    <Link to={`/tin-tuc/${item.id}`}>
                      <h3 className="text-base font-semibold text-gray-800 mb-2 line-clamp-2 hover:text-red-600 transition">
                        {item.title}
                      </h3>
                    </Link>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>
                        {new Date(item.created_at).toLocaleDateString("vi-VN")}
                      </span>
                      <span className="flex items-center gap-1 text-red-600">
                        {item.views} <EyeOutlined />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default NewsDetailPage;

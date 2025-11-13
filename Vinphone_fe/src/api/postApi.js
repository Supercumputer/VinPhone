import instance from "./axiosConfig";

const postApi = {
    // 🔹 Lấy danh sách bài viết (Client)
    getAll: (page = 1, limit = 10, query = "") =>
        instance.get(`/posts?per_page=${limit}&page=${page}${query}`),

    // 🔹 Lấy danh sách bài viết (Admin - lấy tất cả bài viết)
    getAllAdmin: (page = 1, limit = 10, query = "") =>
        instance.get(`/admin/posts?per_page=${limit}&page=${page}${query}`),

    // 🔹 Lấy danh sách bài viết đã bị xóa (Admin)
    getAllTrash: (page = 1, limit = 10, query = "") =>
        instance.get(`/posts/trash?per_page=${limit}&page=${page}${query}`),

    // 🔹 Lấy chi tiết bài viết (Client - chỉ comments có active = 1)
    getById: (id) => instance.get(`/posts/${id}`),

    // 🔹 Lấy chi tiết bài viết (Admin - lấy tất cả comments)
    getByIdAdmin: (id) => instance.get(`admin/posts/${id}`),

    // 🔹 Tạo mới bài viết
    create: (data) => instance.post("/posts", data),

    // 🔹 Cập nhật bài viết (PUT - cập nhật toàn bộ)
    updateFull: (id, data) => instance.post(`/posts/${id}`, data),

    // 🔹 Cập nhật một phần bài viết (PATCH)
    update: (id, data) => instance.patch(`/posts/${id}`, data),

    // 🔹 Khôi phục bài viết đã xóa mềm
    restore: (id) => instance.patch(`/posts/${id}/restore`),

    // 🔹 Khôi phục nhiều bài viết
    restoreMulti: (ids) => instance.patch(`/posts`, { ids }),

    // 🔹 Xóa bài viết (Xóa mềm)
    deleteSoft: (id) => instance.delete(`/posts/${id}/soft-delete`),

    // 🔹 Xóa vĩnh viễn bài viết
    delete: (id) => instance.delete(`/posts/${id}`),

    // 🔹 Xóa nhiều bài viết vĩnh viễn
    deleteMulti: (ids) => instance.delete(`/posts`, { data: { ids } }),

    // 🔹 Xóa nhiều bài viết vĩnh viễn từ thùng rác
    destroyMulti: (ids) => instance.delete(`/posts/destroy`, { data: { ids } }),

    // 🔹 Thêm/xóa yêu thích (Favorites)
    // toggleFavorite: (type, id) => instance.post(`/favorites/${type}/${id}`),
    toggleFavorite: (type, id) => {
        const token = localStorage.getItem("token");
        return instance.post(`/favorites/${type}/${id}`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
    }
};

export default postApi;

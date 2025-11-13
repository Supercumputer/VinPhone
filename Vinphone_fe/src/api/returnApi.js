import instance from "./axiosConfig";

const returnApi = {
    // Danh sách yêu cầu trả hàng (có phân trang & query)
    getAllReturns: (page = 1, limit = 10, query = "") =>
        instance.get(`/returns?per_page=${limit}&page=${page}${query}`),

    // Lấy chi tiết yêu cầu theo ID
    getReturnById: (id) => instance.get(`/returns/${id}`),

    // Gửi yêu cầu trả hàng mới
    createReturn: (data) => instance.post("/returns", data),

    // admin tạo yêu cầu trả hàng
    createReturnAdmin: (data) => instance.post("/returns/admin", data),

    // Hủy yêu cầu trả hàng
    cancelReturn: (id) => instance.delete(`/returns/${id}`),

    // Cập nhật trạng thái trả hàng (duyệt, từ chối, hoàn tiền)
    updateStatus: (id, data) => instance.patch(`/returns/${id}/status`, data),

    // Lấy danh sách yêu cầu hoàn trả của 1 người dùng (dựa trên token)
    getUserReturns: (page = 1, limit = 10, query = "") =>
        instance.get(`/returns/user?per_page=${limit}&page=${page}${query}`),

     // Kiểm tra trạng thái hoàn trả (route riêng)
     checkReturnStatus: (orderId) => instance.get(`/returns/check/${orderId}`),
};

export default returnApi;
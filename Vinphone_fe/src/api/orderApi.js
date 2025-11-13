import instance from "./axiosConfig";

const orderApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/orders?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/orders/trash?per_page=${limit}&page=${page}${query}`),
    createOrder: (data) => instance.post("/orders/create-order", data),
    updateFull: (id, data) => instance.post(`/orders/${id}`, data),

    // updateOrderStatus: (id, data) => instance.patch(`/orders/update-status/${id}`, data),
    updateOrderStatus: (tracking_number, data) => instance.patch(`/orders/update-status/${tracking_number}`, data),

    updateOrderStatusUser: (tracking_number, data) => instance.patch(`/orders/update-statusUser/${tracking_number}`, data),

    store: (data) => instance.post("/orders", data),
    getById: (id) => instance.get(`/orders/${id}`),
    deleteOrderErr: (id) => instance.delete(`/orders/removeOrderErr/${id}`),

    sendOrderEmail: (tracking_number) => instance.post(`/orders/${tracking_number}/send-email`,),
    
    checkOrder: (tracking_number) => instance.get(`orders/check-order/${tracking_number}`),
    
    getAllHistory:  (id) => instance.get(`/orders/${id}/history`),

    rolbackOrder: (data) => instance.post(`/orders/rollbackOrderFals`, data),

};

export default orderApi;
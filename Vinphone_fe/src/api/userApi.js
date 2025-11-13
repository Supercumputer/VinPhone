import instance from "./axiosConfig";

const userApi = {
    getAll: (page = 1, limit = 10, query = "") =>
        instance.get(`/users?per_page=${limit}&page=${page}${query}`),
    
    getById: (id) => instance.get(`/users/${id}`),
    create: (data) => instance.post("/users", data),
    updateFull: (id, data) => instance.post(`/users/${id}`, data),
    update: (id, data) => instance.patch(`/users/${id}`, data),

    getRoles: (userId) => instance.get(`/users/${userId}/roles`),

    updateRoles: (userId, roleIds) =>
        instance.put(`/users/${userId}/roles`, { role_ids: roleIds }),

    getUserOrders: (userId, params) => instance.get(`/users/${userId}/orders`, { params }),
    verifyEmailChangeOtp: (id, data) => instance.post(`/users/${id}/verify-email-otp`, data),
    sendOtp: (data) => instance.post('/send-otp', data),
};

export default userApi;

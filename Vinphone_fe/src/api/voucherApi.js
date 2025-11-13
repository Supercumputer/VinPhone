import instance from "./axiosConfig";

const voucherApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/vouchers?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/vouchers/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/vouchers/${id}`),
    create: (data) => instance.post("/vouchers", data),
    update: (id, data) => instance.patch(`/vouchers/${id}`, data),
    updateFull: (id, data) => instance.post(`/vouchers/${id}`, data),
    restore: (id) => instance.patch(`/vouchers/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/vouchers?ids=${ids}`),
    delete: (id) => instance.delete(`/vouchers/${id}`),
    deleteMulti: (ids) => instance.delete(`/vouchers?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/vouchers/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/vouchers/${id}/soft-delete`),
    getVoucher: (param) => instance.post(`/vouchers/apply`, param),
    confirmVoucher: (param) => instance.post(`/vouchers/confirm-apply`, param),
    sendVoucher: (userId, data) => instance.post(`/users/${userId}/vouchers`, data),
    sendVoucherToMultipleUsers: (emails, data) => instance.post(`/vouchers/send-multiple`, {
        emails: emails, 
        voucherId: data.voucherId,
    }),
};

export default voucherApi;
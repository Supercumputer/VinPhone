import instance from "./axiosConfig";

const statusApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/statuses?per_page=${limit}&page=${page}${query}`),
    getAllNoPaging: (query = "") => instance.get(`/statuses${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/statuses/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/statuses/${id}`),
    create: (data) => instance.post("/statuses", data),
    updateFull: (id, data) => instance.post(`/statuses/${id}`, data),
    update: (id, data) => instance.patch(`/statuses/${id}`, data),
    restore: (id) => instance.patch(`/statuses/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/statuses?ids=${ids}`),
    delete: (id) => instance.delete(`/statuses/${id}`),
    deleteMulti: (ids) => instance.delete(`/statuses?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/statuses/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/statuses/${id}/soft-delete`),
};

export default statusApi;
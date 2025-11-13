import instance from "./axiosConfig";

const tagApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/tags?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/tags/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/tags/${id}`),
    create: (data) => instance.post("/tags", data),
    updateFull: (id, data) => instance.post(`/tags/${id}`, data),
    update: (id, data) => instance.patch(`/tags/${id}`, data),
    restore: (id) => instance.patch(`/tags/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/tags?ids=${ids}`),
    delete: (id) => instance.delete(`/tags/${id}`),
    deleteMulti: (ids) => instance.delete(`/tags?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/tags/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/tags/${id}/soft-delete`),
};

export default tagApi;
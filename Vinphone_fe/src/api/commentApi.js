import instance from "./axiosConfig";

const commentApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/comments?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/comments/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/comments/${id}`),
    create: (data) => instance.post("/comments", data),
    updateFull: (id, data) => instance.post(`/comments/${id}`, data),
    update: (id, data) => instance.patch(`/comments/${id}`, data),
    restore: (id) => instance.patch(`/comments/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/comments?ids=${ids}`),
    delete: (id) => instance.delete(`/comments/${id}`),
    deleteMulti: (ids) => instance.delete(`/comments?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/comments/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/comments/${id}/soft-delete`),
};


export default commentApi;
import instance from "./axiosConfig";

const specicationApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/specifications?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/specifications/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/specifications/${id}`),
    create: (data) => instance.post("/specifications", data),
    updateFull: (id, data) => instance.put(`/specifications/${id}`, data),
    update: (id, data) => instance.patch(`/specifications/${id}`, data),
    restore: (id) => instance.patch(`/specifications/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/specifications?ids=${ids}`),
    delete: (id) => instance.delete(`/specifications/${id}`),
    deleteMulti: (ids) => instance.delete(`/specifications?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/specifications/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/specifications/${id}/soft-delete`),
    getAttributeFilter: () => instance.get(`/specifications/filters`),
};

export default specicationApi;
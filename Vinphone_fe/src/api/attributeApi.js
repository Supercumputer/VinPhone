import instance from "./axiosConfig";

const attributeApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/attributes?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/attributes/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/attributes/${id}`),
    create: (data) => instance.post("/attributes", data),
    updateFull: (id, data) => instance.put(`/attributes/${id}`, data),
    update: (id, data) => instance.patch(`/attributes/${id}`, data),
    restore: (id) => instance.patch(`/attributes/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/attributes?ids=${ids}`),
    delete: (id) => instance.delete(`/attributes/${id}`),
    deleteMulti: (ids) => instance.delete(`/attributes?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/attributes/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/attributes/${id}/soft-delete`),
    getAttributeFilter: () => instance.get(`/attributes/filters`),
    updateOrder:  (data) => instance.post('/attributes/update-order', data)
};

export default attributeApi;
import instance from "./axiosConfig";

const attributeValueApi = {
    getAll: (page = 1, limit = 10, id, query = "") => instance.get(`/attributevalues?attribute_id=${id}&per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/attributevalues/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/attributevalues/${id}`),
    create: (data) => instance.post("/attributevalues", data),
    updateFull: (id, data) => instance.put(`/attributevalues/${id}`, data),
    update: (id, data) => instance.patch(`/attributevalues/${id}`, data),
    restore: (id) => instance.patch(`/attributevalues/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/attributevalues?ids=${ids}`),
    delete: (id) => instance.delete(`/attributevalues/${id}`),
    deleteMulti: (ids) => instance.delete(`/attributevalues?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/attributevalues/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/attributevalues/${id}/soft-delete`),
};

export default attributeValueApi;
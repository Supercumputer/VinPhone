import instance from "./axiosConfig";

const brandApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/brands?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/brands/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/brands/${id}`),
    create: (data) => instance.post("/brands", data),
    activeToggle: (id, data) => instance.patch(`/brands/active/${id}`, data),
    updateFull: (id, data) => instance.post(`/brands/${id}`, data),
    update: (id, data) => instance.patch(`/brands/${id}`, data),
    restore: (id) => instance.patch(`/brands/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/brands?ids=${ids}`),
    delete: (id) => instance.delete(`/brands/${id}`),
    deleteMulti: (ids) => instance.delete(`/brands?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/brands/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/brands/${id}/soft-delete`),
    getbrandActive: () => instance.get(`/brands/actives`)
};

export default brandApi;
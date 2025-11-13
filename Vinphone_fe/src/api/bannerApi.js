import instance from "./axiosConfig";

const bannerApi = {
    // getAll: (page = 1, limit = 10, query = "") => instance.get(`/banners?per_page=${limit}&page=${page}${query}`),
    // getById: (id) => instance.get(`/banners/${id}`),
    // create: (data) => instance.post("/banners", data),
    // updateFull: (id, data) => instance.post(`/banners/${id}`, data),
    // update: (id, data) => instance.patch(`/banners/${id}`, data),
    // delete: (id) => instance.delete(`/banners/${id}`),
    // deleteSoft: (id) => instance.delete(`/banners/${id}/soft-delete`),

    getAll: (page = 1, limit = 10, query = "") => instance.get(`/banners?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/banners/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/banners/${id}`),
    create: (data) => instance.post("/banners", data),
    updateFull: (id, data) => instance.post(`/banners/${id}`, data),
    update: (id, data) => instance.patch(`/banners/${id}`, data),
    restore: (id) => instance.patch(`/banners/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/banners?ids=${ids}`),
    delete: (id) => instance.delete(`/banners/${id}`),
    deleteMulti: (ids) => instance.delete(`/banners?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/banners/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/banners/${id}/soft-delete`),
    getAllBannerActive: () => instance.get(`/banners/actives`),
    getbannerActive: () => instance.get(`/banners/actives`)
};

export default bannerApi;
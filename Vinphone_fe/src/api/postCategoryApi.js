

import instance from "./axiosConfig";

const postCategoryApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/post_categories?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/post_categories/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/post_categories/${id}`),
    create: (data) => instance.post("/post_categories", data),
    updateFull: (id, data) => instance.post(`/post_categories/${id}`, data),
    update: (id, data) => instance.patch(`/post_categories/${id}`, data),
    restore: (id) => instance.patch(`/post_categories/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/post_categories?ids=${ids}`),
    delete: (id) => instance.delete(`/post_categories/${id}`),
    deleteMulti: (ids) => instance.delete(`/post_categories?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/post_categories/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/post_categories/${id}/soft-delete`),
};

export default postCategoryApi;





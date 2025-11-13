import instance from "./axiosConfig";

const reviewApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/reviews?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/reviews/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/reviews/${id}`),
    create: (data) => instance.post("/reviews", data),
    updateFull: (id, data) => instance.post(`/reviews/${id}`, data),
    update: (id, data) => instance.patch(`/reviews/${id}`, data),
    restore: (id) => instance.patch(`/reviews/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/reviews?ids=${ids}`),
    delete: (id) => instance.delete(`/reviews/${id}`),
    deleteMulti: (ids) => instance.delete(`/reviews?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/reviews/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/reviews/${id}/soft-delete`),

    getByProductAndUser: (productIds) => instance.get(`/reviews/by-product-and-user`, {  //lấy review theo productId, userId
        params: { product_ids: productIds },
    }),

};


export default reviewApi;
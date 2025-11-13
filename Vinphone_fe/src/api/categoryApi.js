import instance from "./axiosConfig";

const categoryApi = {
    getAll: (page = 1, limit = 10, query = "") => 
        instance.get(`/categories?per_page=${limit}&page=${page}${query}`),

    getAllTrash: (page = 1, limit = 10, query = "") => 
        instance.get(`/categories/trash?per_page=${limit}&page=${page}${query}`),

    getById: (id) => instance.get(`/categories/${id}`),

    getParentCategories: () => instance.get("/categories/parents"),  // ✅ API lấy danh mục cha

    create: (data) => instance.post("/categories", data),

    updateFull: (id, data) => instance.post(`/categories/${id}`, data),

    update: (id, data) => instance.patch(`/categories/${id}`, data),

    restore: (id) => instance.patch(`/categories/${id}/restore`),

    restoreMulti: (ids) => instance.patch(`/categories?ids=${ids}`),

    delete: (id) => instance.delete(`/categories/${id}`),

    deleteMulti: (ids) => instance.delete(`/categories?ids=${ids}`),

    destroyMulti: (ids) => instance.delete(`/categories/destroy?ids=${ids}`),

    deleteSoft: (id) => instance.delete(`/categories/${id}/soft-delete`),

    menus: () => instance.get("/categories/menus"),

    getBrandsByCategoryId: (slug) => instance.get(`/categories/getbrandsbyid/${slug}`),
};

export default categoryApi;

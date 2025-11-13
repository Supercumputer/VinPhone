import instance from "./axiosConfig";

const productVariantApi = {
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/variants/trash?per_page=${limit}&page=${page}${query}`),
    restore: (id) => instance.patch(`/variants/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/variants?ids=${ids}`),
    delete: (id) => instance.delete(`/variants/${id}/destroy`),
    deleteMulti: (ids) => instance.delete(`/variants?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/variants/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/variants/${id}/soft-delete`),
};

export default productVariantApi;
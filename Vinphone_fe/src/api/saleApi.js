import instance from "./axiosConfig";

const saleApi = {
    getAll: (page = 1, limit = 10, query = "") => instance.get(`/sales?per_page=${limit}&page=${page}${query}`),
    getAllTrash: (page = 1, limit = 10, query = "") => instance.get(`/sales/trash?per_page=${limit}&page=${page}${query}`),
    getById: (id) => instance.get(`/sales/${id}`),
    create: (data) => instance.post("/sales", data),
    updateFull: (id, data) => instance.post(`/sales/${id}`, data),
    update: (id, data) => instance.patch(`/sales/${id}`, data),
    restore: (id) => instance.patch(`/sales/${id}/restore`),
    restoreMulti: (ids) => instance.patch(`/sales?ids=${ids}`),
    delete: (id) => instance.delete(`/sales/${id}`),
    deleteMulti: (ids) => instance.delete(`/sales?ids=${ids}`),
    destroyMulti: (ids) => instance.delete(`/sales/destroy?ids=${ids}`),
    deleteSoft: (id) => instance.delete(`/sales/${id}/soft-delete`),
    getAllsaleActive: () => instance.get(`/sales/active-all`),

    getsaleActive: () => instance.get(`/sales/active`),

    getListSaleDetail: () => instance.get(`/sales/active-details`),

    addProductToSale: (id, data) => instance.post(`/sales/${id}/add-product`, data),
    removeSaleProduct: (saleId, productId, variantId = null) => {
        const url = variantId
            ? `/sales/${saleId}/products/${productId}/variants/${variantId}`
            : `/sales/${saleId}/products/${productId}`;

        console.log("📌 Gửi request DELETE đến:", url);

        return instance.delete(url);
    },

    getSaleWithProductsClient: (id) => instance.get(`/sales/${id}/sale-product`)


    // Hàm gửi PUT request cập nhật sản phẩm trong chương trình giảm giá
    // saleApi.js
    // updateProductInSale: (saleId, productId, variantId = null, data) => {
    //     const url = variantId 
    //       ? `/sales/${saleId}/products/${productId}/variants/${variantId}`
    //       : `/sales/${saleId}/products/${productId}`;

    //     console.log(`📌 Gọi API: ${url}`);
    //    // Trong saleApi.js
    //         const response =  instance.put(url, data);
    //         console.log('API Response:', {
    //         status: response.status,
    //         data: response.data,
    //         headers: response.headers
    //         });
    //         return response;

    //   }

};

export default saleApi;
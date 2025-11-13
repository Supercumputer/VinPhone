import instance from "./axiosConfig";

const productApi = {
  getAll: (page = 1, limit = 10, query = "", sortBy = "price_desc") =>
    instance.get(
      `/products?per_page=${limit}&page=${page}&sortBy=${sortBy}${query || ""}`
    ),
  getAllTrash: (page = 1, limit = 10, query = "", sortBy = "price_desc") =>
    instance.get(`/products/trash?per_page=${limit}&page=${page}&sortBy=${sortBy}${query || ""}`),
  create: () => instance.get("/products/create"),
  store: (data) => instance.post("/products", data),
  edit: (id) => instance.get(`/products/${id}/edit`),
  updateFull: (id, data) => instance.post(`/products/${id}`, data),
  restore: (id) => instance.patch(`/products/${id}/restore`),
  restoreMulti: (ids) => instance.patch(`/products?ids=${ids}`),
  delete: (id) => instance.delete(`/products/${id}`),
  deleteMulti: (ids) => instance.delete(`/products?ids=${ids}`),
  destroyMulti: (ids) => instance.delete(`/products/destroy?ids=${ids}`),
  deleteSoft: (id) => instance.delete(`/products/${id}/soft-delete`),
  getProductFilter: (params) => instance.get("/products/filter", params),
  getDetail: (slug) => instance.get(`/products/detail/${slug}`),
  getVariantById: (id, product_id) => instance.get(`/products/attributevaluebyid/${id}?product_id=${product_id}`),
  getVariants: (id) => instance.get(`/products/${id}/variants`), 
  productSaleIn30Days: (data) => instance.post(`/products/getBestSellingProductsInLast30Days`, data),
  productUpdateStatus: (data, id) => instance.post(`/products/updateStatusProduct/${id}`, data),
  getProductSaleByCategory: (data) =>
    instance.post(`/products/getProductsSaleByCategory`, data),

  getUserFavoriteProducts: async (page = 1, limit = 8) => {
    const token = localStorage.getItem("token");

    if (!token) {
      return {
        success: false,
        data: [],
        total: 0,
        message: "Bạn chưa đăng nhập!",
      };
    }

    try {
      const response = await instance.get(
        `/favorite-products?page=${page}&limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      return response.data;
    } catch (error) {
      return {
        success: false,
        data: [],
        total: 0,
        message: "Lỗi khi lấy danh sách sản phẩm yêu thích!",
      };
    }
  },

  toggleFavorite: (type, id) => {
    const token = localStorage.getItem("token");
    return instance.post(
      `/favorites/${type}/${id}`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  },
  getComparison: (categoryIds = []) =>
    instance.get("/searchProductByCategories", {
      params: { category_ids: categoryIds.join(",") }, // Gửi dưới dạng query string
    }),

  // 🔹 API lấy danh sách sản phẩm có đánh giá (phân trang & lọc theo id, tên, số sao)
  getProductReviews: (page = 1, limit = 10, filters = {}) =>
    instance.get("/products/reviews", {
      params: { ...filters, page, per_page: limit },
    }),

  // 🔹 API lấy danh sách review của một sản phẩm theo ID (bao gồm phản hồi)
  getProductReviewDetail: (productId, page = 1, limit = 10) =>
    instance.get(`/products/reviews/${productId}`, {
      params: { page, per_page: limit },
    }),
  //Phản hồi đánh giá
  replyToReview: async (reviewId, data) => {
    const response = await instance.post(`/reviews/${reviewId}/reply`, data);
    return response;
  },
};

export default productApi;

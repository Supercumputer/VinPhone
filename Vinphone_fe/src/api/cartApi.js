import instance from "./axiosConfig";

const cartApi = {
    // 🛒 Lấy giỏ hàng theo user_id
    getCartByUserId: (user_id) => instance.get(`/carts/getbyuserid/${user_id}`),

    // 🛒 Lấy giỏ hàng từ LocalStorage
    getCartLocal: (params) => instance.get(`/carts/getCartLocal${params}`),

    // 🛍️ Thêm sản phẩm vào giỏ hàng
    addToCart: (data) => instance.post(`/carts/add-to-cart`, data),

    // 🔼 Tăng số lượng sản phẩm trong giỏ hàng
    updateQuantity: (data) => instance.post(`/carts/update-quantity`, data),

    // 🗑️ Xóa một sản phẩm khỏi giỏ hàng
    removeFromCart: (data) => instance.post(`/carts/remove-item`, data),

    // ❌ Xóa toàn bộ giỏ hàng của user
    clearAllCart: (user_id) => instance.post(`/carts/clear-all`, { user_id }),
    
    // 🗑️ Xóa tất cả sản phẩm đã chọn
    clearAllCartSelect: (data) => instance.post(`/carts/clear-select`, data),

    // 🛒 Lấy giỏ hàng theo mã giỏ hàng
    updateIncreaseStockProduct: (data) => instance.post(`/carts/updateIncreaseStockProduct`, data),

    // 🛒 Lấy giỏ hàng theo mã giỏ hàng
    merCarts: (data) => instance.post(`/carts/merCarts`, data),

    // 🛒 Lấy giỏ hàng theo mã giỏ hàng
    checkCart: (data) => instance.post(`/carts/checkCart`, data),
};

export default cartApi;

import axios from "axios";

const language = localStorage.getItem("language") || "en";

const instance = axios.create({
    baseURL: import.meta.env.VITE_APP_URL_API_V1,
    headers: {
        "Accept-Language": language, // Gửi ngôn ngữ vào Header
    },
    // withCredentials: true, // Tự động gửi cookie khi request
});

// Thiết lập Authorization nếu có token
const setAuthHeader = (token) => {
    if (token) {
        instance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
        delete instance.defaults.headers.common["Authorization"];
    }
};

// Khởi tạo với token hiện có
setAuthHeader(localStorage.getItem("token") || sessionStorage.getItem("token"));

// Interceptor xử lý request
instance.interceptors.request.use(
    (config) => {
        const token =
            localStorage.getItem("token") || sessionStorage.getItem("token");

        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor xử lý response
instance.interceptors.response.use(
    (response) => (response?.data ? response.data : response),
    async (error) => {
        // Nếu lỗi là 401 (Unauthorized)
        if (error.response.status === 401) {
            handleLogout();
            return Promise.reject("Phiên đăng nhập đã hết hạn");
        }

        // Nếu lỗi là 403 và có thông báo tài khoản bị khóa
        if (error.response.status === 403 && error.response.data?.account_locked) {
            handleLogout();
            return Promise.reject("Tài khoản của bạn đã bị khóa");
        }

        return Promise.reject(error);
    }
);

// Hàm xử lý logout chung
const handleLogout = () => {
    // Xóa toàn bộ thông tin đăng nhập
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("roles");
    localStorage.removeItem("permissions");

    // Chuyển hướng về trang login
    window.location.href = "/login";
};

export default instance;

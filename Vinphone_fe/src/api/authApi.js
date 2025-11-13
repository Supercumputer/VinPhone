import { login } from "../redux/auth";
import instance from "./axiosConfig";

const authApi = {
    login: (data) => instance.post("/login", data),

    register: (data) => instance.post("/register", data),

    refeshToken: (data) => instance.post("/refresh-token", data),

    // Gửi OTP đến email
    sendOtp: (data) => instance.post("/send-otp", data),

    // Xác thực OTP
    verifyOtp: (data) => instance.post("/verify-otp", data),

    logout: () => instance.post("/logout"),

    // forgotPassword: (data) => instance.post("/forgot-password", data),
    resetPassword: (data) => instance.post("/reset-password", data),

    getProfile: () => instance.get("/user/profile", {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    }),

    updateProfile: (data) => instance.post("/user/profile/update", data, {
        headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
    }),

    changePassword: (data) => instance.post("/user/profile/change-password", data),

    sendVerificationEmail: (data) => instance.post("/email/verify", data),
    verifyEmail: (id, hash, data) =>
        instance.post(`/email/verify/${id}/${hash}`, data),

};

export default authApi;

import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { message } from "antd";

const PrivateRouter = ({ requiredRoles = [], requiredPermissions = [], redirectPath = "/login" }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const location = useLocation();

    useEffect(() => {
        // Lấy thông tin người dùng từ localStorage
        const storedUser = JSON.parse(localStorage.getItem("user") || null);
        const storedRoles = JSON.parse(localStorage.getItem("roles") || "[]");
        const storedPermissions = JSON.parse(localStorage.getItem("permissions") || "[]");

        setUser(storedUser);
        setRoles(storedRoles);
        setPermissions(storedPermissions);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        if (!isLoading) {
            if (!user) {
                toast.error("Vui lòng đăng nhập để truy cập trang này.");
            } else if (!roles.includes("user")) {
                toast.success("Chào mừng bạn đến với trang quản lý!");
            } else if (roles.includes("user")) {
                toast.success("Chào mừng bạn đến với cửa hàng!");
            }
        }
    }, [isLoading, user, roles]);

    if (isLoading) {
        return <p>Đang tải...</p>;
    }

    // Kiểm tra nếu người dùng chưa đăng nhập
    if (!user) {
        return <Navigate to={redirectPath} state={{ from: location }} replace />;
    }

    // Kiểm tra roles: Cho phép truy cập nếu không có vai trò "User"
    const hasRequiredRole = !roles.includes("user");

    // Kiểm tra permissions
    const hasRequiredPermissions = requiredPermissions.length === 0 ||
        requiredPermissions.every(permission => permissions.includes(permission));

    // Nếu không có đủ quyền truy cập
    if (!hasRequiredRole || !hasRequiredPermissions) {
        toast.error("Bạn không có quyền truy cập trang này.");
        return <Navigate to="/403" replace />;
    }

    // Nếu có đủ quyền, render children
    return <Outlet />;
};

export default PrivateRouter;
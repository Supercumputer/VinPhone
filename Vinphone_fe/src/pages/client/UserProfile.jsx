import { useState, useEffect } from "react";
import "dayjs/locale/vi"; // For Vietnamese locale
import locale from "antd/es/date-picker/locale/vi_VN";
import {
  Avatar,
  Button,
  Input,
  Modal,
  Radio,
  Upload,
  DatePicker,
  message,
  Pagination,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  BellOutlined,
  ProfileOutlined,
  HomeOutlined,
  UploadOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import instance from "../../api/axiosConfig";
import authApi from "../../api/authApi";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import AddressList from "../../components/client/address/AddressList";
import orderApi from "../../api/orderApi";
import statusApi from "./../../api/statusApi";
import ReturnList from "../../components/client/ReturnList";
import DefaultAvatar from "../../assets/images/avatarDefault.jpg";
import { formatCurrency } from "../../utils/formatCurency";

function UserProfile() {
  const [user, setUser] = useState(null);
  const [avatarFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [phoneError, setPhoneError] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10, // Số lượng item mỗi trang
    total: 0, // Tổng số item
  });
  // Regex cho số điện thoại: Chỉ cho phép số, +, khoảng trắng, dấu gạch ngang
  const phoneRegex = /^\+?[0-9\s-]{0,22}$/;

  const [hasChanges, setHasChanges] = useState(false);

  const [orders, setOrders] = useState([]);
  const [orderStatuses, setOrderStatuses] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("Tất cả");

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const fetchUser = async () => {
    // Kiểm tra token trước khi gọi API
    const token = localStorage.getItem("token");

    if (!token) {
      console.log("Không có token, không gọi API");
      return; // Nếu không có token thì không gọi API
    }

    try {
      const response = await authApi.getProfile();
      // console.log("response: ",response);
      // console.log("response.user: ",response.user);
      if (response.data?.user) {
        setUser(response.data.user);
        localStorage.setItem("user", JSON.stringify(response.data.user));
      } else {
        console.log("ĐM lỗi rồi");
      }
    } catch (error) {
      console.log(error);
      console.error("Lỗi lấy user từ API:", error.response?.message);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser)); // Nếu đã có user trong localStorage thì cập nhật trực tiếp
    } else {
      fetchUser(); // Nếu không có user trong localStorage, gọi API để lấy dữ liệu
    }
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      if (!value) {
        setPhoneError("Số điện thoại không được để trống");
      } else if (!phoneRegex.test(value)) {
        setPhoneError(
          "Số điện thoại chỉ được chứa số, dấu +, khoảng trắng hoặc dấu -"
        );
      } else if (value.length > 22) {
        setPhoneError("Số điện thoại không được vượt quá 22 ký tự");
      } else {
        setPhoneError("");
      }
    }

    setUser({ ...user, [name]: value });
    setHasChanges(true); // Đánh dấu có thay đổi
  };

  // Kiểm tra file upload
  const beforeUpload = (file) => {
    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      message.error("Only image files are allowed!");
      return false;
    }
    setImageFile(file);
    return false; // Ngăn upload tự động
  };

  const handleUploadChange = ({ fileList }) => {
    setFileList(fileList);
    if (fileList.length > 0 && fileList[0].originFileObj) {
      const file = fileList[0].originFileObj;
      setImageFile(file);
      const previewURL = URL.createObjectURL(file);
      setPreviewImage(previewURL);
      setHasChanges(true); // Đánh dấu có thay đổi khi upload ảnh
    } else {
      setPreviewImage(null);
      setImageFile(null);
      setHasChanges(false); // Nếu xóa ảnh, có thể đặt lại tùy theo yêu cầu
    }
  };

  const handleSaveProfile = async () => {
    if (phoneError) {
      message.error(phoneError);
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", user.name);
      // Chỉ gửi phone nếu nó đã thay đổi so với giá trị ban đầu
      const storedUser = JSON.parse(localStorage.getItem("user")) || {};
      if (user.phone !== storedUser.phone) {
        formData.append("phone", user.phone);
      }
      formData.append("gender", user.gender);
      formData.append("birthday", user.birthday);

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      formData.append("_method", "PUT");

      const response = await authApi.updateProfile(formData);

      if (response) {
        message.success("Cập nhật thành công!");
        await fetchUser();
        setPreviewImage(null);
        setImageFile(null);
        setFileList([]);
        setHasChanges(false); // Đặt lại trạng thái thay đổi
        setPhoneError("");
      }
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      const errorMessage =
        error.response?.data?.message || "Cập nhật thất bại. Vui lòng thử lại!";
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setPreviewImage(null);
    setImageFile(null);
    setFileList([]);
    setHasChanges(false); // Đặt lại trạng thái thay đổi

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      fetchUser();
    }
  };

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault(); // Ngăn form gửi request GET mặc định
    setLoading(true);

    try {
      // 1. Tạo FormData và thêm các trường
      const formData = new FormData();

      formData.append("current_password", passwordData.current_password);
      formData.append("password", passwordData.password);
      formData.append(
        "password_confirmation",
        passwordData.password_confirmation
      );

      // Ghi đè phương thức PUT + gọi Api
      formData.append("_method", "PUT");

      const response = await authApi.changePassword(formData);

      if (response) {
        message.success("Cập nhật thành công");
      } else {
        message.error("Cập nhật thất bại");
      }

      navigate("/user/profile");
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      const errorMessage =
        error.response?.data?.message || "Cập nhật thất bại. Vuiật thử lại!";
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const res = await statusApi.getAllNoPaging();
        // Kiểm tra kỹ hơn cấu trúc response
        if (res.data && Array.isArray(res.data.statuses)) {
          const statuses = res.data.statuses;
          const statusNames = statuses
            .map((status) => status?.name)
            .filter((name) => name && name.trim() !== "");
          setOrderStatuses(["Tất cả", ...statusNames]);
        } else {
          console.log(
            "Invalid statuses data format - Missing statuses array",
            res
          );
          setOrderStatuses(["Tất cả"]);
        }
      } catch (err) {
        console.error("Lỗi lấy danh sách trạng thái:", err);
        setOrderStatuses(["Tất cả"]);
      }
    };

    fetchStatuses();
  }, []);

  const fetchOrders = async (page = 1, pageSize = 10) => {
    try {
      let res = await orderApi.getAll(page, pageSize, `&user_id=${user?.id}`);
      console.log(res);
      // Corrected condition - check res.success and res.data.orders
      if (res?.success && res.data?.orders) {
        const ordersData = res.data.orders;

        setPagination((prev) => ({
          ...prev,
          total: res.data.total || 0,
          current: page,
          pageSize: pageSize,
        }));
        const formattedOrders = ordersData.map((order) => {
          // Status handling remains the same
          let statusName = "Unknown";
          let statusId = null;

          if (order.status) {
            if (Array.isArray(order.status)) {
              statusName = order.status[0]?.name || "Unknown";
              statusId = order.status[0]?.id;
            } else if (typeof order.status === "object") {
              statusName = order.status.name || "Unknown";
              statusId = order.status.id;
            }
          }

          return {
            id: order.id,
            name: order.tracking_number,
            date: new Date(order.created_at).toLocaleDateString("vi-VN"),
            price: order.total_price,
            status: statusName,
            status_id: statusId,
            product_count: order.product_count,
          };
        });

        // console.log("Formatted orders:", formattedOrders);
        setOrders(formattedOrders);
      } else {
        console.log("No orders data or invalid format", res);
        setOrders([]);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      message.error("Lỗi lấy danh sách đơn hàng");
      setOrders([]);
    }
  };
  useEffect(() => {
    if (user?.id) {
      fetchOrders(pagination.current, pagination.pageSize);
    }
  }, [user?.id, selectedStatus, pagination.current]);

  const filteredOrders =
    selectedStatus === "Tất cả"
      ? orders
      : orders.filter((order) => order.status === selectedStatus);

  const notifications = [
    { id: 1, title: "Đơn hàng đã được giao", date: "2025-01-10" },
    {
      id: 2,
      title: "Mật khẩu đã được thay đổi thành công",
      date: "2025-01-08",
    },
  ];

  const [selectedMenu, setSelectedMenu] = useState("profile");

  // const [showModal, setShowModal] = useState(false);

  const renderContent = () => {
    switch (selectedMenu) {
      case "profile":
        return (
          <div className="p-6">
            <h2 className="text-xl font-normal mb-1">Thông tin cá nhân</h2>
            <p className="!mb-4 text-sm">
              Quản lý thông tin cá nhân để bảo mật tài khoản
            </p>
            <form className="space-y-4 grid grid-cols-6">
              <div className="col-span-4 flex flex-col gap-4">
                <div className="flex flex-col">
                  <label className="text-sm mb-1 text-gray-500">Email</label>
                  <Input
                    name="email"
                    value={user?.email}
                    // onChange={handleProfileChange}
                    disabled
                    className="rounded-md"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-sm mb-1 text-gray-500">Tên</label>
                  <Input
                    name="name" // Thêm name cho các field
                    value={user?.name} // Sử dụng value từ state
                    onChange={handleProfileChange} // Gán hàm handleProfileChange
                    placeholder="Nhập tên của bạn"
                    className="rounded-md"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-sm mb-1 text-gray-500">
                    Số điện thoại
                  </label>
                  <Input
                    name="phone"
                    value={user?.phone}
                    onChange={handleProfileChange}
                    placeholder="Nhập số điện thoại"
                    className="rounded-md"
                  />
                  {phoneError && (
                    <p className="text-red-500 text-xs mt-1">{phoneError}</p>
                  )}
                </div>
                <Radio.Group
                  name="gender"
                  value={user?.gender}
                  onChange={handleProfileChange} // Sử dụng handleProfileChange
                >
                  <Radio value="male">Nam</Radio>
                  <Radio value="female">Nữ</Radio>
                </Radio.Group>
                <div className="flex flex-col">
                  <label className="text-sm mb-1 text-gray-500">
                    Ngày sinh
                  </label>
                  <Input
                    name="birthday"
                    value={user?.birthday}
                    onChange={handleProfileChange}
                    type="date"
                    className="rounded-md"
                  />
                </div>
                <div className="flex gap-4 mt-4">
                  <button
                    type="button"
                    className="w-full bg-red-500 py-2 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
                    onClick={handleSaveProfile}
                    disabled={loading || !hasChanges} // Vô hiệu hóa khi không có thay đổi hoặc đang tải
                  >
                    {loading ? "Đang lưu..." : "Lưu"}
                  </button>
                  {hasChanges && (
                    <button
                      type="button"
                      className="w-full bg-gray-300 py-2 text-black rounded-lg"
                      onClick={handleCancel}
                    >
                      Hủy
                    </button>
                  )}
                </div>
              </div>
              <div className="col-span-2 flex flex-col items-center space-y-4">
                <Avatar
                  size={120}
                  icon={<UserOutlined />}
                  src={
                    previewImage ||
                    (user?.avatar && user.avatar !== ""
                      ? user.avatar
                      : DefaultAvatar)
                  }
                  className="border border-gray-300 shadow-md"
                />
                <Upload
                  name="avatar"
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                  onChange={handleUploadChange}
                  maxCount={1}
                >
                  <Button
                    icon={<UploadOutlined />}
                    className="bg-red-500 text-white hover:!bg-red-600 hover:!border-none hover:!text-white"
                  >
                    Upload Avatar
                  </Button>
                </Upload>
              </div>
            </form>
          </div>
        );
      case "password":
        return (
          <div className="p-6">
            <h2 className="text-base font-medium mb-4">Đổi mật khẩu</h2>
            <form className="space-y-4 flex flex-col max-w-screen-sm">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-500 mb-2">
                  Mật khẩu cũ
                </label>
                <Input.Password
                  placeholder="Nhập mật khẩu cũ"
                  className="rounded-md"
                  name="current_password"
                  onChange={handlePasswordChange}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-500 mb-2">
                  Mật khẩu mới
                </label>
                <Input.Password
                  placeholder="Nhập mật khẩu mới"
                  className="rounded-md"
                  name="password"
                  onChange={handlePasswordChange}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-500 mb-2">
                  Xác nhận lại mật khẩu
                </label>
                <Input.Password
                  placeholder="Nhập lại mật khẩu mới"
                  className="rounded-md"
                  name="password_confirmation"
                  onChange={handlePasswordChange}
                />
              </div>
              <button
                type="button"
                className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                onClick={(e) => handleChangePassword(e)}
              >
                Đổi mật khẩu
              </button>
            </form>
          </div>
        );
      case "orders":
        return (
          <div className="p-6">
            {/* Danh sách trạng thái */}
            <div className="flex gap-4 mb-4 py-2 border-b-2 overflow-x-auto">
              {orderStatuses.map((status) => (
                <p
                  key={status}
                  className={`text-base font-medium cursor-pointer whitespace-nowrap ${
                    selectedStatus === status
                      ? "text-red-500 font-semibold"
                      : "hover:text-red-500"
                  }`}
                  onClick={() => setSelectedStatus(status)}
                >
                  {status}
                </p>
              ))}
            </div>

            {/* Danh sách đơn hàng */}
            <div className="space-y-4">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <div key={order.id} className="border-b pb-4">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-1">
                        <p className="text-lg font-medium">{order.name}</p>
                        <p className="text-gray-500 text-sm">{order.date}</p>
                        <p className="text-base font-normal">
                          {order.product_count} sản phẩm
                        </p>
                      </div>
                      <div>
                        <p className="text-red-600 text-xl font-medium">
                          {formatCurrency(order.price)}
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between mt-3">
                      <div className="flex items-center">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            order.status_id === 1
                              ? "bg-blue-100 text-blue-800"
                              : order.status_id === 2
                              ? "bg-yellow-100 text-yellow-800"
                              : order.status_id === 3
                              ? "bg-orange-100 text-orange-800"
                              : order.status_id === 4
                              ? "bg-purple-100 text-purple-800"
                              : order.status_id === 5
                              ? "bg-red-100 text-red-800"
                              : order.status_id === 6
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <button
                        onClick={() => navigate(`/order-detail/${order.id}`)}
                        className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors"
                      >
                        Chi tiết
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 text-lg">
                    {orders.length === 0
                      ? "Bạn chưa có đơn hàng nào"
                      : `Không có đơn hàng nào với trạng thái "${selectedStatus}"`}
                  </p>
                </div>
              )}
            </div>
            {filteredOrders.length > 0 && (
              <div className="mt-6 flex justify-end">
                <Pagination
                  current={pagination.current}
                  pageSize={pagination.pageSize}
                  total={pagination.total}
                  onChange={(page, pageSize) => {
                    setPagination((prev) => ({ ...prev, current: page }));
                    // Nếu bạn muốn thay đổi số item mỗi trang
                    if (pageSize !== pagination.pageSize) {
                      setPagination((prev) => ({ ...prev, pageSize }));
                    }
                  }}
                  showSizeChanger
                  pageSizeOptions={["30", "40", "50", "60"]}
                />
              </div>
            )}
          </div>
        );
      case "notifications":
        return (
          <div className="p-6">
            <h2 className="text-base font-medium mb-4">Thông báo</h2>
            <div className="space-y-4 ">
              {notifications.map((notification) => (
                <div key={notification.id} className="border-b pb-2">
                  <p className="text-gray-700 text-sm font-medium">
                    {notification.title}
                  </p>
                  <p className="text-gray-500 text-sm">{notification.date}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case "address":
        return (
          <div>
            <AddressList />
          </div>
        );
      case "hoanTra":
        return <ReturnList />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-100">
      <div className="max-w-[1200px] mx-auto grid grid-cols-10 min-h-screen py-8">
        <div className="col-span-2 !border-none p-2">
          {/* lựa chọn */}
          <div className="h-full bg-gray-100 flex flex-col gap-2">
            <div
              className="flex items-center mb-2 gap-2 p-1 text-base text-gray-700 border-b-2 pb-2"
              onClick={() => setSelectedMenu("profile")}
            >
              <UserOutlined className="text-2xl text-gray-500 mr-2" />
              <div className="flex flex-col">
                <span className="font-semibold">{user?.name}</span>
                <span className="text-sm text-gray-500 hover:text-red-500">
                  Sửa hồ sơ
                </span>
              </div>
            </div>
            <div
              className="flex items-center gap-2 p-1 text-base text-gray-700"
              onClick={() => setSelectedMenu("password")}
            >
              <LockOutlined className="text-xl mr-2 text-orange-600" />
              <span className="text-sm font-medium hover:text-red-500">
                Đổi mật khẩu
              </span>
            </div>

            <div
              className="flex items-center gap-2 p-1 text-base text-gray-700"
              onClick={() => setSelectedMenu("orders")}
            >
              <ProfileOutlined className="text-xl mr-2 text-blue-600" />
              <span className="text-sm font-medium hover:text-red-500">
                Đơn mua
              </span>
            </div>

            <div
              className="flex items-center gap-2 p-1 text-base text-gray-700"
              onClick={() => setSelectedMenu("notifications")}
            >
              <BellOutlined className="text-xl mr-2 text-red-600" />
              <span className="text-sm font-medium hover:text-red-500">
                Thông báo
              </span>
            </div>

            <div
              className="flex items-center gap-2 p-1 text-base text-gray-700"
              onClick={() => setSelectedMenu("address")}
            >
              <HomeOutlined className="text-xl mr-2 text-yellow-600" />
              <span className="text-sm font-medium hover:text-red-500">
                Địa chỉ
              </span>
            </div>

            <div
              className="flex items-center gap-2 p-1 text-base text-gray-700"
              onClick={() => setSelectedMenu("hoanTra")}
            >
              <UndoOutlined className="text-xl mr-2 text-violet-600" />
              <span className="text-sm font-medium hover:text-red-500">
                Hoàn trả
              </span>
            </div>
          </div>
        </div>
        <div className="col-span-8 bg-white rounded-md">{renderContent()}</div>
      </div>
    </div>
  );
}

export default UserProfile;

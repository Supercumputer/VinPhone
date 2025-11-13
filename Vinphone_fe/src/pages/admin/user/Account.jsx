import { useState, useEffect } from "react";
import {
    Avatar,
    Button,
    Drawer,
    Form,
    Input,
    message,
    Upload,
    DatePicker,
    Select,
    Radio,
} from "antd";
import {
    UserOutlined,
    EditOutlined,
    LockOutlined,
    MailOutlined,
    PhoneOutlined,
    CameraOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import authApi from "./../../../api/authApi";
import Loading from "../../../components/client/Loading";
import DefaultAvatar from "../../../assets/images/avatarDefault.jpg";

const { Option } = Select;

const Account = () => {
    const { t } = useTranslation("admin");

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isPasswordOpen, setIsPasswordOpen] = useState(false);
    const [form] = Form.useForm();
    const [passwordForm] = Form.useForm();
    const [loading, setLoading] = useState(true);
    const [previewImage, setPreviewImage] = useState("");
    const [avatarFile, setAvatarFile] = useState(null);
    const [phoneError, setPhoneError] = useState("");
    const [hasChanges, setHasChanges] = useState(false);
    const [profile, setProfile] = useState({
        id: null,
        name: "",
        email: "",
        phone: "",
        gender: "",
        birthday: "",
        role: { display_name: "" },
        active: null,
        avatar: null,
        addresses: [],
    });

    const phoneRegex = /^\+?[0-9\s-]{0,22}$/;

    useEffect(() => {
        fetchUserProfile();

        // Cleanup object URLs khi component unmount
        return () => {
            if (previewImage) {
                URL.revokeObjectURL(previewImage);
            }
        };
    }, []);

    const fetchUserProfile = async () => {
        try {
            setLoading(true);
            const response = await authApi.getProfile();
            const userData = response.data.user;

            setProfile({
                id: userData.id,
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                gender: userData.gender,
                birthday: userData.birthday,
                role: userData.roles?.[0] || { display_name: "Chưa có vai trò" },
                active: userData.active,
                avatar: userData.avatar ? `${ userData.avatar }?${ Date.now() } ` : null,
                addresses: userData.addresses || [],
            });
        } catch (error) {
            message.error("Lỗi khi tải thông tin người dùng");
            console.error("Error fetching user profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const showEditDrawer = () => {
        form.setFieldsValue({
            name: profile.name,
            email: profile.email,
            phone: profile.phone,
            gender: profile.gender,
            birthday: profile.birthday ? dayjs(profile.birthday) : null,
        });
        setIsEditOpen(true);
        setHasChanges(false); // Reset trạng thái thay đổi khi mở form
    };

    const showPasswordDrawer = () => {
        passwordForm.resetFields();
        setIsPasswordOpen(true);
    };

    // Xử lý upload ảnh
    const beforeUpload = (file) => {
        const isImage = file.type.startsWith("image/");
        const isValidType = [
            "image/jpeg",
            "image/png",
            "image/jpg",
            "image/gif",
        ].includes(file.type);
        const isLt2M = file.size / 1024 / 1024 < 2; // 2MB limit

        if (!isImage || !isValidType) {
            message.error("You can only upload JPG/JPEG/PNG/GIF files!");
            return false;
        }

        if (!isLt2M) {
            message.error("Image must be smaller than 2MB!");
            return false;
        }

        setAvatarFile(file);
        return false;
    };

    const handleUploadChange = (info) => {
        if (info.file.status === "done" || info.file.originFileObj) {
            // Xóa URL object cũ nếu có
            if (previewImage) {
                URL.revokeObjectURL(previewImage);
            }

            const newPreviewUrl = URL.createObjectURL(info.file.originFileObj);
            setPreviewImage(newPreviewUrl);
            setAvatarFile(info.file.originFileObj);
            // Cập nhật ngay vào profile để hiển thị tức thì
            setProfile((prev) => ({
                ...prev,
                avatar: newPreviewUrl,
            }));
            setHasChanges(true); // Đánh dấu có thay đổi khi upload ảnh
        }
    };

    // Theo dõi thay đổi trong form
    const handleFormChange = () => {
        const values = form.getFieldsValue();
        const hasFormChanges =
            values.name !== profile.name ||
            values.email !== profile.email ||
            values.phone !== profile.phone ||
            values.gender !== profile.gender ||
            (values.birthday && values.birthday.format("YYYY-MM-DD") !== profile.birthday) ||
            avatarFile !== null;

        setHasChanges(hasFormChanges);
    };

    // Hủy thay đổi và reset form
    const handleCancel = () => {
        form.setFieldsValue({
            name: profile.name,
            email: profile.email,
            phone: profile.phone,
            gender: profile.gender,
            birthday: profile.birthday ? dayjs(profile.birthday) : null,
        });
        setPreviewImage("");
        setAvatarFile(null);
        setPhoneError("");
        setHasChanges(false);
    };

    // Cập nhật thông tin profile
    const handleEditSave = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            // Kiểm tra số điện thoại
            if (values.phone) {
                if (!phoneRegex.test(values.phone)) {
                    setPhoneError(
                        "Số điện thoại chỉ được chứa số, dấu +, khoảng trắng hoặc dấu -"
                    );
                    return;
                }
                if (values.phone.length > 22) {
                    setPhoneError("Số điện thoại không được vượt quá 22 ký tự");
                    return;
                }
            } else {
                setPhoneError("Số điện thoại không được để trống");
                return;
            }

            const formData = new FormData();
            formData.append("_method", "PUT");

            // Thêm avatar nếu có
            if (avatarFile) {
                formData.append("avatar", avatarFile);
            }

            // Chỉ gửi các trường đã thay đổi
            if (values.name !== profile.name) {
                formData.append("name", values.name);
            }
            if (values.email !== profile.email) {
                formData.append("email", values.email);
            }
            if (values.phone !== profile.phone) {
                formData.append("phone", values.phone);
            }
            if (values.gender !== profile.gender) {
                formData.append("gender", values.gender);
            }
            if (values.birthday && values.birthday.format("YYYY-MM-DD") !== profile.birthday) {
                formData.append("birthday", values.birthday.format("YYYY-MM-DD"));
            }

            // Gọi API cập nhật
            const response = await authApi.updateProfile(formData);

            // Cập nhật lại avatar từ response nếu có
            const updatedAvatar = response.data?.avatar
                ? `${ response.data.avatar }?${ Date.now() } `
                : profile.avatar;

            setProfile((prev) => ({
                ...prev,
                avatar: updatedAvatar,
                name: values.name,
                email: values.email,
                phone: values.phone,
                gender: values.gender,
                birthday: values.birthday
                    ? values.birthday.format("YYYY-MM-DD")
                    : prev.birthday,
            }));
            await fetchUserProfile();
            message.success("Cập nhật thông tin thành công");
            setIsEditOpen(false);
            setPreviewImage("");
            setAvatarFile(null);
            setPhoneError("");
            setHasChanges(false);
        } catch (error) {
            console.error("Error updating profile:", error);
            if (error.response?.data?.errors?.avatar) {
                message.error(error.response.data.errors.avatar[0]);
            } else {
                message.error(
                    error.response?.data?.message || "Cập nhật thông tin thất bại"
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // Đổi mật khẩu (giữ nguyên)
    const handlePasswordSave = async () => {
        try {
            const values = await passwordForm.validateFields();
            setLoading(true);

            const formData = new FormData();
            formData.append("_method", "PUT");

            formData.append("current_password", values.current_password);
            formData.append("password", values.new_password);
            formData.append(
                "password_confirmation",
                values.new_password_confirmation
            );

            const response = await authApi.changePassword(formData);
            await fetchUserProfile();
            message.success("Đổi mật khẩu thành công");
            setIsPasswordOpen(false);
        } catch (error) {
            console.error("Error changing password:", error);
            message.error(error.response?.data?.message || "Đổi mật khẩu thất bại");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <Loading fullscreen />;
    }

    return (
        <div className="min-h-screen grid grid-cols-8 gap-6">
            {/* Sidebar */}
            <div className="col-span-2 text-center bg-white dark:bg-[#2E3248] dark:text-white p-4 rounded-lg">
                <div className="flex flex-col justify-start gap-2">
                    <p className="text-sm text-left">
                        {t("account.hello")} {profile.role?.display_name}!
                    </p>
                    <div className="flex flex-col justify-center items-center">
                        {profile.avatar ? (
                            <img
                                src={`${ profile.avatar }?${ Date.now() } `}
                                alt="Avatar"
                                className="w-20 h-20 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex flex-col items-center">
                                <img
                                    src={DefaultAvatar}
                                    alt="Default Avatar"
                                    className="w-20 h-20 border rounded-full object-cover"
                                />
                                <span>{t("account.chuacoanhdd")}</span>
                            </div>
                        )}
                        <p className="text-gray-700 dark:text-white flex items-center gap-2 text-sm font-medium">
                            <MailOutlined /> {profile.email}
                        </p>
                        <p className="text-gray-700 dark:text-white flex items-center text-sm font-medium gap-2">
                            <PhoneOutlined /> {profile.phone || "Chưa có số điện thoại"}
                        </p>
                    </div>
                    <button className="mt-4" onClick={showEditDrawer}>
                        <div className="flex gap-2 text-sm font-semibold hover:text-red-600">
                            <EditOutlined />
                            <p>{t("account.capNhat")}</p>
                        </div>
                    </button>
                    <button onClick={showPasswordDrawer}>
                        <div className="flex gap-2 text-sm font-semibold hover:text-red-600">
                            <LockOutlined />
                            <p>{t("account.doiMk")}</p>
                        </div>
                    </button>
                </div>
            </div>

            {/* Main content */}
            <div className="col-span-6 bg-white dark:bg-[#2E3248] dark:text-white p-4 rounded-lg">
                <div className="border-2 rounded-md p-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-lg font-medium my-4">
                            {t("account.thongTinCn")}
                        </h1>
                        <p className="text-base p-2 bg-red-500 text-white rounded-md">
                            {profile.role?.display_name}
                        </p>
                    </div>
                    <div className="m-2 grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">
                                {t("account.hoTen")}
                            </label>
                            <p className="border-2 py-2 px-4 rounded-md">{profile.name}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">ID</label>
                            <p className="border-2 py-2 px-4 rounded-md">{profile.id}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">{t("us.email")}</label>
                            <p className="border-2 py-2 px-4 rounded-md">{profile.email}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">{t("us.phone")}</label>
                            <p className="border-2 py-2 px-4 rounded-md">
                                {profile.phone || "Chưa có số điện thoại"}
                            </p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">
                                {t("account.gioitinh")}
                            </label>
                            <p className="border-2 py-2 px-4 rounded-md">
                                {profile.gender === "male"
                                    ? t("account.nam")
                                    : profile.gender === "female"
                                        ? t("account.nu")
                                        : t("account.chuaxd")}
                            </p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">
                                {t("account.ngaysinh")}
                            </label>
                            <p className="border-2 py-2 px-4 rounded-md">
                                {profile.birthday
                                    ? dayjs(profile.birthday).format("DD/MM/YYYY")
                                    : t("account.chuacons")}
                            </p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">{t("vch.active")}</label>
                            <p className="border-2 py-2 px-4 rounded-md">
                                {profile.active === 1 ? t("da.danghd") : t("da.ngunghd")}
                            </p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">
                                {t("account.address")}
                            </label>
                            {profile.addresses && profile.addresses.length > 0 ? (
                                profile.addresses.map((address, index) => (
                                    <p key={index} className="border-2 py-2 px-4 rounded-md">
                                        {address.address_line1}, {address.city}, {address.state},{" "}
                                        {address.country}
                                    </p>
                                ))
                            ) : (
                                <p className="border-2 py-2 px-4 rounded-md">
                                    {t("account.chuacodc")}
                                </p>
                            )}
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-normal">{t("us.avatar")}</label>
                            <div className="border-2 py-2 px-4 rounded-md flex items-center gap-4">
                                {profile.avatar ? (
                                    <img
                                        src={profile.avatar}
                                        alt="Avatar"
                                        className="w-20 h-20 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <UserOutlined className="text-gray-400 text-2xl" />
                                        <span>{t("account.chuacoanhdd")}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Profile Drawer */}
            <Drawer
                className="w-[600px]"
                title={t("account.capNhat")}
                placement="right"
                onClose={() => {
                    setIsEditOpen(false);
                    setPreviewImage("");
                    setAvatarFile(null);
                    setPhoneError("");
                    setHasChanges(false);
                }}
                open={isEditOpen}
            >
                <Form form={form} layout="vertical" onValuesChange={handleFormChange}>
                    <Form.Item
                        name="avatar"
                        label={t("us.avatar")}
                        valuePropName="file GANList"
                        getValueFromEvent={(e) => {
                            if (Array.isArray(e)) return e;
                            return e?.fileList;
                        }}
                    >
                        <Upload
                            name="avatar"
                            listType="picture-card"
                            showUploadList={false}
                            beforeUpload={beforeUpload}
                            accept=".jpg,.jpeg,.png,.gif"
                            onChange={handleUploadChange}
                        >
                            {previewImage ? (
                                <img
                                    src={previewImage}
                                    alt="avatar"
                                    style={{ width: "100%" }}
                                />
                            ) : profile.avatar ? (
                                <img
                                    src={profile.avatar}
                                    alt="avatar"
                                    style={{ width: "100%" }}
                                />
                            ) : (
                                <div>
                                    <CameraOutlined />
                                    <div style={{ marginTop: 8 }}>Tải lên</div>
                                </div>
                            )}
                        </Upload>
                    </Form.Item>

                    <Form.Item
                        name="name"
                        label={t("us.yourName")}
                        rules={[{ required: true, message: t("us.requiredYourName") }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        label={t("us.yourEmail")}
                        rules={[
                            { required: true, message: t("us.requiredYourName") },
                            { type: "email", message: "Email không hợp lệ" },
                        ]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        name="phone"
                        label={t("us.phone")}
                        rules={[
                            { required: true, message: t("us.requiredPhone") },
                            {
                                pattern: phoneRegex,
                                message: t("us.invalidPhoneFormat", {
                                    defaultValue:
                                        "Số điện thoại chỉ được chứa số, dấu +, khoảng trắng hoặc dấu -",
                                }),
                            },
                            {
                                max: 22,
                                message: t("us.phoneMaxLength", {
                                    defaultValue: "Số điện thoại không được vượt quá 22 ký tự",
                                }),
                            },
                        ]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item name="gender" label={t("account.gioitinh")}>
                        <Radio.Group>
                            <Radio value="male">{t("account.nam")}</Radio>
                            <Radio value="female">{t("account.nu")}</Radio>
                            <Radio value="other">{t("account.chuaxd")}</Radio>
                        </Radio.Group>
                    </Form.Item>

                    <Form.Item name="birthday" label={t("account.ngaysinh")}>
                        <DatePicker style={{ width: "100%" }} />
                    </Form.Item>

                    <div className="flex gap-4">
                        <Button
                            type="primary"
                            className="mt-4 w-full"
                            onClick={handleEditSave}
                            loading={loading}
                            disabled={!hasChanges || loading}
                        >
                            {t("vch.submit")}
                        </Button>
                        {hasChanges && (
                            <Button
                                className="mt-4 w-full"
                                onClick={handleCancel}
                            >
                                {t("vch.cancel")}
                            </Button>
                        )}
                    </div>
                </Form>
            </Drawer>

            {/* Change Password Drawer */}
            <Drawer
                title={t("us.doimk")}
                placement="right"
                onClose={() => setIsPasswordOpen(false)}
                open={isPasswordOpen}
            >
                <Form form={passwordForm} layout="vertical">
                    <Form.Item
                        name="current_password"
                        label={t("us.matkhauht")}
                        rules={[{ required: true, message: t("us.vuilongnmkht") }]}
                    >
                        <Input.Password />
                    </Form.Item>

                    <Form.Item
                        name="new_password"
                        label={t("us.matkm")}
                        rules={[
                            { required: true, message: t("us.vuilongnhmkmoi") },
                            { min: 8, message: "Mật khẩu phải có ít nhất 8 ký tự" },
                        ]}
                    >
                        <Input.Password />
                    </Form.Item>

                    <Form.Item
                        name="new_password_confirmation"
                        label={t("us.xacnhanmkmoi")}
                        dependencies={["new_password"]}
                        rules={[
                            { required: true, message: t("us.vuilongxnmkm") },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue("new_password") === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error("Mật khẩu mới không khớp!"));
                                },
                            }),
                        ]}
                    >
                        <Input.Password />
                    </Form.Item>

                    <Button
                        type="primary"
                        className="mt-4 w-full"
                        onClick={handlePasswordSave}
                        loading={loading}
                    >
                        {t("us.doimk")}
                    </Button>
                </Form>
            </Drawer>
        </div>
    );
};

export default Account;
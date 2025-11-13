import { IonIcon } from "@ionic/react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Form, Switch, Table } from "antd";
import {
    menuOutline,
    notificationsOutline,
    chatboxOutline,
    logOutOutline,
    settingsOutline,
    contrastOutline,
} from "ionicons/icons";
import {
    UserOutlined,
    DownOutlined,
    MoonOutlined,
    SunOutlined,
    HomeOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
} from "@ant-design/icons";
import {
    Avatar,
    Badge,
    Space,
    Dropdown,
    Segmented,
    message,
    Modal,
    Checkbox,
    Button,
    Input,
} from "antd";
import { logoVinphone_4, quockyvietnam, quockyanh } from "../../assets/images";
import { useTranslation } from "react-i18next";
import { useState, useEffect, useMemo } from "react";
import instance from "../../api/axiosConfig";
import authApi from "../../api/authApi";
import Setting from "./Setting";
import settingApi from "../../api/settingApi";
import { setSettings } from "../../redux/setting";
import { useDispatch, useSelector } from "react-redux";
import DefaultAvatar from "../../assets/images/avatarDefault.jpg";
import Img from "../client/Img";

const baseURL = import.meta.env.VITE_APP_URL_API_V1;

function Header({ setOpen, open, setDarkLight, darkLight }) {
    const { i18n, t } = useTranslation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [languageValue, setLanguageValue] = useState(i18n.language || "vi");
    const [user, setUser] = useState(null);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [saveSettings, setSaveSettings] = useState([]);

    const { isAuthenticated, account } = useSelector((state) => state.auth);

    const dataSource = [
        {
            key: "1",
            name: t("tk.cdtoi"),
            value: "dark",
            active: true,
        },
        {
            key: "2",
            name: t("tk.ngonn"),
            value: "vi",
            active: false,
        },
        {
            key: "3",
            name: t("tk.hieuu"),
            value: "enabled",
            active: true,
        },
    ];

    const columns = [
        {
            title: "Key",
            dataIndex: "name",
            key: "name",
        },
        {
            title: "Value",
            dataIndex: "value",
            key: "value",
        },
        {
            title: "Active",
            dataIndex: "active",
            key: "active",
            render: (active) => <Switch defaultChecked={active} />,
        },
    ];

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    const parsedUser = JSON.parse(storedUser);
                    setUser(parsedUser);

                    // Gọi API lấy profile mới nhất
                    const response = await instance.get("/user/profile");
                    if (response && response.user) {
                        setUser(response.user);
                        localStorage.setItem("user", JSON.stringify(response.user));
                    }
                }
            } catch (error) {
                console.error("Lỗi khi lấy thông tin người dùng:", error);
            }
        };

        fetchUserData();
    }, []);

    const handleLogout = async () => {
        try {
            await authApi.logout();
            ["token", "user", "roles", "permissions", "expires_at"].forEach((item) =>
                localStorage.removeItem(item)
            );
            message.success("Đăng xuất thành công!");
            navigate("/login");
        } catch (error) {
            message.error("Đăng xuất thất bại!");
        }
    };

    const handleChangeLanguage = (lang) => {
        i18n.changeLanguage(lang);
        setLanguageValue(lang);
    };

    const showSettingsModal = () => {
        setIsSettingsModalOpen(true);
    };

    const handleSettingsOk = async () => {
        try {

            let res = await settingApi.updateSetting(saveSettings);

            if (res && res.success) {
                dispatch(setSettings(res.data))
                message.success("Cài đặt đã được lưu thành công!");
            } else {
                message.error("Lỗi khi lưu cài đặt!");
            }

        } catch (error) {
            message.error("Lỗi khi lưu cài đặt!");
        }
    };

    const handleSettingsCancel = () => {
        setIsSettingsModalOpen(false);
    };

    const userMenuItems = useMemo(
        () => [
            {
                label: (
                    <Link to="/admin/account" className="flex items-center gap-2">
                        <UserOutlined className="text-lg" />
                        <span>{t("tk.tttk")}</span>
                    </Link>
                ),
                key: "profile",
            },
            {
                label: (
                    <div className="flex items-center gap-2" onClick={showSettingsModal}>
                        <IonIcon icon={settingsOutline} className="text-lg" />
                        <span>{t("tk.cdat")}</span>
                    </div>
                ),
                key: "settings",
            },
            {
                label: (
                    <div className="flex items-center gap-2">
                        <IonIcon icon={contrastOutline} className="text-lg" />
                        <Segmented
                            shape="round"
                            value={darkLight}
                            onChange={setDarkLight}
                            options={[
                                { value: "light", icon: <SunOutlined /> },
                                { value: "dark", icon: <MoonOutlined /> },
                            ]}
                        />
                    </div>
                ),
                key: "darkmode",
            },
            { type: "divider" },
            {
                label: (
                    <Link to="/" className="flex items-center gap-2">
                        <HomeOutlined className="text-lg" />
                        <span>{t("tk.vehome")}</span>
                    </Link>
                ),
                key: "home",
            },
            { type: "divider" },
            {
                label: (
                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={handleLogout}
                    >
                        <IonIcon icon={logOutOutline} className="text-lg" />
                        <span>{t("tk.dangx")}</span>
                    </div>
                ),
                key: "logout",
            },
        ],
        [darkLight]
    );

    const languageOptions = [
        {
            label: (
                <div
                    className="flex items-center gap-2"
                    onClick={() => handleChangeLanguage("vi")}
                >
                    <img src={quockyvietnam} alt="Quốc kỳ Việt Nam" className="w-6 h-4" />
                    <span>{t("tk.vietn")}</span>
                </div>
            ),
            key: "vi",
        },
        {
            label: (
                <div
                    className="flex items-center gap-2"
                    onClick={() => handleChangeLanguage("en")}
                >
                    <img src={quockyanh} alt="Quốc kỳ Anh" className="w-6 h-4" />
                    <span>{t("tk.eng")}</span>
                </div>
            ),
            key: "en",
        },
    ];

    const resolveAvatar = (avatar) => {
        // console.log("Original avatar value:", avatar); // Debug giá trị avatar gốc
        if (avatar && (avatar.startsWith('http://') || avatar.startsWith('https://'))) {
            return avatar;
        } else if (avatar) {
            return `${baseURL}/storage/${avatar}`;
        }
        return null;
    };

    return (
        <>
            <div className="bg-white dark:bg-[#2E3248] dark:text-white h-16 flex items-center justify-between p-5 sticky top-0 z-50 shadow-sm">
                {/* 🔹 Nút mở Sidebar */}
                <div onClick={() => setOpen(!open)} className="cursor-pointer">
                    <IonIcon icon={menuOutline} size="large" />
                </div>

                {/* 🔹 Các biểu tượng & menu bên phải */}
                <div className="flex items-center gap-6">
                    <Badge count={1} size="small">
                        <IonIcon
                            icon={notificationsOutline}
                            className="text-2xl dark:text-white cursor-pointer"
                        />
                    </Badge>

                    <Badge count={1} size="small">
                        <IonIcon
                            icon={chatboxOutline}
                            className="text-2xl dark:text-white cursor-pointer"
                        />
                    </Badge>

                    {/* 🔹 Đổi ngôn ngữ */}
                    <Dropdown menu={{ items: languageOptions }} trigger={["click"]} arrow>
                        <img
                            className="w-10 h-7 rounded cursor-pointer"
                            src={languageValue === "vi" ? quockyvietnam : quockyanh}
                            alt="Language"
                        />
                    </Dropdown>

                    {/* 🔹 Thông tin tài khoản */}
                    <Dropdown
                        menu={{ items: userMenuItems }}
                        trigger={["click"]}
                        placement="bottomRight"
                        arrow
                    >
                        <div className="flex items-center gap-3 cursor-pointer">
                            {account && account?.user && (
                                <Img className="w-6 h-6 rounded-full object-cover" src={account?.user?.avatar} />
                                // <img
                                //     src={resolveAvatar(user.avatar)}
                                //     alt="Avatar"
                                //     className="w-6 h-6 rounded-full object-cover"
                                //     onError={(e) => {
                                //         console.log("Image load error:", user.avatar); // Debug nếu ảnh không tải được
                                //         e.target.src = "https://via.placeholder.com/24"; // Ảnh mặc định nếu lỗi
                                //     }}
                                // />
                            )}
                            <div className="hidden md:block">
                                <div className="font-semibold">
                                    {account?.user?.name || "Người dùng"}
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                    {account?.user?.email}
                                </div>
                            </div>
                        </div>
                    </Dropdown>
                </div>
            </div>

            {/* Modal Cài đặt */}
            <Modal
                title={<h1 className="text-2xl font-semibold">{t("tk.cdat")}</h1>}
                open={isSettingsModalOpen}
                onOk={handleSettingsOk}
                onCancel={handleSettingsCancel}
                footer={[
                    <Button key="back" onClick={handleSettingsCancel}>
                        {t("tk.dong")}
                    </Button>,
                    <Button key="submit" type="primary" onClick={handleSettingsOk}>
                        {t("tk.luutd")}
                    </Button>,
                ]}
                width={1000}
                bodyStyle={{
                    maxHeight: '400px', // Giới hạn chiều cao tối đa (70% chiều cao viewport)
                    overflowY: 'auto', // Kích hoạt thanh cuộn dọc
                }}
            >
                <div className="grid grid-cols-2 gap-5">

                    <div className="mb-2">
                        <h4 className="font-medium mb-2">{t("tk.cdgd")}</h4>
                        <Segmented
                            block
                            size="large"
                            value={darkLight}
                            onChange={setDarkLight}
                            options={[
                                { value: "light", icon: <SunOutlined />, label: t("tk.sang") },
                                { value: "dark", icon: <MoonOutlined />, label: t("tk.toi") },
                            ]}
                        />
                    </div>

                    <div className="mb-2">
                        <h4 className="font-medium mb-2">{t("tk.ngonn")}</h4>
                        <Segmented
                            block
                            size="large"
                            value={languageValue}
                            onChange={handleChangeLanguage}
                            options={[
                                {
                                    value: "vi",
                                    label: (
                                        <div className="flex items-center gap-2">
                                            <img src={quockyvietnam} alt="VN" className="w-5 h-3" />
                                            <span>{t("tk.vietn")}</span>
                                        </div>
                                    ),
                                },
                                {
                                    value: "en",
                                    label: (
                                        <div className="flex items-center gap-2">
                                            <img src={quockyanh} alt="EN" className="w-5 h-3" />
                                            <span>{t("tk.eng")}</span>
                                        </div>
                                    ),
                                },
                            ]}
                        />
                    </div>

                </div>
                <Setting setSaveSettings={setSaveSettings} />
            </Modal>
        </>
    );
}

export default Header;

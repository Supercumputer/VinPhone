import React, { useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { logoVinphone_2 } from "../../assets/images";
import {
    Avatar,
    Badge,
    Input,
    AutoComplete,
    Dropdown,
    Segmented,
    message,
    Button,
    Empty,
    Menu,
} from "antd";
import {
    UserOutlined,
    ShoppingCartOutlined,
    HeartOutlined,
    SearchOutlined,
    SettingOutlined,
    DashboardOutlined,
    CloseCircleOutlined,
    FileTextOutlined,
    CheckCircleOutlined,
    SwapOutlined,
    CarOutlined,
    PhoneOutlined,
} from "@ant-design/icons";
import {
    menuOutline,
    chevronForwardOutline,
    logOutOutline,
    settingsOutline,
    contrastOutline,
    search,
} from "ionicons/icons";
import { IonIcon } from "@ionic/react";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import instance from "../../api/axiosConfig";
import authApi from "../../api/authApi";
import BannerHeader from "./banner/BannerHearder";
import { CustomTooltip } from "../shared";
import SearchItem from "./SearchItem";
import { useDebounce } from "../../hooks/shared";
import { useSelector, useDispatch } from "react-redux";
import { setFilterValues } from "../../redux/filterProduct";
import productApi from "../../api/productApi";
import { historySearch } from "../../utils/historySearch";
import HistoryItem from "./HistoryItem";
import Swal from "sweetalert2";
import cartApi from "../../api/cartApi";
import { setIsChangCart } from "../../redux/carts";
import { persistor } from "../../redux/store";
import { logout } from "../../redux/auth";
import DefaultAvatar from "../../assets/images/avatarDefault.jpg";
import Img from "./Img";

function Header() {
    const inputRef = useRef(null);

    const dispatch = useDispatch();

    const { carts } = useSelector((state) => state.carts);

    const { isAuthenticated, account } = useSelector((state) => state.auth);

    const { totalFavorites } = useSelector((state) => state.favorites);

    const [dataSearch, setDataSearch] = useState([]);

    const { settings } = useSelector((state) => state.setting);

    useEffect(() => {
        const text = "Nhập vào tên sản phẩm mà bạn cần tìm ...";
        let currentIndex = 0;

        const interval = setInterval(() => {
            if (inputRef.current) {
                inputRef.current.placeholder = text.substring(0, currentIndex + 1);
                currentIndex = currentIndex < text.length ? currentIndex + 1 : 0; // Lặp lại từ đầu
            }
        }, 200);

        return () => clearInterval(interval); // Dọn dẹp interval khi component unmount
    }, []);

    const [searchValue, setSearchValue] = useState("");

    const [history, setHistory] = useState(historySearch("getAll"));

    const handlerDeleteHistory = (index) => {
        historySearch("removeByIndex", null, index);
        setHistory(historySearch("getAll"));
    };

    const handlerDeleteHistoryAll = () => {
        historySearch("removeAll");
        setHistory([]);
    };

    const debouncedSearchValue = useDebounce(searchValue, 500);

    const fetchProducts = async (searchFilter) => {
        try {
            let res = await productApi.getProductFilter({ params: searchFilter });

            if (res && res.success) {
                console.log(res.data);
                setDataSearch(res.data.products);
            }
        } catch (error) {
            message.error("Đã xảy ra lỗi, vui lòng thử lại sau");
        }
    };

    useEffect(() => {
        if (!debouncedSearchValue) {
            return;
        }

        fetchProducts({ search: debouncedSearchValue, pageSize: 5 });
    }, [debouncedSearchValue]);

    const [categories, setCategories] = useState([]);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    const handlerNavigate = (path) => {
        dispatch(
            setFilterValues({
                search: debouncedSearchValue,
            })
        );
        historySearch("add", debouncedSearchValue);
        setHistory(historySearch("getAll"));
        setSearchValue("");
        navigate(path);
    };

    const userRoles = JSON.parse(localStorage.getItem("roles") || "[]");
    const isAdminOrManager = !userRoles.includes("user");

    const { banners } = useSelector((state) => state.banner);
    const fetchUser = async () => {
        // Kiểm tra token trước khi gọi API
        const token = localStorage.getItem("token");

        if (!token) {
            console.log("Không có token, không gọi API");
            return; // Nếu không có token thì không gọi API
        }

        try {
            const response = await authApi.getProfile();
            // console.log(response)
            if (response.data?.user) {
                setUser(response.data.user);
                localStorage.setItem("user", JSON.stringify(response.data.user));
            } else {
                console.log("ĐM lỗi tiếp");
            }
        } catch (error) {
            // console.error("Lỗi lấy user từ API:", error.response?.data?.message || error.message);
            message.error("Không thể tải thông tin người dùng");
        }
    };

    const callApiMergeCart = async (data) => {
        try {
            const res = await cartApi.merCarts(data);

            if (res && res.success) {
                dispatch(setIsChangCart());
                localStorage.removeItem("carts");
                Swal.fire({
                    title: "Congratulations!",
                    text: "Đồng bộ giỏ hàng thành công.",
                    icon: "success",
                });
            } else {
                Swal.fire({
                    title: "Error!",
                    text: "Đồng bộ giỏ hàng thất bại.",
                    icon: "error",
                });
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        const checkCart = JSON.parse(localStorage.getItem("carts") || "[]");
        if (
            isAuthenticated &&
            Object.keys(account).length > 0 &&
            checkCart?.length > 0
        ) {
            Swal.fire({
                title: "Are you sure?",
                text: "Bạn có muốn đồng bộ giỏ hàng không",
                icon: "question",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Yes, Merge it!",
            }).then(async (result) => {
                if (result.isConfirmed) {
                    await callApiMergeCart({
                        user_id: account?.user?.id,
                        carts: JSON.parse(localStorage.getItem("carts")),
                    });
                }
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            setUser(JSON.parse(storedUser)); // Lấy user từ Local Storage trước
        }

        fetchUser(); // Sau đó gọi API để cập nhật
    }, []);

    const handleLogout = async () => {
        try {
            await authApi.logout();
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("roles");
            localStorage.removeItem("permissions");
            localStorage.removeItem("expires_at");
            dispatch(logout());
            persistor.purge(); // Xóa cache của Redux Persist

            message.success("Đăng xuất thành công!");
            setUser(null);

            navigate("/");
        } catch (error) {
            message.error("Lỗi khi đăng xuất!");
        }
    };

    const menu = [
        {
            label: (
                <div className="flex items-center gap-2">
                    <Link to="/login" className="block text-sm">
                        Đăng nhập
                    </Link>
                </div>
            ),
            key: "profile",
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <Link to="/register" className="block text-sm">
                        Đăng ký
                    </Link>
                </div>
            ),
            key: "search",
        },
        {
            label: (
                <Link to="/search-order" className="block text-sm">
                    Tra cứu đơn hàng
                </Link>
            ),
            key: "settings",
        },
    ];

    // Menu dropdown khi user đã đăng nhập
    const menuItems = [
        {
            label: (
                <div className="flex items-center gap-2">
                    <UserOutlined className="text-lg" />
                    <Link to="/user/profile">
                        <span>Thông tin tài khoản</span>
                    </Link>
                </div>
            ),
            key: "profile",
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <FileTextOutlined className="text-lg" />
                    <Link to="/search-order">
                        <span>Tra cứu đơn hàng</span>
                    </Link>
                </div>
            ),
            key: "search",
        }
    ];

    // Thêm Trang quản trị nếu là Admin hoặc Manager
    if (isAdminOrManager) {
        menuItems.push({
            label: (
                <Link to="/admin/dashboard">
                    <div className="flex items-center gap-2">
                        <DashboardOutlined className="text-lg" />
                        <span>Trang quản trị</span>
                    </div>
                </Link>
            ),
            key: "admin",
        });
    }

    // Thêm đường kẻ ngăn cách
    menuItems.push({ type: "divider" });

    // Thêm nút Đăng xuất
    menuItems.push({
        label: (
            <div className="flex items-center gap-2">
                <IonIcon icon={logOutOutline} className="text-lg" />
                <span>
                    <button onClick={handleLogout}>Đăng xuất</button>
                </span>
            </div>
        ),
        key: "logout",
    });

    // const resolveAvatar = (avatar) => {
    //     console.log("Original avatar value:", avatar); // Debug giá trị avatar gốc
    //     if (avatar && (avatar.startsWith('http://') || avatar.startsWith('https://'))) {
    //         return avatar;
    //     } else if (avatar) {
    //         return `${apiUrl}/storage/${avatar}`;
    //     }
    //     // Trả về ảnh mặc định nếu avatar không hợp lệ
    //     return 'https://via.placeholder.com/50?text=User'; // Ảnh mặc định
    // };

    // Gán menu vào Dropdown
    const userMenu = (
        <Dropdown
            menu={{ items: menuItems }}
            placement="bottomRight"
            arrow
            trigger={["click"]}
        >
            <div className="flex flex-col items-center gap-1 hover:bg-[#C90019] p-2 rounded-md cursor-pointer">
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
                <span className="text-sm">{(account && account?.user) ? account?.user?.name : "Tài khoản"}</span>
            </div>
        </Dropdown>
    );

    const notUser = (
        <Dropdown
            menu={{ items: menu }}
            placement="bottomRight"
            arrow
            trigger={["click"]}
        >
            <div className="flex flex-col items-center gap-1 hover:bg-[#C90019] p-2 rounded-md cursor-pointer">
                <Avatar size="small" icon={<UserOutlined />} />
                <span className="text-sm">Tài khoản</span>
            </div>
        </Dropdown>
    );

    useEffect(() => {
        (async () => {
            try {
                let res = await instance.get("/categories/menus");

                if (res && res.success) {
                    setCategories(res.data);
                }
            } catch (error) {
                message.error("Lỗi lấy dữ liệu danh mục sản phẩm!");
            }
        })();
    }, []);

    const renderSubCategories = (subCategories) => {

        return subCategories.map((subCategory) => (
            <li
                key={subCategory.id}
                className="relative px-3 py-2 block hover:bg-gray-100 transition-colors"
            >
                <Link
                    to={`/shop/${subCategory.slug}`}
                    className="text-gray-800 hover:text-[#C90019] flex items-center justify-between"
                >
                    <div className="flex items-center gap-2">
                        <img src={subCategory.image || ""} width={30} height={30} alt="" />
                        <span>{subCategory.categoryName}</span>
                    </div>
                    {subCategory.children && subCategory.children.length > 0 && (
                        <IonIcon icon={chevronForwardOutline} />
                    )}
                </Link>
                <ul className="menu absolute left-[225px] top-0 flex-col hidden bg-white shadow-lg rounded-sm z-20 w-56">
                    {subCategory.children &&
                        subCategory.children.length > 0 &&
                        renderSubCategories(subCategory.children, true)}
                </ul>
            </li>
        ));
    };

    return (
        <header className="shadow-md bg-white sticky top-0 z-40">
            <div className="bg-[#FDD342] h-[40px]">
                {banners.banner_header ? (
                    <BannerHeader banners={banners.banner_header} />
                ) : (
                    // <img
                    //     src="https://file.hstatic.net/200000722513/file/thang_01.2025_banner_fdd342_7e2d8072d2364412b57df4f96c4937a5.jpg"
                    //     className="max-w-[1200px] w-full h-full object-cover mx-auto"
                    //     alt=""
                    // />

                    <div className="max-w-[1200px] w-full h-full mx-auto flex items-center justify-between font-semibold text-[15px] text-[#C90019]">
                        <div className="flex items-center gap-2"><CheckCircleOutlined /><span>SẢN PHẨM CHÍNH HÃNG</span></div>
                        <div className="flex items-center gap-2"><SwapOutlined /><span>CAM KẾT LỖI ĐỔI LIỀN (*)</span></div>
                        <div className="flex items-center gap-2"><PhoneOutlined /><span>HOTLINE {`${settings?.phone_store || ""}`}</span></div>
                        <div className="flex items-center gap-2"><CarOutlined /><span>MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC</span></div>
                    </div>
                )}
            </div>

            <div className="bg-[#D70018] ">
                <div className="max-w-[1200px] mx-auto flex justify-between items-center py-2">
                    <Link to="/">
                        <img src={logoVinphone_2} alt="Vinphone Logo" className="h-12" />
                    </Link>

                    <CustomTooltip
                        placement="bottom"
                        interactive={true}
                        content={
                            <>
                                {dataSearch &&
                                    debouncedSearchValue.trim() &&
                                    dataSearch.length > 0 ? (
                                    <div className="w-[500px] p-4 bg-white rounded-md shadow-md">
                                        {dataSearch.map((item, index) => (
                                            <SearchItem key={index} item={item} />
                                        ))}

                                        {dataSearch.length >= 5 && (
                                            <div className="flex justify-center mt-4">
                                                <Button
                                                    type="link"
                                                    onClick={() =>
                                                        handlerNavigate(
                                                            `/shop?search=${debouncedSearchValue}`
                                                        )
                                                    }
                                                >
                                                    Xem tất cả
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                ) : history.length > 0 ? (
                                    <div className="w-[500px] p-4 bg-white rounded-md shadow-md">
                                        <div className="flex items-center justify-between">
                                            <h5 className="text-lg font-semibold">
                                                Lịch sử tìm kiếm
                                            </h5>
                                            <span
                                                className="text-[#C90019] cursor-pointer"
                                                type="link"
                                                onClick={handlerDeleteHistoryAll}
                                            >
                                                Xoá tất cả
                                            </span>
                                        </div>
                                        {history.map((item, index) => (
                                            <HistoryItem
                                                key={index}
                                                item={item}
                                                index={index}
                                                setSearchValue={setSearchValue}
                                                handlerDeleteHistory={handlerDeleteHistory}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="w-[500px] p-4 bg-white rounded-md shadow-md">
                                        <Empty />
                                    </div>
                                )}
                            </>
                        }
                    >
                        <div className="border border-gray-200 bg-[#fff] rounded-md flex items-center gap-2 overflow-hidden">
                            <div className="flex items-center justify-between gap-2 w-[400px]">
                                <input
                                    ref={inputRef} // Gắn ref vào input
                                    type="text"
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    className="flex-1 px-3 border-none outline-none"
                                />
                                {searchValue && (
                                    <CloseCircleOutlined
                                        className="text-gray-500 cursor-pointer"
                                        onClick={() => setSearchValue("")}
                                    />
                                )}
                            </div>
                            <button
                                className="text-white py-2 px-4 bg-[#D70018] rounded-md"
                                onClick={() =>
                                    handlerNavigate(`/shop?search=${debouncedSearchValue}`)
                                }
                            >
                                <SearchOutlined className="text-white" />
                            </button>
                        </div>
                    </CustomTooltip>

                    <div className="flex items-center gap-2 text-[#fff]">
                        <Link
                            to="/yeu-thich"
                            className="flex flex-col items-center gap-1 hover:bg-[#C90019] p-2 rounded-md cursor-pointer"
                        >
                            <Badge count={totalFavorites} size="small">
                                <Avatar
                                    size="small"
                                    shape="circle"
                                    icon={<HeartOutlined />}
                                    className="cursor-pointer"
                                />
                            </Badge>
                            <span className="text-sm">Yêu thích</span>
                        </Link>
                        <Link
                            to="/cart"
                            className="flex flex-col items-center gap-1 hover:bg-[#C90019] p-2 rounded-md cursor-pointer"
                        >
                            <Badge
                                count={carts && carts.length ? carts.length : 0}
                                size="small"
                            >
                                <Avatar
                                    size="small"
                                    shape="circle"
                                    icon={<ShoppingCartOutlined />}
                                    className="cursor-pointer"
                                />
                            </Badge>
                            <span className="text-sm">Giỏ hàng</span>
                        </Link>

                        {/* Nếu đã đăng nhập, hiển thị dropdown tài khoản */}
                        {user
                            ? userMenu
                            : // Nếu chưa đăng nhập, hiển thị nút Đăng nhập / Đăng ký
                            notUser}
                    </div>
                </div>
            </div>

            <div className="bg-[#fff]">
                <div className="max-w-[1200px] mx-auto flex justify-between items-center">
                    <nav>
                        <ul className="flex space-x-8 font-medium text-gray-700">
                            <li className="hover:text-[#C90019] cursor-pointer transition-colors py-1">
                                <Link to="/">Trang chủ</Link>
                            </li>
                            {categories.map((category) => (
                                <li
                                    key={category.id}
                                    className="relative border-b-2 border-transparent hover:border-[#C90019] transition-colors py-1"
                                >
                                    <NavLink
                                        to={`/shop/${category.slug}`}
                                        className="hover:text-[#C90019] flex items-center transition-colors"
                                    >
                                        <span>{category.categoryName}</span>
                                    </NavLink>

                                    <ul className="menu absolute left-0 top-[35px] hidden flex-col bg-[#fff] shadow-lg rounded-sm z-20 w-56">
                                        {category.children &&
                                            category.children.length > 0 &&
                                            renderSubCategories(category.children)}
                                    </ul>
                                </li>
                            ))}

                            <li className="hover:text-[#C90019] cursor-pointer transition-colors py-1">
                                <Link to="/dich-vu">Dịch vụ</Link>
                            </li>
                            <li className="hover:text-[#C90019] cursor-pointer transition-colors py-1">
                                <Link to="/tin-tuc">Tin tức</Link>
                            </li>
                            <li className="hover:text-[#C90019] cursor-pointer transition-colors py-1">
                                <Link to="/gioi-thieu">Giới thiệu</Link>
                            </li>
                        </ul>
                    </nav>
                    {settings && settings.phone_store && (
                        <div className="">
                            <p>
                                <span>Hotline:</span>{" "}
                                <span className="font-semibold text-[#C90019]">{settings.phone_store}</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;

import { useRoutes } from "react-router-dom";
import {
    Login,
    Register,
    ForgotPassword,
    ResetPassword,
} from "./pages/client/auth";
import {
    Home,
    News,
    NotFoundPage,
    ShopPageSearch,
    ThankYou,
} from "./pages/client";
import "./App.css";
import DetailProduct from "./pages/client/DetailProduct";
import LookUpOrders from "./pages/client/LookUpOders";
import UserProfile from "./pages/client/UserProfile";
import ClientLayout from "./layouts/client/DefaultLayout";
import AdminLayout from "./layouts/admin/DefaultLayout";
import { Cart } from "./pages/client/Cart";
import ShopPage from "./pages/client/ShopPage";
import { ForbiddenPage } from "./components/client/ForbiddenPage";
import {
    CreateProduct,
    EditProduct,
    ListProduct,
    ProductReviews,
    ProductReviewsDetail,
    TrashProduct,
    TrashProductVariant,
} from "./pages/admin/product";
import LoginPage from "./pages/client/LoginPage";
import { TrashCategory, ListCategory } from "./pages/admin/category";
import ListVoucher from "./pages/admin/voucher/ListVoucher";
import { TrashBrand, ListBrand } from "./pages/admin/brand";
import { Account, ListUser, DetailUser } from "./pages/admin/user";
import { RolePermission } from "./pages/admin/role";
import {
    Attribute,
    AttributeValue,
    TrashAttribute,
    TrashAttributeValue,
} from "./pages/admin/Attributes";
import { ListBanner, TrashBanner } from "./pages/admin/banner";
import ListPostCategory from "./pages/admin/postCategory/ListPostCategory";
import TrashPostCategory from "./pages/admin/postCategory/TrashPostCategory";
import Dashboard from "./pages/admin/Dasboash";
import NewsPage from "./pages/client/NewsPage";
import NewsDetailPage from "./pages/client/NewsDetailPage";
import AboutPage from "./pages/client/AboutPage";
import TrashVoucher from "./pages/admin/voucher/TrashVoucher";
import ServicePage from "./pages/client/ServicePage";
import FavoritePage from "./pages/client/FavoritePage";
import { ListOrder, OrderDetail } from "./pages/admin/orders";
import CheckoutPage from "./pages/client/CheckoutPage";
import { ListPost, PostDetail } from "./pages/admin/post";
import TrashPost from "./pages/admin/post/TrashPost";
import { ListStatus, TrashStatus } from "./pages/admin/status";
import ListTag from "./pages/admin/tag/ListTag";
import TrashTag from "./pages/admin/tag/TrashTag";
import OrderDetailPage from "./pages/client/OrderDetailPage";
import { message } from "antd";
import bannerApi from "./api/bannerApi";
import { useDispatch, useSelector } from "react-redux";
import { setbanner } from "./redux/banner";
import { setcarts } from "./redux/carts";
import { useEffect } from "react";
import PrivateRouter from "./components/client/PrivateRouter";
import ProductComparison from "./pages/client/ProductComparison";
import {
    Specification,
    SpecificationTrash,
} from "./pages/admin/Specifications";
import BannerPopup from "./components/client/banner/BannerPopup";
import cartApi from "./api/cartApi";
import { login, logout } from "./redux/auth";
import authApi from "./api/authApi";
import { ListSale, DetailSale, TrashSale } from "./pages/admin/sale";
import { persistor } from "./redux/store";
import AddressList from "./components/client/address/AddressList";
import AddressForm from "./components/client/address/AddressForm";
import AddressSelector from "./components/client/address/AddressSelector";
import OrderFeedback from "./pages/admin/orders/OrderFeedback";
import OrderDetailFeedback from "./pages/admin/orders/OrderDetailFeedback";
import ReturnDetail from "./components/client/ReturnDetail";
import settingApi from "./api/settingApi";
import { setSettings } from "./redux/setting";
import {
    StatisticalOrder,
    StatisticalProduct,
    StatisticalRevenue,
    StatisticalUser,
} from "./pages/admin/Statistical";
import { PusherProvider } from "./context/PusherContext";

export default function App() {
    const dispatch = useDispatch();
    const { banners } = useSelector((state) => state.banner);
    const { isChangCart } = useSelector((state) => state.carts);
    const { isAuthenticated, account } = useSelector((state) => state.auth);

    useEffect(() => {
        const checkTokenExpiration = () => {
            const expiration =
                localStorage.getItem("expires_at") ||
                sessionStorage.getItem("expires_at");

            if (!expiration) return;

            try {
                const expirationDate = new Date(expiration);
                const now = new Date();
                if (now > expirationDate) {
                    message.warning("Phiên đăng nhập đã hết hạn");
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    localStorage.removeItem("roles");
                    localStorage.removeItem("permissions");
                    localStorage.removeItem("expires_at");
                    persistor.purge();
                    window.location.href = "/login";
                }
            } catch (error) {
                console.error("Lỗi kiểm tra token:", error);
            }
        };

        checkTokenExpiration();
        const interval = setInterval(checkTokenExpiration, 3600000);
        return () => clearInterval(interval);
    }, []);

    const getUseLogin = async () => {
        try {
            let res = await authApi.getProfile();
            if (res && res.success) {
                dispatch(login(res.data));
            } else {
                dispatch(logout());
            }
        } catch (error) {
            message.error("Lỗi lấy thông tin người dùng");
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            getUseLogin();
        }
    }, [localStorage.getItem("token")]);

    const callApiGetBanner = async () => {
        try {
            const res = await bannerApi.getAllBannerActive();
            if (res && res.success) {
                dispatch(setbanner(res.data));
            }
        } catch (error) {
            message.error("Lỗi lấy dữ liệu banner");
        }
    };

    const callApiGetCart = async () => {
        try {
            if (isAuthenticated) {
                let res = await cartApi.getCartByUserId(account?.user?.id);

                if (res && res.success) {
                    let newCarts = res.data.map((item) => ({
                        product: item.product,
                        productVariant: item.product_variant,
                        quantity: item.quantity,
                        product_id: item.product.id,
                        product_variant_id: item?.product_variant?.id || null,
                    }));
                    dispatch(setcarts(newCarts));
                }
            } else {
                let carts = JSON.parse(localStorage.getItem("carts")) || [];
                let productIds = carts.map((item) => item.product_id);
                let variantIds = carts
                    .map((item) => item.product_variant_id)
                    .filter((id) => id !== null);

                if (productIds.length === 0) {
                    dispatch(setcarts([]));
                    return;
                }

                const res = await cartApi.getCartLocal(`?productIds=${productIds.join(",")}&variantIds=${variantIds.join(",")}`);

                console.log("res loccal", res);

                // if (res && res.success) {
                //     let updatedCarts = carts.map(item => {
                //         let product = res.data.products.find(p => p.id === item.product_id) || item.product;
                //         let productVariant = res.data.productVariants.find(v => v.id === item.product_variant_id) || null;

                //         let quantity = item.quantity;

                //         if (productVariant) {
                //             quantity = Math.min(quantity, productVariant.stock);
                //         } else if (product) {
                //             quantity = Math.min(quantity, product.stock);
                //         }

                //         return { ...item, product, productVariant, quantity };
                //     });

                //     if (JSON.stringify(updatedCarts) !== JSON.stringify(carts)) {
                //         localStorage.setItem("carts", JSON.stringify(updatedCarts));
                //     }

                //     dispatch(setcarts(updatedCarts));
                // }

                if (res && res.success) {
                    // ⚠️ Lọc chỉ giữ sản phẩm và biến thể đang hoạt động
                    const validProducts = res.data.products.filter(p => p.active === 1 && p.deleted_at === null);
                    const validVariants = res.data.productVariants.filter(v => v.active === 1 && v.deleted_at === null);

                    const updatedCarts = carts
                        .filter(item => {
                            const product = validProducts.find(p => p.id === item.product_id);
                            if (!product) return false;

                            if (item.product_variant_id) {
                                const variant = validVariants.find(v => v.id === item.product_variant_id);
                                if (!variant) return false;
                            }

                            return true;
                        })
                        .map(item => {
                            const product = validProducts.find(p => p.id === item.product_id);
                            const productVariant = item.product_variant_id
                                ? validVariants.find(v => v.id === item.product_variant_id)
                                : null;

                            let quantity = item.quantity;
                            if (productVariant) {
                                quantity = Math.min(quantity, productVariant.stock);
                            } else if (product) {
                                quantity = Math.min(quantity, product.stock);
                            }

                            return { ...item, product, productVariant, quantity };
                        });

                    if (JSON.stringify(updatedCarts) !== JSON.stringify(carts)) {
                        localStorage.setItem("carts", JSON.stringify(updatedCarts));
                    }

                    dispatch(setcarts(updatedCarts));
                }

            }
        } catch (error) {
            console.log(error.message);
        }
    };

    useEffect(() => {
        callApiGetBanner();
    }, []);

    useEffect(() => {
        (async () => {
            try {
                let res = await settingApi.setting();
                console.log(res);
                if (res && res.success) {
                    dispatch(setSettings(res.data));
                }
            } catch (error) {
                console.error("Lỗi lấy banner:", error);
            }
        })();
    }, []);

    useEffect(() => {
        callApiGetCart();
    }, [isChangCart, isAuthenticated]);

    const routerConfig = [
        {
            path: "",
            element: <ClientLayout />,
            children: [
                { path: "/", element: <Home /> },
                { path: "/user/profile", element: <UserProfile /> },
                { path: "/user/address", element: <AddressList /> },
                { path: "/user/addressForm", element: <AddressForm /> },
                { path: "/user/addressSelector", element: <AddressSelector /> },
                { path: "/product/:slug", element: <DetailProduct /> },
                { path: "/search-order", element: <LookUpOrders /> },
                { path: "/cart", element: <Cart /> },
                { path: "/shop/:slug", element: <ShopPage /> },
                { path: "/shop", element: <ShopPageSearch /> },
                { path: "/news", element: <News /> },
                { path: "/tin-tuc", element: <NewsPage /> },
                { path: "/tin-tuc/:id", element: <NewsDetailPage /> },
                { path: "/gioi-thieu", element: <AboutPage /> },
                { path: "/dich-vu", element: <ServicePage /> },
                { path: "/yeu-thich", element: <FavoritePage /> },
                { path: "/checkout", element: <CheckoutPage /> },
                { path: "/order-detail/:id", element: <OrderDetailPage /> },
                { path: "/so-sanh", element: <ProductComparison /> },
                { path: "/returns/:id", element: <ReturnDetail /> },
            ],
        },
        { path: "/login", element: <Login /> },
        { path: "/register", element: <Register /> },
        { path: "/login01", element: <LoginPage /> },
        { path: "/forgot-password", element: <ForgotPassword /> },
        { path: "/reset-password", element: <ResetPassword /> },
        { path: "/thank-you", element: <ThankYou /> },
        { path: "/403", element: <ForbiddenPage /> },
        {
            path: "/admin",
            element: (
                <PrivateRouter
                    redirectPath="/403"
                />
            ),
            children: [
                {
                    path: "",
                    element: <AdminLayout />,
                    children: [
                        { path: "dashboard", element: <Dashboard /> },
                        { path: "products", element: <ListProduct /> },
                        { path: "products/create", element: <CreateProduct /> },
                        { path: "products/trash", element: <TrashProduct /> },
                        {
                            path: "product-variants/trash",
                            element: <TrashProductVariant />,
                        },
                        { path: "products/edit/:id", element: <EditProduct /> },
                        { path: "products/reviews", element: <ProductReviews /> },
                        {
                            path: "products/reviews/:id",
                            element: <ProductReviewsDetail />,
                        },
                        { path: "categories", element: <ListCategory /> },
                        { path: "brands", element: <ListBrand /> },
                        { path: "vouchers", element: <ListVoucher /> },
                        { path: "vouchers/trash", element: <TrashVoucher /> },
                        { path: "brands/trash", element: <TrashBrand /> },
                        { path: "categories/trash", element: <TrashCategory /> },
                        { path: "users", element: <ListUser /> }, // Bỏ PrivateRouter
                        { path: "users/user-detail/:id", element: <DetailUser /> }, // Bỏ PrivateRouter
                        { path: "roles/permissions", element: <RolePermission /> }, // Bỏ PrivateRouter
                        { path: "account", element: <Account /> },
                        { path: "banners", element: <ListBanner /> },
                        { path: "banners/trash", element: <TrashBanner /> },
                        {
                            path: "post-categories",
                            element: <ListPostCategory />,
                        },
                        {
                            path: "post-categories/trash",
                            element: <TrashPostCategory />,
                        },
                        { path: "attributes", element: <Attribute /> },
                        { path: "attributes/trash", element: <TrashAttribute /> },
                        { path: "attribute-values", element: <AttributeValue /> },
                        {
                            path: "attribute-values/trash",
                            element: <TrashAttributeValue />,
                        },
                        { path: "posts", element: <ListPost /> },
                        { path: "posts/:id", element: <PostDetail /> },
                        { path: "posts/trash", element: <TrashPost /> },
                        { path: "orders", element: <ListOrder /> },
                        { path: "orders/:id", element: <OrderDetail /> },
                        { path: "order-feedback", element: <OrderFeedback /> },
                        {
                            path: "order-feedback/:id",
                            element: <OrderDetailFeedback />,
                        },
                        { path: "statuses", element: <ListStatus /> },
                        { path: "statuses/trash", element: <TrashStatus /> },
                        {
                            path: "statistical-user",
                            element: <StatisticalUser />,
                        },
                        {
                            path: "statistical-product",
                            element: <StatisticalProduct />,
                        },
                        {
                            path: "statistical-order",
                            element: <StatisticalOrder />,
                        },
                        {
                            path: "statistical-revenue",
                            element: <StatisticalRevenue />,
                        },
                        { path: "tags", element: <ListTag /> },
                        { path: "tags/trash", element: <TrashTag /> },
                        { path: "specifications", element: <Specification /> },
                        {
                            path: "specifications/trash",
                            element: <SpecificationTrash />,
                        },
                        { path: "sales", element: <ListSale /> },
                        { path: "sales/:id", element: <DetailSale /> },
                        { path: "sales/trash", element: <TrashSale /> },
                    ],
                },
            ],
        },
        { path: "*", element: <NotFoundPage /> },
    ];

    const routes = useRoutes(routerConfig);

    return (
        <PusherProvider>
            <div className="h-screen overflow-y-auto">
                {banners && banners.banner_home_popup && (
                    <BannerPopup banner={banners.banner_home_popup} />
                )}
                {routes}
            </div>
        </PusherProvider>
    );
}
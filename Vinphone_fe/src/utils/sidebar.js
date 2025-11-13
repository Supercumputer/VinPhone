// import {
//     speedometerOutline, // Dashboard (Bảng điều khiển)
//     storefrontOutline, // Products (Sản phẩm)
//     pricetagOutline, // Categories (Danh mục sản phẩm)
//     layersOutline, // Brands (Thương hiệu)
//     optionsOutline, // Attributes (Thuộc tính sản phẩm)
//     ticketOutline, // Vouchers (Mã giảm giá)
//     imagesOutline, // Banner (Ảnh quảng cáo)
//     shieldCheckmarkOutline, // Permissions (Phân quyền)
//     newspaperOutline, // Post category (Danh mục bài viết)
//     personOutline,
//     lockOpenOutline,
//     chatbubblesOutline,
//     createOutline,
//     pricetagsOutline,
//     cartOutline,
//     statsChartOutline,
//     starOutline,
//     flameOutline,
//     peopleOutline,
//     listOutline,
//     bagHandleOutline,
//     checkmarkCircleOutline,
//     constructOutline,
//     analyticsOutline
// } from "ionicons/icons";

// export default [
//     {
//         id: 1,
//         title: "dashboard",
//         path: "/admin/dashboard",
//         icon: speedometerOutline, // Biểu tượng bảng điều khiển
//     },
//     {
//         id: 6,
//         title: "users",
//         path: "/admin/users",
//         icon: peopleOutline, // Biểu tượng người dùng
//         children: [
//             {
//                 id: 72,
//                 title: "users",
//                 path: "/admin/users",
//                 icon: peopleOutline,
//             },
//             {
//                 id: 73,
//                 title: "RolePermission",
//                 path: "/admin/roles/permissions",
//                 icon: shieldCheckmarkOutline,
//             },
//         ],
//     },
//     {
//         id: 2,
//         title: "products",
//         path: "/admin/products",
//         icon: bagHandleOutline, // Biểu tượng cửa hàng (hợp lý cho sản phẩm)
//         children: [
//             {
//                 id: 21,
//                 title: "products",
//                 path: "/admin/products",
//                 icon: bagHandleOutline, // Giữ nguyên vì cũng là sản phẩm
//                 parentPath: "/admin/products",
//             },
//             {
//                 id: 22,
//                 title: "categories",
//                 path: "/admin/categories",
//                 icon: listOutline, // Biểu tượng thẻ giá, hợp với danh mục sản phẩm
//                 parentPath: "/admin/products",
//             },
//             {
//                 id: 23,
//                 title: "brands",
//                 path: "/admin/brands",
//                 icon: layersOutline, // Biểu tượng lớp, hợp lý với thương hiệu
//                 parentPath: "/admin/products",
//             },
//             {
//                 id: 24,
//                 title: "attributes",
//                 path: "/admin/attributes",
//                 icon: optionsOutline, // Biểu tượng tùy chọn, hợp với thuộc tính sản phẩm
//                 parentPath: "/admin/products",
//             },
//             {
//                 id: 9,
//                 title: "specifications",
//                 path: "/admin/specifications",
//                 icon: constructOutline,
//             },
//             {
//                 id: 222,
//                 title: "product-reviews",
//                 path: "/admin/products/reviews",
//                 icon: starOutline,
//             }

//         ],
//     },
//     {
//         id: 25,
//         title: "sales",
//         path: "/admin/sales",
//         icon: flameOutline,
//     },
//     {
//         id: 3,
//         title: "vouchers",
//         path: "/admin/vouchers",
//         icon: ticketOutline, // Biểu tượng vé, hợp lý cho voucher/mã giảm giá
//     },
//     {
//         id: 4,
//         title: "banners",
//         path: "/admin/banners",
//         icon: imagesOutline, // Biểu tượng hình ảnh, hợp lý cho banner quảng cáo
//     },
//     {
//         id: 5,
//         title: "posts",
//         path: "/admin/posts",
//         icon: newspaperOutline, // Biểu tượng cửa hàng (hợp lý cho bài viết)
//         children: [
//             {
//                 id: 51,
//                 title: "posts",
//                 path: "/admin/posts",
//                 icon: newspaperOutline, // Biểu tượng bài viết
//                 parentPath: "/admin/posts",
//             },
//             {
//                 id: 52,
//                 title: "post-categories",
//                 path: "/admin/post-categories",
//                 icon: createOutline, // Biểu tượng danh mục bài viết
//                 parentPath: "/admin/postCategories",
//             },
//         ],
//     },

//     {
//         id: 9,
//         title: "orders",
//         path: "/admin/orders",
//         icon: cartOutline,
//         children: [
//             {
//                 id: 89,
//                 title: "orders",
//                 path: "/admin/orders",
//                 icon: cartOutline,
//             },
//             {
//                 id: 90,
//                 title: "orderFeedback",
//                 path: "/admin/order-feedback",
//                 icon: chatbubblesOutline,
//             },
//             {
//                 id: 11,
//                 title: "statuses",
//                 path: "/admin/statuses",
//                 icon: checkmarkCircleOutline, // Biểu tượng báo chí, hợp lý cho danh mục bài viết
//             },
//         ],
//     },
//     {
//         id: 10,
//         title: "tags",
//         path: "/admin/tags",
//         icon: pricetagsOutline, // Biểu tượng người dùng
//     },

//     {
//         id: 12,
//         title: "statistical",
//         path: "/admin/statistical-user",
//         icon: statsChartOutline,
//         children: [
//             {
//                 id: 91,
//                 title: "statisticalUser",
//                 path: "/admin/statistical-user",
//                 icon: analyticsOutline,
//             },
//             {
//                 id: 92,
//                 title: "statisticalProduct",
//                 path: "/admin/statistical-product",
//                 icon: analyticsOutline,
//             },
//             {
//                 id: 93,
//                 title: "statisticalOrder",
//                 path: "/admin/statistical-order",
//                 icon: analyticsOutline,
//             },
//             {
//                 id: 93,
//                 title: "statisticalRevenue",
//                 path: "/admin/statistical-revenue",
//                 icon: analyticsOutline,
//             },
//         ],
//     },
// ];


import {
    speedometerOutline, // Dashboard (Bảng điều khiển)
    storefrontOutline, // Products (Sản phẩm)
    pricetagOutline, // Categories (Danh mục sản phẩm)
    layersOutline, // Brands (Thương hiệu)
    optionsOutline, // Attributes (Thuộc tính sản phẩm)
    ticketOutline, // Vouchers (Mã giảm giá)
    imagesOutline, // Banner (Ảnh quảng cáo)
    shieldCheckmarkOutline, // Permissions (Phân quyền)
    newspaperOutline, // Post category (Danh mục bài viết)
    personOutline,
    lockOpenOutline,
    chatbubblesOutline,
    createOutline,
    pricetagsOutline,
    cartOutline,
    statsChartOutline,
    starOutline,
    flameOutline,
    peopleOutline,
    listOutline,
    bagHandleOutline,
    checkmarkCircleOutline,
    constructOutline,
    analyticsOutline
} from "ionicons/icons";

export default [
    {
        id: 1,
        title: "dashboard",
        path: "/admin/dashboard",
        icon: speedometerOutline, // Biểu tượng bảng điều khiển
        role: "manage-dashboard",
    },
    {
        id: 6,
        title: "users",
        path: "/admin/users",
        icon: peopleOutline, // Biểu tượng người dùng
        role: "manage-users",
        children: [
            {
                id: 72,
                title: "users",
                path: "/admin/users",
                icon: peopleOutline,
                role: "manage-users"
            },
            {
                id: 73,
                title: "RolePermission",
                path: "/admin/roles/permissions",
                icon: shieldCheckmarkOutline,
                role: "manage-users"
            },
        ],
    },
    {
        id: 2,
        title: "products",
        path: "/admin/products",
        icon: bagHandleOutline, // Biểu tượng cửa hàng (hợp lý cho sản phẩm)
        role: "manage-products",
        children: [
            {
                id: 21,
                title: "products",
                path: "/admin/products",
                icon: bagHandleOutline, // Giữ nguyên vì cũng là sản phẩm
                parentPath: "/admin/products",
                role: "manage-products",
            },
            {
                id: 22,
                title: "categories",
                path: "/admin/categories",
                icon: listOutline, // Biểu tượng thẻ giá, hợp với danh mục sản phẩm
                parentPath: "/admin/products",
                role: "manage-categories",
            },
            {
                id: 23,
                title: "brands",
                path: "/admin/brands",
                icon: layersOutline, // Biểu tượng lớp, hợp lý với thương hiệu
                parentPath: "/admin/products",
                role: "manage-brands",
            },
            {
                id: 24,
                title: "attributes",
                path: "/admin/attributes",
                icon: optionsOutline, // Biểu tượng tùy chọn, hợp với thuộc tính sản phẩm
                parentPath: "/admin/products",
                role: "manage-attributes",
            },
            {
                id: 9,
                title: "specifications",
                path: "/admin/specifications",
                icon: constructOutline,
                role: "manage-specifications",
            },
            {
                id: 222,
                title: "product-reviews",
                path: "/admin/products/reviews",
                icon: starOutline,
                role: "manage-reviews",
            }

        ],
    },
    {
        id: 25,
        title: "sales",
        path: "/admin/sales",
        icon: flameOutline,
        role: "manage-sales",
    },
    {
        id: 3,
        title: "vouchers",
        path: "/admin/vouchers",
        icon: ticketOutline, // Biểu tượng vé, hợp lý cho voucher/mã giảm giá
        role: "manage-vouchers",
    },
    {
        id: 4,
        title: "banners",
        path: "/admin/banners",
        icon: imagesOutline, // Biểu tượng hình ảnh, hợp lý cho banner quảng cáo
        role: "manage-banners",
    },
    {
        id: 5,
        title: "posts",
        path: "/admin/posts",
        icon: newspaperOutline, // Biểu tượng cửa hàng (hợp lý cho bài viết)
        role: "manage-posts",
        children: [
            {
                id: 51,
                title: "posts",
                path: "/admin/posts",
                icon: newspaperOutline, // Biểu tượng bài viết
                parentPath: "/admin/posts",
                role: "manage-posts",
            },
            {
                id: 52,
                title: "post-categories",
                path: "/admin/post-categories",
                icon: createOutline, // Biểu tượng danh mục bài viết
                parentPath: "/admin/postCategories",
                role: "manage-post-categories",
            },
        ],
    },

    {
        id: 9,
        title: "orders",
        path: "/admin/orders",
        icon: cartOutline,
        role: "manage-orders",
        children: [
            {
                id: 89,
                title: "orders",
                path: "/admin/orders",
                icon: cartOutline,
                role: "manage-orders",
            },
            {
                id: 90,
                title: "orderFeedback",
                path: "/admin/order-feedback",
                icon: chatbubblesOutline,
                role: "return",
            },
            {
                id: 11,
                title: "statuses",
                path: "/admin/statuses",
                icon: checkmarkCircleOutline, // Biểu tượng báo chí, hợp lý cho danh mục bài viết
                role: "manage-statuses",
            },
        ],
    },
    {
        id: 10,
        title: "tags",
        path: "/admin/tags",
        icon: pricetagsOutline, // Biểu tượng người dùng
        role: "manage-tags",
    },

    {
        id: 12,
        title: "statistical",
        path: "/admin/statistical-user",
        icon: statsChartOutline,
        role: "manage-statistical",
        children: [
            {
                id: 91,
                title: "statisticalUser",
                path: "/admin/statistical-user",
                icon: analyticsOutline,
                role: "manage-statistical",
            },
            {
                id: 92,
                title: "statisticalProduct",
                path: "/admin/statistical-product",
                icon: analyticsOutline,
                role: "manage-statistical",
            },
            {
                id: 93,
                title: "statisticalOrder",
                path: "/admin/statistical-order",
                icon: analyticsOutline,
                role: "manage-statistical",
            },
            {
                id: 93,
                title: "statisticalRevenue",
                path: "/admin/statistical-revenue",
                icon: analyticsOutline,
                role: "manage-statistical",
            },
        ],
    },
];
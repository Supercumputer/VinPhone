<?php

use App\Http\Controllers\Api\V1\AddressController;
use App\Http\Controllers\Api\V1\AttributeController;
use App\Http\Controllers\Api\V1\AttributeValueController;
use App\Http\Controllers\Api\V1\Auth\ChangePasswordController;
use App\Http\Controllers\Api\V1\Auth\LoginController;
use App\Http\Controllers\Api\V1\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Auth\RegisterController;
use App\Http\Controllers\Api\V1\Auth\ResetPasswordController;
use App\Http\Controllers\Api\V1\Auth\TokenController;
use App\Http\Controllers\Api\V1\Auth\VerificationController;
use App\Http\Controllers\Api\V1\BannerController;
use App\Http\Controllers\Api\V1\BrandController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\CommentController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PermissionController;
use App\Http\Controllers\Api\V1\PostCategoryController;
use App\Http\Controllers\Api\V1\PostController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\RoleController;
use App\Http\Controllers\Api\V1\StatusController;
use App\Http\Controllers\Api\V1\TagController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\VoucherController;
use App\Http\Controllers\Api\V1\CartController;
use App\Http\Controllers\Api\V1\ProductVariantController;
use App\Http\Controllers\Api\V1\FavoriteController;
use App\Http\Controllers\Api\V1\ReturnRequestController;
use App\Http\Controllers\Api\V1\ReviewController;
use App\Http\Controllers\Api\V1\SaleController;
use App\Http\Controllers\Api\V1\SettingController;
use App\Http\Controllers\Api\V1\SpecificationController;
use App\Http\Controllers\Api\V1\StatisticalController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::post('/login',                           [LoginController::class, 'login']);
Route::prefix('auth')->group(function () {
    Route::get('google/login', [LoginController::class, 'redirectToGoogle']);
    Route::get('google/callback', [LoginController::class, 'handleGoogleCallback']);
});
Route::post('/register',                        [RegisterController::class, 'register']);
Route::post('/send-otp',                        [VerificationController::class, 'sendOtp']);
Route::post('/verify-otp',                      [VerificationController::class, 'verifyOtp']);
Route::post('/reset-password',                  [ResetPasswordController::class, 'resetPassword']);

Route::post('/refresh-token',                   [TokenController::class, 'refreshToken']);

Route::get('products/reviews',                  [ProductController::class, 'getProductReviews']);   // Danh sách reviews của sản phẩm

Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check Login
    // User Profile
    Route::get('/user/profile',                 [UserController::class, 'getProfile']);
    Route::put('/user/profile/update',          [UserController::class, 'updateProfile']);
    Route::put('/user/profile/change-password', [ChangePasswordController::class, 'changePassword']);
    // Verify email
    Route::post('/email/verify',                [VerificationController::class, 'sendVerificationEmail']);
    Route::get('/email/verify/{id}/{hash}',     [VerificationController::class, 'verifyEmail']);
    // Logout account
    Route::post('/logout',                      [LogoutController::class, 'logout']);

    Route::prefix('addresses')->group(function () {
        Route::get('/',                         [AddressController::class, 'index']);
        Route::post('/',                        [AddressController::class, 'store']);
        Route::put('/{address}/set-default',    [AddressController::class, 'setDefault']);
        Route::put('/{address}',                [AddressController::class, 'update']);
        Route::delete('/{address}',             [AddressController::class, 'destroy']);
    });

    Route::middleware(['permission:manage-users'])->group(function () { // Check permission manager-users
        // Permission
        Route::prefix('permissions')->group(function () {
            Route::get('/',                     [PermissionController::class, 'index']);
            Route::post('/',                    [PermissionController::class, 'store']);
            Route::get('/{permission}',         [PermissionController::class, 'show']);
            Route::put('/{permission}',         [PermissionController::class, 'update']);
            Route::delete('/{permission}',      [PermissionController::class, 'destroy']);
        });

        // Roles
        Route::prefix('roles')->group(function () {

            Route::get('/trash',                [RoleController::class, 'getTrashs']);
            Route::delete('/{id}/soft-delete',  [RoleController::class, 'softDelete']);
            Route::patch('/{id}/restore',       [RoleController::class, 'restore']);
            Route::get('/{id}/permissions',     [RoleController::class, 'getPermissions']);
            Route::post('/{id}/permissions',    [RoleController::class, 'updatePermissions']);

            Route::get('/',                     [RoleController::class, 'index']);
            Route::get('/admin-count',          [RoleController::class, 'getAdminCount']);
            Route::post('/',                    [RoleController::class, 'store']);
            Route::get('/{role}',               [RoleController::class, 'show']);
            Route::put('/{role}',               [RoleController::class, 'update']);
            Route::delete('/{role}',            [RoleController::class, 'destroy']);
        });

        // Users
        Route::prefix('users')->group(function () {
            Route::get('/{user}/roles',             [UserController::class, 'getRoles']);
            Route::put('/{user}/roles',             [UserController::class, 'updateRoles']);

            Route::get('/',                         [UserController::class, 'index']);
            Route::post('/',                        [UserController::class, 'store']);
            Route::get('/{user}',                   [UserController::class, 'show']);
            Route::put('/{user}',                   [UserController::class, 'update']);
            Route::patch('/{user}',                 [UserController::class, 'update']);
            Route::get('/{user}/orders',            [UserController::class, 'getUserOrders']);
            Route::post('/{user}/verify-email-otp', [UserController::class, 'verifyEmailChangeOtp']);
        });
    });
});


// BRANDS
Route::get('brands/actives',        [BrandController::class, 'getActives']);
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check Login
    Route::middleware(['permission:manage-brands'])->group(function () { // Check permission Manage Brands
        Route::patch('brands/active/{id}',                  [BrandController::class, 'updateActive']);
        Route::delete('brands/destroy',                     [BrandController::class, 'destroyByIds']);
        Route::get('brands/trash',                          [BrandController::class, 'getTrashs']);
        Route::apiResource('brands',                       BrandController::class)->except(['index', 'show']);
        Route::delete('brands/{id}/soft-delete',            [BrandController::class, 'softDelete']);
        Route::patch('brands/{id}/restore',                 [BrandController::class, 'restore']);
        Route::delete('brands',                             [BrandController::class, 'deleteByIds']);
        Route::patch('brands',                              [BrandController::class, 'restoreByIds']);
    });
});
Route::get('brands',                [BrandController::class, 'index']);
Route::get('brands/{id}',           [BrandController::class, 'show']);


// CATEGORIES
Route::get('categories/menus',                              [CategoryController::class, 'getCategoriesTree']);
Route::get('categories/getbrandsbyid/{slug}',               [CategoryController::class, 'getBrandsByCategory']);
Route::get('categories/parents',                            [CategoryController::class, 'getParentCategories']);
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check Login
    Route::middleware(['permission:manage-categories'])->group(function () {    // Check permission Manager Categories
        Route::delete('categories/destroy',                 [CategoryController::class, 'destroyByIds']);
        Route::get('categories/trash',                      [CategoryController::class, 'getTrashs']);
        Route::apiResource('categories',                   CategoryController::class)->except('index', 'show');
        Route::patch('categories/{id}/restore',             [CategoryController::class, 'restore']);
        Route::delete('categories/{id}/soft-delete',        [CategoryController::class, 'softDelete']);
        Route::delete('categories',                         [CategoryController::class, 'deleteByIds']);
        Route::patch('categories',                          [CategoryController::class, 'restoreByIds']);
    });
});
Route::get('categories',            [CategoryController::class, 'index']);
Route::get('categories/{id}',       [CategoryController::class, 'show']);


// BANNERS
Route::get('banners/actives',       [BannerController::class, 'banners']);
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check đăng nhập
    Route::middleware(['permission:manage-banners'])->group(function () {    // Check permission Manager Banners
        Route::get('banners/trash',                         [BannerController::class, 'getTrashs']);
        Route::apiResource('banners',                      BannerController::class)->except('index', 'show');
        Route::delete('banners/{id}/soft-delete',           [BannerController::class, 'softDelete']);
        Route::delete('banners/{id}/force-delete',          [BannerController::class, 'forceDelete']);
        Route::patch('banners/{id}/restore',                [BannerController::class, 'restore']);
        Route::delete('banners/destroy',                    [BannerController::class, 'destroyByIds']);
        Route::delete('banners',                            [BannerController::class, 'deleteByIds']);
        Route::patch('banners',                             [BannerController::class, 'restoreByIds']);
    });
});
Route::get('banners',               [BannerController::class, 'index']);
Route::get('banners/{id}',          [BannerController::class, 'show']);

// ATTRIBUTES
Route::get('attributes/filters',    [AttributeController::class, 'getAttributeAndValues']);
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check Login
    Route::middleware(['permission:manage-attributes'])->group(function () {    // Check permission Manager Attributes
        Route::post('attributes/update-order',              [AttributeController::class, 'updateOrder']);
        Route::delete('attributes/destroy',                 [AttributeController::class, 'destroyByIds']);
        Route::get('attributes/trash',                      [AttributeController::class, 'getTrashs']);
        Route::apiResource('attributes',                   AttributeController::class)->except('index', 'show');
        Route::delete('attributes/{id}/soft-delete',        [AttributeController::class, 'softDelete']);
        Route::patch('attributes/{id}/restore',             [AttributeController::class, 'restore']);
        Route::delete('attributes',                         [AttributeController::class, 'deleteByIds']);
        Route::patch('attributes',                          [AttributeController::class, 'restoreByIds']);
    });
});
Route::get('attributes',                [AttributeController::class, 'index']);
Route::get('attributes/{id}',           [AttributeController::class, 'show']);


// ATTRIBUTE VALUES
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check Login
    Route::middleware(['permission:manage-attributes'])->group(function () {    // Check permission Manager Attributes
        Route::delete('attributevalues/destroy',            [AttributeValueController::class, 'destroyByIds']);
        Route::get('attributevalues/trash',                 [AttributeValueController::class, 'getTrashs']);
        Route::apiResource('attributevalues',              AttributeValueController::class)->except('index', 'show');
        Route::delete('attributevalues/{id}/soft-delete',   [AttributeValueController::class, 'softDelete']);
        Route::patch('attributevalues/{id}/restore',        [AttributeValueController::class, 'restore']);
        Route::delete('attributevalues',                    [AttributeValueController::class, 'deleteByIds']);
        Route::patch('attributevalues',                     [AttributeValueController::class, 'restoreByIds']);
    });
});

Route::get('attributevalues',           [AttributeValueController::class, 'index']);
Route::get('attributevalues/{id}',      [AttributeValueController::class, 'show']);


// VOUCHERS
Route::post('vouchers/apply',           [VoucherController::class, 'apply']);
Route::post('/vouchers/confirm-apply',  [VoucherController::class, 'confirmApply']);
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check Login
    Route::middleware(['permission:manage-vouchers'])->group(function () {    // Check permission Manager Vouchers
        Route::get('vouchers/trash',                        [VoucherController::class, 'getTrashs']);
        Route::delete('vouchers/destroy',                   [VoucherController::class, 'destroyByIds']);
        Route::patch('vouchers/{id}',                       [VoucherController::class, 'updateActive']);
        Route::apiResource('vouchers',                     VoucherController::class)->except('index', 'show');
        Route::delete('vouchers/{id}/soft-delete',          [VoucherController::class, 'softDelete']);
        Route::delete('vouchers/{id}/force-delete',         [VoucherController::class, 'forceDelete']);
        Route::patch('vouchers/{id}/restore',               [VoucherController::class, 'restore']);
        Route::delete('vouchers',                           [VoucherController::class, 'deleteByIds']);
        Route::patch('vouchers',                            [VoucherController::class, 'restoreByIds']);
        Route::post('vouchers/send-vouchers',               [VoucherController::class, 'sendVouchers']);
        Route::post('/users/{userId}/vouchers',             [VoucherController::class, 'sendVoucherToUser']);
        Route::post('/vouchers/send-multiple',              [VoucherController::class, 'sendVoucherToMultipleUsers']);
    });
});
Route::get('vouchers',                  [VoucherController::class, 'index']);
Route::get('vouchers/{id}',             [VoucherController::class, 'show']);


// SPECIFICATIONS
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check Login
    Route::middleware(['permission:manage-specifications'])->group(function () {    // Check permission Manager Specifications
        Route::delete('specifications/destroy',             [SpecificationController::class, 'destroyByIds']);
        Route::get('specifications/trash',                  [SpecificationController::class, 'getTrashs']);
        Route::apiResource('specifications',               SpecificationController::class)->except('index', 'show');
        Route::delete('specifications/{id}/soft-delete',    [SpecificationController::class, 'softDelete']);
        Route::patch('specifications/{id}/restore',         [SpecificationController::class, 'restore']);
        Route::delete('specifications',                     [SpecificationController::class, 'deleteByIds']);
        Route::patch('specifications',                      [SpecificationController::class, 'restoreByIds']);
    });
});
Route::get('specifications',            [SpecificationController::class, 'index']);
Route::get('specifications/{id}',       [SpecificationController::class, 'show']);


// PRODUCTS
Route::post('products/updateStatusProduct/{id}',                [ProductController::class, 'updateStatusProduct']);
Route::post('products/getProductsSaleByCategory',               [ProductController::class, 'getProductsSaleByCategory']);
Route::post('products/getBestSellingProductsInLast30Days',      [ProductController::class, 'getBestSellingProductsInLast30Days']);
Route::get('products/reviews/{id}',                             [ProductController::class, 'getProductReviewsDetail']);
Route::get('products/attributevaluebyid/{id}',                  [ProductController::class, 'getVariantByAttributeValue']);
Route::get('products/detail/{slug}',                            [ProductController::class, 'getProductDetails']);
Route::get('products/filter',                                   [ProductController::class, 'productsByFilter']);
Route::middleware(['auth:sanctum', 'check.active'])->group(function () { // Check đăng nhập
    Route::get('/favorite-products',                            [ProductController::class, 'getUserFavoriteProducts']);
    Route::post('/favorites/{type}/{id}',                       [FavoriteController::class, 'store']); // API thêm sản phẩm yêu thích

    Route::middleware(['permission:manage-products'])->group(function () { // Check permission manager-products
        // PRODUCTs
        Route::delete('products/destroy',           [ProductController::class, 'destroyByIds']);
        Route::get('products/{id}/edit',            [ProductController::class, 'edit']);
        Route::get('products/trash',                [ProductController::class, 'getTrashs']);
        Route::get('products/create',               [ProductController::class, 'create']);
        Route::put('products/{id}',                 [ProductController::class, 'update']);
        Route::apiResource('products',             ProductController::class);
        Route::delete('products/{id}/soft-delete',  [ProductController::class, 'softDelete']);
        Route::patch('products/{id}/restore',       [ProductController::class, 'restore']);
        Route::delete('products',                   [ProductController::class, 'deleteByIds']);
        Route::patch('products',                    [ProductController::class, 'restoreByIds']);

        // VARIANTS
        Route::delete('variants/destroy',           [ProductVariantController::class, 'destroyByIds']);
        Route::delete('variants/{id}/destroy',      [ProductVariantController::class, 'deleteById']);
        Route::get('variants/trash',                [ProductVariantController::class, 'listTrash']);
        Route::delete('variants/{id}/soft-delete',  [ProductVariantController::class, 'deleteSoftById']);
        Route::patch('variants/{id}/restore',       [ProductVariantController::class, 'restore']);
        Route::delete('variants',                   [ProductVariantController::class, 'deleteByIds']);
        Route::patch('variants',                    [ProductVariantController::class, 'restoreByIds']);
    });
});

Route::get('products/{id}/variants',        [ProductController::class, 'getVariants']);

//so sanh
Route::get('/searchProductByCategories',    [ProductController::class, 'searchProductByCategories']);

// //Hoan
// Route::get('/product/{id}/variants', [ProductVariantController::class, 'getProductVariants']);
// Route::get('/product/{id}/find-variant', [ProductVariantController::class, 'findVariant']);
// //end Hoan

// CARTS
Route::post('carts/merCarts',                       [CartController::class, 'merCarts']);
Route::post('carts/checkCart',                      [CartController::class, 'checkCart']);
Route::get('carts/getbyuserid/{id}',                [CartController::class, 'getCartByUserId']);
Route::post('carts/updateIncreaseStockProduct',     [CartController::class, 'updateIncreaseStockProduct']);
Route::get('carts/getCartLocal',                    [CartController::class, 'getCartLocal']);
Route::post('carts/add-to-cart',                    [CartController::class, 'addToCart']);
Route::post('carts/update-quantity',                [CartController::class, 'updateCartQuantity']);
Route::post('carts/remove-item',                    [CartController::class, 'removeFromCart']);
Route::post('carts/clear-all',                      [CartController::class, 'removeAllCart']);
Route::post('carts/clear-select',                   [CartController::class, 'removeAllSelect']);

Route::post('orders/create-order',                              [OrderController::class, 'createOrder']);
Route::get('orders/check-order/{tracking_number}',              [OrderController::class, 'getOrderByTrackingNumber']);
Route::get('orders/{orderId}/history',                          [OrderController::class, 'getHistory']);
// Route::patch('orders/update-status/{tracking_number}',       [OrderController::class, 'updateOrderStatus']);
Route::delete('orders/removeOrderErr/{tracking_number}',        [OrderController::class, 'removeOrderErr']);
Route::apiResource('orders',                                   OrderController::class);
Route::post('/orders/{tracking_number}/send-email',             [OrderController::class, 'processOrder']);

// STATUSES
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check đăng nhập
    Route::middleware(['permission:manage-statuses'])->group(function () {    // Check permission Manager Statuses
        Route::get('statuses/trash',                            [StatusController::class, 'getTrashs']);
        Route::apiResource('statuses',                         StatusController::class)->except('index', 'show');
        Route::delete('statuses/{id}/soft-delete',              [StatusController::class, 'softDelete']);
        Route::delete('statuses/{id}/force-delete',             [StatusController::class, 'forceDelete']);
        Route::patch('statuses/{id}/restore',                   [StatusController::class, 'restore']);
        Route::delete('statuses/destroy',                       [StatusController::class, 'destroyByIds']);
        Route::delete('statuses',                               [StatusController::class, 'deleteByIds']);
        Route::patch('statuses',                                [StatusController::class, 'restoreByIds']);
    });

    Route::post('orders/rollbackOrderFals',                     [OrderController::class, 'rollbackOrderFals']); // Hoàn tiền đơn hàng sai
    Route::patch('orders/update-status/{tracking_number}',      [OrderController::class, 'updateOrderStatus']);
   Route::patch('orders/update-statusUser/{tracking_number}',   [OrderController::class, 'updateOrderStatusUser']);
});
 
Route::get('statuses',              [StatusController::class, 'index']);
Route::get('statuses/{id}',         [StatusController::class, 'show']);

// COMMENTS
Route::middleware('auth:sanctum')->group(function () {
    Route::get('comments/trash',                        [CommentController::class, 'getTrashs']); // Danh sách xóa mềm bình luận
    Route::apiResource('comments',                     CommentController::class)->except(['index', 'show']);
    Route::delete('comments/{id}/soft-delete',          [CommentController::class, 'softDelete']); // Xóa mềm bình luận
    Route::patch('comments/{id}/restore',               [CommentController::class, 'restore']); // Khôi phục bình luận
    Route::delete('comments/destroy',                   [CommentController::class, 'destroyByIds']); // Xóa vĩnh viễn nhiều bình luận
    Route::delete('comments',                           [CommentController::class, 'deleteByIds']); // Xóa mềm nhiều bình luận
    Route::patch('comments',                            [CommentController::class, 'restoreByIds']); // Khôi phục nhiều bình luận
});
Route::get('comments',              [CommentController::class, 'index']);
Route::get('comments/{id}',         [CommentController::class, 'show']);


// POST CATEGORIES
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check đăng nhập
    Route::middleware(['permission:manage-post-categories'])->group(function () {    // Check permission Manager Post Categories
        Route::delete('post_categories/destroy',            [PostCategoryController::class, 'destroyByIds']);
        Route::get('post_categories/trash',                 [PostCategoryController::class, 'getTrashs']);
        Route::apiResource('post_categories',              PostCategoryController::class)->except(['index', 'show']);
        Route::delete('post_categories/{id}/soft-delete',   [PostCategoryController::class, 'softDelete']);
        Route::patch('post_categories/{id}/restore',        [PostCategoryController::class, 'restore']);
        Route::delete('post_categories',                    [PostCategoryController::class, 'deleteByIds']);
        Route::patch('post_categories',                     [PostCategoryController::class, 'restoreByIds']);
    });
});
Route::get('post_categories',       [PostCategoryController::class, 'index']);
Route::get('post_categories/{id}',  [PostCategoryController::class, 'show']);

// POSTS

Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check đăng nhập
    Route::middleware(['permission:manage-posts'])->group(function () {    // Check permission Manager Posts
        Route::get('posts/trash',                           [PostController::class, 'getTrashs']);
        Route::apiResource('posts',                        PostController::class)->except(['index', 'show']); // Bỏ GET ra ngoài
        Route::delete('posts/destroy',                      [PostController::class, 'destroyByIds']);
        Route::delete('posts/{id}/soft-delete',             [PostController::class, 'softDelete']);
        Route::patch('posts/{id}/restore',                  [PostController::class, 'restore']);
        Route::delete('posts',                              [PostController::class, 'deleteByIds']);
        Route::patch('posts',                               [PostController::class, 'restoreByIds']);
        Route::get('admin/posts/{id}',                      [PostController::class, 'showByAdmin']);
    });
});
Route::get('/posts',                [PostController::class, 'index']);
Route::get('/admin/posts',          [PostController::class, 'getPostsByAdmin']);
Route::get('/posts/{id}',           [PostController::class, 'show']);



// Api tags
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {    // Check đăng nhập
    Route::middleware(['permission:manage-tags'])->group(function () {    // Check permission Manager Tags
        Route::delete('tags/destroy',                       [TagController::class, 'destroyByIds']);
        Route::get('tags/trash',                            [TagController::class, 'getTrashs']);
        Route::apiResource('tags',                         TagController::class)->except(['index', 'show']);
        Route::delete('tags/{id}/soft-delete',              [TagController::class, 'softDelete']);
        Route::patch('tags/{id}/restore',                   [TagController::class, 'restore']);
        Route::delete('tags',                               [TagController::class, 'deleteByIds']);
        Route::patch('tags',                                [TagController::class, 'restoreByIds']);
    });
});
Route::get('tags',                  [TagController::class, 'index']);
Route::get('tags/{id}',             [TagController::class, 'show']);


// STATISTICS
Route::middleware(['auth:sanctum', 'check.active', 'permission:manage-statistical'])->group(function () {    // Check đăng nhập
    Route::prefix('statistical')->group(function () {
        Route::get('/getInventoryStatus/{status}',  [StatisticalController::class, 'getInventoryStatus']);
        Route::get('/statistics-users',             [StatisticalController::class, 'statisticsUsers']);
        Route::get('/statistics-products',          [StatisticalController::class, 'statisticsProducts']);
        Route::get('/statistics-orders',            [StatisticalController::class, 'statisticsOrders']);
        Route::get('/statistics-revenues',          [StatisticalController::class, 'statisticsRevenues']);
        Route::get('/get-list-statistics-users',    [StatisticalController::class, 'getListSatisticsUsers']);
        Route::get('/new-user',                     [StatisticalController::class, 'newUserStatistics']);
        Route::get('/locked-user',                  [StatisticalController::class, 'accountStatisticsLocked']);
        Route::get('/best-purchase',                [StatisticalController::class, 'bestPurchaseAccountStatistics']);
        Route::get('/order-status',                 [StatisticalController::class, 'orderStatusStatistics']);
        Route::post('/send-emails',                 [StatisticalController::class, 'sendEmails']);
    });
});

Route::middleware(['auth:sanctum', 'check.active', 'permission:manage-dashboard'])->group(function () {    // Check đăng nhập
    Route::prefix('statistical')->group(function () {
        Route::get('/getStatisticsByTimeRange',     [StatisticalController::class, 'getStatisticsByTimeRange']);
        Route::get('/dashboard',                    [StatisticalController::class, 'dashboardStatistics']);
    });
});
// Route::get('statistical/dashboard',         [StatisticalController::class, 'dashboardStatistics']);


// REVIEWS
Route::get('/reviews/filter/{productId}',       [ReviewController::class, 'filterReviews']);
Route::middleware(['auth:sanctum', 'check.active'])->group(function () {
    Route::get('reviews/trash',                 [ReviewController::class, 'getTrashs']); // Danh sách đánh giá đã xóa
    Route::apiResource('reviews',              ReviewController::class)->except(['index', 'show']);
    Route::get('reviews/by-product-and-user',   [ReviewController::class, 'getByProductIdsForCurrentUser']); // Lập danh sách đánh giá theo product_id
    Route::post('/reviews/{review}/reply',      [ReviewController::class, 'replyToReview']);
    Route::delete('reviews/{id}/soft-delete',   [ReviewController::class, 'softDelete']); // Xóa mềm đánh giá
    Route::patch('reviews/{id}/restore',        [ReviewController::class, 'restore']); // Khôi phục đánh giá
    Route::delete('reviews/destroy',            [ReviewController::class, 'destroyByIds']); // Xóa vĩnh viễn nhiều đánh giá
    Route::delete('reviews',                    [ReviewController::class, 'deleteByIds']); // Xóa mềm nhiều đánh giá
    Route::patch('reviews',                     [ReviewController::class, 'restoreByIds']); // Khôi phục nhiều đánh giá
});
Route::get('reviews',                       [ReviewController::class, 'index']);
Route::get('reviews/{id}',                  [ReviewController::class, 'show']);


// Api sales
Route::get('sales/active-all',                  [SaleController::class, 'getActiveAllSales']);
Route::get('sales/active-details',              [SaleController::class, 'getActiveSales']);

Route::middleware(['auth:sanctum', 'check.active', 'permission:manage-sales'])->group(function () {
    Route::get('sales/trash',                   [SaleController::class, 'getTrashs']);
    Route::apiResource('sales',                SaleController::class)->except(['index', 'show']);
    Route::delete('sales/{id}/soft-delete',     [SaleController::class, 'softDelete']);
    Route::delete('sales/{id}/force-delete',    [SaleController::class, 'forceDelete']);
    Route::patch('sales/{id}/restore',          [SaleController::class, 'restore']);
    Route::delete('sales/destroy',              [SaleController::class, 'destroyByIds']);
    Route::delete('sales',                      [SaleController::class, 'deleteByIds']);
    Route::patch('sales',                       [SaleController::class, 'restoreByIds']);
    Route::post('sales/{id}/add-product',       [SaleController::class, 'addProductToSale']);
    Route::delete('sales/{saleId}/products/{productId}/variants/{variantId}',       [SaleController::class, 'removeSaleProduct']);
    // Xóa sản phẩm không có biến thể (variantId không có)
    Route::delete('sales/{saleId}/products/{productId}',                            [SaleController::class, 'removeSaleProduct']);
    //update sản phẩm trong ctrinh sale
    Route::put('sales/{saleId}/products/{productId}/variants/{productVariantId}',   [SaleController::class, 'updateProductInSale']);
    Route::put('sales/{saleId}/products/{productId}',                               [SaleController::class, 'updateProductInSale']);
    Route::get('sales/{id}/sale-product',       [SaleController::class, 'getSaleWithProductsClient']);
});

Route::get('sales',                         [SaleController::class, 'index']);
Route::get('sales/{id}',                    [SaleController::class, 'show']);

// Route::get('/searchProductByCategories', [ProductController::class, 'searchProductByCategories']);

//  vn pay
Route::post('/payments/vnpay',              [PaymentController::class, 'createPayment']);
Route::get('/payments/vnpay-result',        [PaymentController::class, 'vnpayCallback']);

// Hoàn trả
Route::middleware('auth:api')->group(function () {
    Route::get('/returns/check/{orderId}',  [ReturnRequestController::class, 'checkReturnStatus']);
    Route::get('returns',                   [ReturnRequestController::class, 'index']);
    Route::get('/returns/user',             [ReturnRequestController::class, 'getUserReturnRequests']);
    Route::post('returns/admin',            [ReturnRequestController::class, 'createAdminReturnRequest']);
    Route::post('returns/',                 [ReturnRequestController::class, 'submitReturnRequest']);
    Route::get('returns/{id}',              [ReturnRequestController::class, 'show']);
    Route::delete('returns/{id}',           [ReturnRequestController::class, 'cancel']);
    Route::patch('/returns/{id}/status',    [ReturnRequestController::class, 'updateStatus']);
});

Route::get('settings', [SettingController::class, 'getSettings']);
Route::put('settings', [SettingController::class, 'updateSettings']);

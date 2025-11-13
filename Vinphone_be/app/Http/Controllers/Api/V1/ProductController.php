<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Http\Requests\ProductUpdateRequest;
use App\Http\Requests\SearchProductByCategoriesRequest;
use App\Http\Resources\ProductCollection;
use App\Http\Resources\ProductResource;

use App\Models\Attribute;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\SaleProductVariant;
use App\Models\Specification;
use App\Models\Tag;
use App\Services\ProductService;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ProductController extends Controller
{
    protected $productService;

    public function __construct(ProductService $productService)
    {
        $this->productService = $productService;
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'sku', 'short_description', 'stock', 'active', 'brand', 'categories', 'tags', 'views']);

        $sortBy = $request->get('sortBy', 'price_desc');

        $products = $this->productService->getProducts($filters, $sortBy, $per_page);

        return response()->json([
            'success' => true,
            'data' => $products
        ], 200);
    }

    public function create()
    {
        $attributes = Attribute::with('attributeValues')->get();
        $brands = Brand::pluck('name', 'id')->all();
        $categories = Category::pluck('name', 'id')->all();
        $productTags = Tag::where('type', 'product')->pluck('name', 'id')->all();
        $specifications = Specification::pluck('name', 'id')->all();

        $formattedAttributes = $attributes->map(function ($attribute) {
            return [
                'id' => $attribute->id,
                'name' => $attribute->name,
                'values' => $attribute->attributeValues->map(function ($value) {
                    return [
                        'id' => $value->id,
                        'value' => $value->name, // Chỉ lấy ID và giá trị
                    ];
                }),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => [
                'attributes' => $formattedAttributes,
                'brands' => $brands,
                'categories' => $categories,
                'tags' => $productTags,
                'specifications' => $specifications,
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(ProductRequest $request)
    {
        $product = $this->productService->createProduct($request->validated());

        return response()->json([
            'success' => $product['success'],
            'message' => $product['message']
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id) {}

    public function edit(string $id)
    {

        $product = $this->productService->getProductById($id);

        return response()->json(
            [
                'success' => true,
                'product' => $product
            ]
        );
    }

    public function updateStatusProduct(Request $request, string $id)
    {
        $status = $request->input('active', null);

        $result = $this->productService->updateStatusProduct($id, $status);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ProductUpdateRequest $request, string $id)
    {

        $updateProduct = $this->productService->updateProduct($id, $request->validated());
        // return $updateProduct;
        return response()->json([
            'success' => $updateProduct['success'],
            'message' => $updateProduct['message']
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function softDelete(string $id)
    {
        $result = $this->productService->softDeleteProduct($id);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ]);
    }

    //  Khôi phục sản phẩm đã xóa mềm
    public function restore(string $id)
    {
        $result = $this->productService->restoreProduct($id);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ]);
    }

    //  Xóa vĩnh viễn sản phẩm
    public function destroy(string $id)
    {
        $result = $this->productService->forceDeleteProduct($id);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ]);
    }

    //  Khôi phục nhiều sản phẩm theo danh sách ID
    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $result = $this->productService->restoreProductsByIds($ids);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ]);
    }

    //  Xóa mềm nhiều sản phẩm theo danh sách ID
    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $result = $this->productService->softDeleteProductsByIds($ids);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ]);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $result = $this->productService->forceDeleteProductsByIds($ids);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ]);
    }

    //  Lấy danh sách sản phẩm đã xóa mềm
    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'sku', 'short_description', 'stock', 'active', 'brand', 'categories', 'tags', 'views']);

        $sortBy = $request->get('sortBy', 'price_desc');

        $products = $this->productService->getAllTrash($filters, $sortBy, $per_page);

        return response()->json([
            'success' => true,
            'data' => $products
        ], 200);
    }


    public function productsByfilter(Request $request)
    {
        $user = auth('sanctum')->user();
        $category = $request->input('category', null);
        $brand = $request->input('brand', null);
        $search = $request->input('search', null);
        $pageSize = $request->input('pageSize', null);
        $priceRange = array_map('intval', $request->input('priceRange', []));
        $attributes = $request->input('attributes', []);

        if (!is_array($attributes)) {
            $attributes = [];
        }

        $sort = $request->input('sort', null);

        $result = $this->productService->getProductsByfilter($pageSize, $brand, $category, $search, $attributes, $priceRange, $sort, $user);

        return [
            "success" => true,
            "data" => $result
        ];
    }

    public function getProductsSaleByCategory(Request $request)
    {

        $categorySlug = $request->input('params.category', null);
        $pageSize = $request->input('params.pageSize', 12);
        $user = auth('sanctum')->user();

        $products = $this->productService->getSaleProductsByCategoryAscPrice($categorySlug, $pageSize, $user);

        return response()->json([
            'success' => true,
            'data' => $products
        ]);
    }

    public function getBestSellingProductsInLast30Days(Request $request)
    {
        $categorySlug = $request->input('params.category', null);
        $pageSize = $request->input('params.pageSize', 12);
        $user = auth('sanctum')->user();

        // Gọi Service để lấy danh sách sản phẩm
        $products = $this->productService->getBestSellingProductsInLast30Days($categorySlug, $pageSize, $user);

        return response()->json([
            'success' => true,
            'data' => $products
        ]);
    }

    public function getUserFavoriteProducts(Request $request)
    {
        $user = $request->user(); // Lấy user đang đăng nhập
        $priceRange = $request->input('price_range', []);

        // Gọi Service để lấy danh sách sản phẩm
        $products = $this->productService->getUserFavoriteProducts($user, $priceRange);

        return response()->json([
            'success' => true,
            'data' => $products
        ]);
    }

    public function getProductDetails(string $slug)
    {

        $result = $this->productService->getProductDetails($slug);

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }

    public function getVariantByAttributeValue(Request $request, $id)
    {

        $productId = $request->input('product_id', null);

        $result = $this->productService->getVariantById($id, $productId);

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }
    public function searchProductByCategories(SearchProductByCategoriesRequest $request)
    {
        // Lấy danh sách category_ids từ request
        $categoryIds = $request->query('category_ids', []);

        // Kiểm tra nếu category_ids là string, chuyển thành mảng
        if (!is_array($categoryIds)) {
            $categoryIds = explode(',', $categoryIds);
        }

        // Gọi service để lấy danh sách sản phẩm
        $products = $this->productService->searchByCategories($categoryIds);

        // Trả về kết quả
        return response()->json([
            'status' => 'success',
            'data' => $products
        ]);
    }

    public function getVariants($productId)
    {
        $variants = $this->productService->getVariantsByProductId($productId);

        if (!$variants) {
            return response()->json(['message' => 'Sản phẩm không tồn tại'], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $variants
        ]);
    }

    public function getProductReviews(Request $request)
    {
        // Gửi request filters vào service để xử lý
        $products = $this->productService->getProductsWithReviews($request->all());

        // Kiểm tra nếu không có dữ liệu
        if ($products->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy sản phẩm nào phù hợp'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $products
        ]);
    }

    // API lấy danh sách review của một sản phẩm
    public function getProductReviewsDetail($productId)
    {
        $product = $this->productService->getProductReviewsDetail($productId);

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy sản phẩm'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $product
        ]);
    }
}

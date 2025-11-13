<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\EntityUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryCollection;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\CategoryService;

use Illuminate\Http\Request;



class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */

    protected $categoryService;
    public function __construct(CategoryService $categoryService)
    {
        $this->categoryService = $categoryService;
    }


    // public function getParentCategories()
    // {
    //     $parentCategories = Category::whereNull('parent_id')->get();

    //     return response()->json([
    //         'success' => true,
    //         'data' => $parentCategories
    //     ]);
    // }
    public function getParentCategories()
{
    $categories = Category::select('id', 'name', 'parent_id', 'slug')
        ->where('active', 1) // Chỉ lấy danh mục đang hoạt động
        ->get();

    return response()->json([
        'success' => true,
        'data' => $categories
    ]);
}
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $categories = Category::paginate($per_page);
        $categories = $this->categoryService->getCategories($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new CategoryCollection(resource: $categories)
        ], 200);
    }

    public function getCategoriesTree()
    {
        $result = $this->categoryService->getCategoriesTree();
        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(CategoryRequest $request)
    {
        $data = $request->validated();

        // Đảm bảo 'brands' là một mảng (nếu có)
        if (!isset($data['brands']) || !is_array($data['brands'])) {
            $data['brands'] = [];
        }

        $category = $this->categoryService->createCategory($data);
         broadcast(new EntityUpdated('categories', 'created', $category));
        return response()->json([
            'success' => true,
            'data' => new CategoryResource($category),
            'message' => 'Category created successfully'
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $category = Category::find($id);
        return response()->json([
            'success' => true,
            'data'    => new CategoryResource($category)
        ], 200);
    }

    public function getBrandsByCategory($slug)
    {
        try {
            $category = Category::with(['brands' => function ($query) {
                $query->select('id', 'name', 'image');
            }])->where('slug', $slug)->firstOrFail();

            $brands = $category->brands->map(function ($brand) {
                return [
                    'id' => $brand->id,
                    'name' => $brand->name,
                    'image' => $brand->image ? asset('storage/' . $brand->image) : null,
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $brands
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Category not found'
            ], 404);
        }
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(CategoryRequest $request, string $id)
    {
        $category = Category::find($id);

        // Thêm clear_brands vào validated data nếu có
        $validated = $request->validated();
        if ($request->has('clear_brands')) {
            $validated['clear_brands'] = true;
        }

        $updatedCategory = $this->categoryService->updateCategory($category, $validated);

        $category->load('brands');

        broadcast(new EntityUpdated('categories', 'updated', $updatedCategory));
        return response()->json([
            'success' => true,
            'data' => new CategoryResource($updatedCategory),
            'message' => 'Category updated successfully'
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $deleted = $this->categoryService->forceDeleteCategory($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Category not found'
            ], 404);
        }
         broadcast(new EntityUpdated('categories', 'deleted', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Category permanently deleted successfully'
        ], 200);
    }
    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển tiong mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->categoryService->forceDeleteCategoryByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Categories not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('categories', 'destroyByIds', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Categories permanently deleted successfully'
        ], 200);
    }

    public function restore(string $id)
    {
        $restored = $this->categoryService->restore($id);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Category not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('categories', 'restore', $restored));
        return response()->json([
            'success' => true,
            'message' => 'Category restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển tiong mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->categoryService->restoreCategoryByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Categories not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('categories', 'restoreByIds', $restored));
        return response()->json([
            'success' => true,
            'message' => 'Categories restored successfully'
        ]);
    }


    public function softDelete(string $id)
    {
        $deleted = $this->categoryService->softDeleteCategory($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Category not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('categories', 'softDelete', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Category soft deleted successfully'
        ], 200);
    }



    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->categoryService->deleteCategoryByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Category not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('categories', 'deleteByIds', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Category deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $categories = $this->categoryService->getAllTrash($filters, $per_page);
        // broadcast(new EntityUpdated('categories', 'getTrashs', $categories));
        return response()->json([
            'success' => true,
            'data'    => new CategoryCollection($categories)
        ], 200);
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PostCategoryRequest;
use App\Http\Resources\PostCategoryCollection;
use App\Http\Resources\PostCategoryResource;
use App\Models\PostCategory;
use App\Services\PostCategoryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;


class PostCategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $postCategoryService;

    public function __construct(PostCategoryService $postCategoryService)
    {
        $this->postCategoryService = $postCategoryService;
    }


    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $postCategories = $this->postCategoryService->getPostCategories($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new PostCategoryCollection($postCategories)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(PostCategoryRequest $request)
    {
        
        try {
            // Tạo PostCategory mới từ validated dữ liệu
            $postCategory = $this->postCategoryService->createPostCategories($request->validated());
    
            // Kiểm tra xem postCategory có tồn tại hay không
            if ($postCategory) {
                return response()->json([
                    'success' => true,
                    'data' => new PostCategoryResource($postCategory),
                    'message' => 'PostCategory created successfully'
                ], 201);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Failed to create PostCategory'
                ], 500); // Có thể trả về mã lỗi phù hợp, ví dụ 500 cho lỗi server
            }
        } catch (\Exception $e) {
            // Xử lý lỗi nếu có exception
            return response()->json([
                'success' => false,
                'message' => 'An error occurred: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show(string $id)
    {
        //
        $postCategory  = PostCategory::with('posts')->findOrFail($id);
        return response()->json([
            'success' => true,
            'data' => new PostCategoryResource($postCategory )
        ], 201);
    }

    public function update(PostCategoryRequest $request, string $id)
    {
        //
        $postCategory = PostCategory::findOrFail($id);

        $updatedPostCategory  = $this->postCategoryService->updatePostCategories($postCategory, $request->validated());
        return response()->json([
            'success' => true,
            'data' => new PostCategoryResource( $updatedPostCategory),
            'message' => 'PostCategory updated successfully'
        ], 200);
    }

    public function destroy(string $id)
    {
        //
        $deleted = $this->postCategoryService->forceDeletePostCategories($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'postCategory not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'postCategory permanently deleted successfully'
        ], 200);
    }

    public function destroyByIds(Request $request){
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->postCategoryService->forceDeletePostCategoriesByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Banners not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Brands permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->postCategoryService->softDeletePostCategories($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'postCategory not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'postCategory soft deleted successfully'
        ], 200);
    }
    public function restore(string $id)
    {
        $restored = $this->postCategoryService->restore($id);
        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'postCategorynot found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'postCategory restored successfully'
        ], 200);
    }
    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->postCategoryService->restorePostCategoriesByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'postCategory not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'postCategory restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->postCategoryService->deletePostCategoriesByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'post Category not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'post Category deleted successfully'
        ], 200);
    }  
    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['link']);

        $postCategories = $this->postCategoryService->getAllTrash($filters, $per_page);


        return response()->json([
            'success' => true,
            'data'    => new PostCategoryCollection($postCategories)
        ], 200);
    }
}

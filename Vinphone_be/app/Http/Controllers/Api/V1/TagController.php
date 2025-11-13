<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\EntityUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\TagRequest;
use App\Http\Resources\TagCollection;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use App\Services\TagService;
use Illuminate\Http\Request;

class TagController extends Controller
{
    protected $tagService;

    public function __construct(TagService $tagService)
    {
        $this->tagService = $tagService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $per_page = request()->get('per_page', 10);
        $tags = Tag::paginate($per_page);
        return response()->json([
            'success' => true,
            'data' => new TagCollection($tags)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(TagRequest $request)
    {
        $data = $request->validated();
        try {
            // Sử dụng firstOrCreate để kiểm tra cặp name và type
            $tag = Tag::firstOrCreate(
                [
                    'name' => $data['name'],
                    'type' => $data['type'],
                ],
                [
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );

            // Phát sự kiện nếu thẻ được tạo mới
            if ($tag->wasRecentlyCreated) {
                broadcast(new EntityUpdated('tags', 'created', $tag));
            }

            return response()->json([
                'success' => true,
                'data' => new TagResource($tag),
                'message' => $tag->wasRecentlyCreated ? 'Thẻ được tạo thành công' : 'Thẻ đã tồn tại'
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể tạo hoặc lấy thẻ',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $tag = Tag::findOrFail($id);
        return response()->json([
            'success' => true,
            'data' => new TagResource($tag)
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(TagRequest $request, string $id)
    {
        $data = $request->validated();
        try {
            $tag = Tag::findOrFail($id);

            // Kiểm tra xem cặp name và type mới có trùng với bản ghi khác hay không
            $existingTag = Tag::where('name', $data['name'])
                ->where('type', $data['type'])
                ->where('id', '!=', $id)
                ->first();

            if ($existingTag) {
                return response()->json([
                    'success' => false,
                    'message' => 'Thẻ với tên và loại này đã tồn tại'
                ], 409); // 409 Conflict
            }

            // Cập nhật thẻ
            $tag->update([
                'name' => $data['name'] ?? $tag->name,
                'type' => $data['type'] ?? $tag->type,
                'updated_at' => now(),
            ]);

            // Phát sự kiện cập nhật
            broadcast(new EntityUpdated('tags', 'updated', $tag));

            return response()->json([
                'success' => true,
                'data' => new TagResource($tag),
                'message' => 'Thẻ được cập nhật thành công'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Không thể cập nhật thẻ',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage (soft delete).
     */
    public function softDelete(string $id)
    {
        $tag = $this->tagService->softDeleteTag($id);

        if (!$tag) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thẻ'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Thẻ đã được xóa mềm thành công'
        ], 200);
    }

    /**
     * Restore a soft-deleted resource.
     */
    public function restore(string $id)
    {
        $tag = $this->tagService->restoreTag($id);

        if (!$tag) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thẻ'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Thẻ được khôi phục thành công'
        ], 200);
    }

    /**
     * Permanently remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $tag = $this->tagService->forceDeleteTag($id);

        if (!$tag) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thẻ'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Thẻ đã được xóa vĩnh viễn thành công'
        ], 200);
    }

    /**
     * Permanently delete multiple tags by IDs.
     */
    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->tagService->forceDeleteTagsByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thẻ'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Các thẻ đã được xóa vĩnh viễn thành công'
        ], 200);
    }

    /**
     * Soft delete multiple tags by IDs.
     */
    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->tagService->deleteTagByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thẻ'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Các thẻ đã được xóa mềm thành công'
        ], 200);
    }

    /**
     * Restore multiple soft-deleted tags by IDs.
     */
    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->tagService->restoreTagsByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thẻ'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Các thẻ đã được khôi phục thành công'
        ], 200);
    }

    /**
     * Soft delete multiple tags by IDs.
     */
    public function softDeleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->tagService->deleteTagByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thẻ'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Các thẻ đã được xóa mềm thành công'
        ], 200);
    }

    /**
     * Get all soft-deleted tags.
     */
    public function getTrashs(Request $request)
    {
        $per_page = request()->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $tags = $this->tagService->getAllTrash($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new TagCollection($tags)
        ], 200);
    }
}
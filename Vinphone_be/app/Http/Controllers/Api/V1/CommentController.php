<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\CommentCreated;
use App\Events\EntityUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\CommentRequest;
use App\Http\Resources\CommentCollection;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Services\CommentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CommentController extends Controller
{
    protected $commentService;

    public function __construct(CommentService $commentService)
    {
        $this->commentService = $commentService;
    }

    /**
     * Hiển thị danh sách bình luận
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['content', 'user_id', 'post_id', 'active']);

        $comments = $this->commentService->getComments($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new CommentCollection($comments)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CommentRequest $request)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $data = array_merge($request->validated(), ['user_id' => $user->id]);

        $comment = $this->commentService->createComment($data);

        broadcast(new EntityUpdated('comments', 'created', $comment));
        return response()->json([
            'success' => true,
            'message' => 'Comment created successfully',
            'comment' => new CommentResource($comment),
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $comment = Comment::with(['user'])->findOrFail($id);
        broadcast(new EntityUpdated('comments', 'show', $comment));
        return response()->json([
            'success' => true,
            'data' => new CommentResource($comment)
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(CommentRequest $request, string $id)
    {
        $comment = Comment::findOrFail($id);

        $data = $request->validated();
        $comment->update($data);

        broadcast(new EntityUpdated('comments', 'updated', $comment));

        return response()->json([
            'success' => true,
            'message' => 'Comment updated successfully',
            'comment' => new CommentResource($comment),
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $deleted= $this->commentService->forceDeleteComment($id);

        broadcast(new EntityUpdated('comments', 'deleted', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Comment deleted successfully'
        ], 200);
    }

    public function restore(string $id)
    {
        $restored= $this->commentService->restoreComment($id);
        broadcast(new EntityUpdated('comments', 'restore', $restored));
        return response()->json([
            'success' => true,
            'message' => 'Comment restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->commentService->restoreCommentByIds($ids);

        broadcast(new EntityUpdated('comments', 'restoreByIds', $restored));

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Comment not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Comment restored successfully'
        ], 200);
    }
    public function destroyByIds(Request $request)
    {

        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->commentService->forceDeleteCommentByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Comment not found'
            ], 404);
        }
        broadcast(new EntityUpdated('comments', 'destroyByIds', $deleted));

        return response()->json([
            'success' => true,
            'message' => 'Comment permanently deleted successfully'
        ]);
    }

    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->commentService->deleteCommentByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Comment not found'
            ], 404);
        }
broadcast(new EntityUpdated('comments', 'deleteByIds', $deleted));

        return response()->json([
            'success' => true,
            'message' => 'Comment permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->commentService->softDeleteComment($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Comment not found'
            ], 404);
        }
        broadcast(new EntityUpdated('comments', 'softDelete', $deleted));

        return response()->json([
            'success' => true,
            'message' => 'Comment soft deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['content', 'user_id', 'post_id']);

        $comments = $this->commentService->getTrashComments($filters, $per_page);

        broadcast(new EntityUpdated('comments', 'getTrashs', $comments));

        return response()->json([
            'success' => true,
            'data' => new CommentCollection($comments)
        ], 200);
    }
}

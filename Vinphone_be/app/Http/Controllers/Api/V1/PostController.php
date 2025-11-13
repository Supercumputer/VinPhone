<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\EntityUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\PostRequest;
use App\Http\Resources\PostCollection;
use App\Http\Resources\PostResource;
use App\Models\Favorite;
use App\Models\Post;
use App\Services\PostService;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PostController extends Controller
{
    protected $postService;

    public function __construct(PostService $postService)
    {
        $this->postService = $postService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $posts = $this->postService->getPosts($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new PostCollection($posts)
        ], 200);
    }

    public function getPostsByAdmin(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $posts = $this->postService->getPostsByAdmin($filters, $per_page);
        // broadcast(new EntityUpdated('posts', 'getPostsByAdmin', $posts));
        return response()->json([
            'success' => true,
            'data' => new PostCollection($posts)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(PostRequest $request)
    {

        $user = Auth::user(); // Lấy thông tin người dùng từ token

        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 401);
        }
        $data = $request->validated();
        $data['user_id'] = $user->id; // Gán user_id từ token

        // Tạo bài viết mới
        $post = $this->postService->createPost($data);

        $post->load(['tags', 'comments']);
        // broadcast(new EntityUpdated('posts', 'created', $post));

        return response()->json([
            'success' => true,
            'message' => 'Post created successfully',
            'post' => new PostResource($post), //  Chỉ trả về bài viết vừa tạo
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $post = Post::with([
            'post_category',
            'user',
            'tags',
            'comments.user'
        ])  ->withCount('favorites')
            ->where('active', 1) // Thêm điều kiện active = 1
            ->findOrFail($id);

        $post->increment('views'); // Tăng số lượt xem

        // Kiểm tra nếu user đăng nhập thì lấy trạng thái yêu thích
        $user = auth('sanctum')->user(); // Lấy user nếu đăng nhập, không thì null
        $isFavorited = false;

        if ($user) {
            $isFavorited = Favorite::where([
                ['user_id', '=', $user->id],
                ['favoriteable_id', '=', $post->id],
                ['favoriteable_type', '=', Post::class]
            ])->exists();
        }
        // broadcast(new EntityUpdated('posts', 'show', $post));
        return response()->json([
            'success' => true,
            'is_favorited' => $isFavorited, // Nếu chưa đăng nhập, mặc định là false
            'data' => new PostResource($post),
        ], 200);
    }




    public function showByAdmin(string $id)
    {
        $post = Post::with([
            'post_category',
            'user',
            'tags',
            'comments.user'
        ])->withCount('favorites')->findOrFail($id);
        // broadcast(new EntityUpdated('posts', 'showByAdmin', $post));
        return response()->json([
            'success' => true,
            'data' => new PostResource($post, true) // Truyền `true` vào để xác định Admin
        ], 200);
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(PostRequest $request, $id)
    {
        $data = $request->validated();

        // Tìm bài viết cần cập nhật
        $post = Post::find($id);

        if (!$post) {
            return response()->json([
                'success' => false,
                'message' => 'Post not found'
            ], 404);
        }

        // Cập nhật thông tin bài viết
        $post = $this->postService->updatePost($post, $data);


        $post->load(['tags', 'comments']);
        // broadcast(new EntityUpdated('posts', 'updated', $post));
        return response()->json([
            'success' => true,
            'message' => 'Post updated successfully',
            'post' => new PostResource($post), // Trả về bài viết sau khi cập nhật
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    // Xóa bài viết
    public function softDelete(string $id)
    {
        $deleted = $this->postService->softDeletePost($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Post not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('posts', 'softDelete', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Post soft deleted successfully'
        ], 200);
    }
    // khôi phục bài viết
    public function restore(string $id)
    {
        $restored = $this->postService->restorePost($id);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Post not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('posts', 'restore', $restored));
        return response()->json([
            'success' => true,
            'message' => 'Post restored successfully'
        ], 200);
    }

    // Xóa vĩnh viễn bài viết
    public function destroy(string $id)
    {
        $deleted = $this->postService->forceDeletePost($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Post not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('posts', 'deleted', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Post deleted successfully'
        ], 200);
    }
    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->postService->forceDeletePostsByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Posts not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('posts', 'destroyByIds', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Posts deleted successfully'
        ]);
    }
    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->postService->deletePostByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Posts not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('posts', 'deleteByIds', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Posts deleted successfully'
        ]);
    }

    // Xóa mềm nhiều bài viết theo danh sách ID
    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->postService->restorePostsByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Posts not found'
            ], 404);
        }
        // broadcast(new EntityUpdated('posts', 'restoreByIds', $restored));
        return response()->json([
            'success' => true,
            'message' => 'Posts restored successfully'
        ], 200);
    }

    // Danh sách bài viết bị xóa mềm
    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $posts = $this->postService->getTrashPosts($filters, $per_page);
        // broadcast(new EntityUpdated('posts', 'getTrashs',  $posts));
        return response()->json([
            'success' => true,
            'data' => new PostCollection($posts)
        ], 200);
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\EntityUpdated;
use App\Events\ReviewCreated;
use App\Events\ReviewReplied;
use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewRequest;
use App\Http\Resources\ReviewCollection;
use App\Http\Resources\ReviewResource;
use App\Models\OrderDetail;
use App\Models\Review;
use App\Services\ReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class ReviewController extends Controller
{
    protected $reviewService;

    public function __construct(ReviewService $reviewService)
    {
        $this->reviewService = $reviewService;
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['comment']);

        $reviews = $this->reviewService->getReviews($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new ReviewCollection($reviews)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ReviewRequest $request): JsonResponse
{
    if (!Auth::check()) {
        return response()->json(['message' => 'Unauthorized'], 401);
    }

    $data = $request->validated();
    $data['user_id'] = Auth::id();

    try {
        $result = $this->reviewService->createReview($data);

        broadcast(new EntityUpdated('reviews', 'created', $result));

        return response()->json($result, 201);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => $e->getMessage()
        ], $e->getCode());
    }
}

    public function replyToReview(Request $request, Review $review)
    {
        if (!Auth::check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $user = Auth::user(); // Lấy thông tin user từ token
        $review = Review::findOrFail($review->id);

        // Tạo phản hồi mới
        $reply = Review::create([
            'product_id' => $review->product_id, // Lấy product_id từ review cha
            'user_id' => $user->id, // Lấy user_id từ token
            'comment' => $request->comment, // Lấy comment từ request
            'parent_id' => $review->id, // Gán review cha
        ]);

        // Tải lại user để trả về dữ liệu đầy đủ
        $reply->load('user:id,name,avatar');
        broadcast(new EntityUpdated('reviews', 'replied', $reply));
        return response()->json([
            'success' => true,
            'data' => new ReviewResource($reply),
            'message' => 'Reply submitted successfully',
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $review = Review::find($id);
        return response()->json([
            'success' => true,
            'data' => new ReviewResource($review)
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
     public function update(ReviewRequest $request, string $id): JsonResponse
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        try {
            $review = Review::findOrFail($id);

            if ($review->user_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Permission denied'
                ], 403);
            }

            $updatedReview = $this->reviewService->updateReview($review, $request->validated());

            broadcast(new EntityUpdated('reviews', 'updated', $updatedReview));
            return response()->json([
                'success' => true,
                'data' => new ReviewResource($updatedReview),
                'message' => 'Review updated successfully'
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update review'
            ], 500);
        }
    }

    public function destroy(string $id)
    {
        $deleted = $this->reviewService->forceDeleteReview($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }

        broadcast(new EntityUpdated('reviews', 'deleted', $deleted));

        return response()->json([
            'success' => true,
            'message' => 'Review deleted successfully'
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));
        $deleted = $this->reviewService->forceDeleteReviewByIds($ids);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Review deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->reviewService->softDeleteReview($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Review soft deleted successfully'
        ], 200);
    }

    public function restore(string $id)
    {
        $deleted = $this->reviewService->restore($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Review restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));
        $deleted = $this->reviewService->restoreReviewByIds($ids);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Review restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));
        $deleted = $this->reviewService->forceDeleteReviewByIds($ids);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Review not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Review deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['comment']);

        $reviews = $this->reviewService->getAllTrash($filters, $per_page);

        return response()->json([
            'success' => true,
            'data'    => new ReviewCollection($reviews)
        ], 200);
    }

    public function filterReviews(Request $request, $productId)
{
    $ratings = $request->input('ratings'); // Lấy danh sách số sao từ request (mảng)

    // Lọc đánh giá dựa trên số sao
    $reviews = Review::where('product_id', $productId)
        ->when(!empty($ratings), function ($query) use ($ratings) {
            return $query->whereIn('rating', $ratings);
        })
        ->with('user:id,name') // 🛠 Lấy thông tin user (chỉ lấy các trường cần thiết)
        ->orderBy('created_at', 'desc') // Sắp xếp theo thời gian mới nhất
        ->paginate(10); // Phân trang, mỗi trang 10 review

    return response()->json([
        'success' => true,
        'data' => $reviews
    ]);
}

public function getByProductIdsForCurrentUser(Request $request)
{
    $user = auth()->user();
    if (!$user) {
        return response()->json([
            'success' => false,
            'message' => 'Unauthorized',
        ], 401);
    }

    // Validate request
    $validator = Validator::make($request->all(), [
        'product_ids' => 'required|array',
        'product_ids.*' => 'integer|exists:products,id',
    ]);

    if ($validator->fails()) {
        return response()->json([
            'success' => false,
            'message' => 'Validation error',
            'errors' => $validator->errors()
        ], 422);
    }

    try {
        $query = Review::with(['user'])
            ->whereIn('product_id', $request->product_ids)
            ->where('user_id', $user->id);

        $reviews = $query->get();

        return response()->json([
            'success' => true,
            'data' => $reviews,
            'message' => 'Reviews retrieved successfully'
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Failed to retrieve reviews',
            'error' => $e->getMessage()
        ], 500);
    }
}

}

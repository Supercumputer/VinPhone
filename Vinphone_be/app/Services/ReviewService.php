<?php

namespace App\Services;

use App\Http\Resources\ReviewResource;
use App\Models\OrderDetail;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ReviewService
{
    public function getReviews($filters, $perPage)
    {
        $reviews = Review::query();

        if (!empty($filters['comment'])) {
            $reviews->where('comment', 'like', '%' . $filters['comment'] . '%');
        }
        return $reviews->paginate($perPage);
    }
    const COMPLETED_STATUS_ID = 6||4; // Trạng thái "Đã giao hàng thành công"

    public function createReview(array $data): array
    {
        $user = User::find($data['user_id']);
        
        $this->validatePurchase($user, $data['product_id']);
        $this->validateDuplicateReview($user, $data['product_id']);

        $review = Review::create([
            'user_id' => $user->id,
            'product_id' => $data['product_id'],
            'rating' => $data['rating'],
            'comment' => $data['comment'] ?? null,
        ]);

        return [
            'success' => true,
            'data' => new ReviewResource($review),
            'message' => 'Review created successfully'
        ];
    }

    public function validatePurchase(User $user, int $productId): void
    {
        $hasPurchased = OrderDetail::whereHas('order', function($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->where('product_id', $productId)
            ->whereHas('order.statuses', function($query) {
                $query->where('statuses.id', self::COMPLETED_STATUS_ID);
            })
            ->exists();

        if (!$hasPurchased) {
            throw new \Exception('Bạn cần mua và nhận được sản phẩm trước khi đánh giá', 403);
        }
    }

    public function validateDuplicateReview(User $user, int $productId): void
    {
        $alreadyReviewed = Review::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->exists();

        if ($alreadyReviewed) {
            throw new \Exception('Bạn đã đánh giá sản phẩm này rồi', 403);
        }
    }
    public function updateReview(Review $review, array $data)
    {
        $review->update($data);
        return $review;
    }
    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteReview($id)
    {
        $review = Review::find($id);
        if (!$review) {
            return false; // Không tìm thấy
        }
        $review->delete(); // Xóa mềm
        return true;
    }
    
    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteReview($id)
    {
        $review = Review::withTrashed()->find($id);
        if (!$review) {
            return false;
        }
        $review->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

    public function forceDeleteReviewByIds(array $ids){
        $reviews = Review::withTrashed()->whereIn('id', $ids)->get();
        if ($reviews->isEmpty()) {
            return false;
        }
       
        return Review::withTrashed()->whereIn('id', $ids)->forceDelete();
    }

    // Khôi phục thương hiệu
    public function restore($id)
    {
        $review = Review::withTrashed()->find($id);
        if (!$review) {
            return false;
        }
        return $review->restore(); // Khôi phục dữ liệu
    }

    public function restoreReviewByIds(array $ids)
    {
        return Review::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }

    public function deleteReviewByIds(array $ids)
    {
        return Review::whereIn('id', $ids)->delete(); // Xóa mềm
    }

    public function getAllTrash($filters, $perPage)
    {
        $reviews = Review::onlyTrashed();

        if (!empty($filters['comment'])) {
            $reviews->where('comment', 'like', '%' . $filters['comment'] . '%');
        }
        return $reviews->paginate($perPage);
    }
}
<?php

namespace App\Services;

use App\Http\Resources\ReviewResource;
use App\Models\OrderDetail;
use App\Models\ReturnImage;
use App\Models\ReturnRequest;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ReturnRequestService
{
    public function create(array $data, ?array $images = null): ReturnRequest
    {
        $returnRequest = ReturnRequest::create([
            'order_detail_id' => $data['order_detail_id'],
            'user_id' => Auth::id(),
            'reason' => $data['reason'],
            'refund_method' => $data['refund_method'],
            'description' => $data['description'] ?? null,
            'status' => 'Chờ xử lý',
        ]);

        if ($images) {
            $this->storeImages($returnRequest->id, $images);
        }

        return $returnRequest->load([
            'user',
            'images',
            'orderDetail',
        ]);
    }



public function approve(ReturnRequest $returnRequest, ?string $note = null): ReturnRequest
{
    $returnRequest->update([
        'status' => 'Đã chấp nhận trả hàng',
        'approved_at' => now(),
        'description' => $note ?? $returnRequest->description,
    ]);

    return $returnRequest->fresh(['user', 'images']);
}

public function reject(ReturnRequest $returnRequest, ?string $note = null): ReturnRequest
{
    $returnRequest->update([
        'status' => 'Từ chối trả hàng',
        'description' => $note ?? $returnRequest->description,
    ]);

    return $returnRequest->fresh(['user', 'images']);
}


public function complete(ReturnRequest $returnRequest): ReturnRequest
{
    $returnRequest->update([
        'status' => 'Đã nhận hàng, hoàn tất xử lý',
        'received_at' => now(),
        'refunded_at' => now(), // Nếu có cột này
    ]);

    return $returnRequest->fresh(['user', 'images']);
}

 /**
     * Lưu ảnh trả hàng
     */
    protected function storeImages(int $returnRequestId, array $images): void
    {
        foreach ($images as $image) {
            $path = $image->store('return_images', 'public');

            ReturnImage::create([
                'return_request_id' => $returnRequestId,
                'image_path' => $path,
            ]);
        }
    }
   
}

   
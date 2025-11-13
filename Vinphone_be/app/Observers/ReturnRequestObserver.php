<?php

namespace App\Observers;

use App\Models\ReturnRequest;
use App\Models\ReturnRequestHistory;
use Illuminate\Support\Facades\Auth;

class ReturnRequestObserver
{
    /**
     * Handle the ReturnRequest "created" event.
     */
    public function created(ReturnRequest $returnRequest)
    {
        ReturnRequestHistory::create([
            'return_request_id' => $returnRequest->id,
            'status' => $returnRequest->status,
            'changed_by' => $returnRequest->user_id, // Người tạo đơn
            'changed_by_name' => $returnRequest->user->name,
            'changed_by_email' => $returnRequest->user->email,
            'changed_by_avatar' => $returnRequest->user->avatar,
            'note' => 'Yêu cầu hoàn trả được tạo',
            'changed_at' => now(),
        ]);
    }

    public function updated(ReturnRequest $returnRequest)
    {
        if ($returnRequest->isDirty('status')) {
            ReturnRequestHistory::create([
                'return_request_id' => $returnRequest->id,
                'status' => $returnRequest->status,
                'changed_by' => auth()->id(), // Admin hoặc người thay đổi
                'changed_by_name' => auth()->user()->name ?? null,
                'changed_by_email' => auth()->user()->email ?? null,
                'changed_by_avatar' => auth()->user()->avatar ?? null,
                'note' => $returnRequest->admin_note ?? 'Cập nhật trạng thái',
                'changed_at' => now(),
            ]);
        }
    }

    /**
     * Handle the ReturnRequest "deleted" event.
     */
    public function deleted(ReturnRequest $returnRequest): void
    {
        //
    }

    /**
     * Handle the ReturnRequest "restored" event.
     */
    public function restored(ReturnRequest $returnRequest): void
    {
        //
    }

    /**
     * Handle the ReturnRequest "force deleted" event.
     */
    public function forceDeleted(ReturnRequest $returnRequest): void
    {
        //
    }
}

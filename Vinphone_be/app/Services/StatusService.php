<?php

namespace App\Services;


use App\Models\Status;

use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class StatusService
{
    public function getStatuses($filters, $perPage)
    {
        $status = Status::query();

        if (!empty($filters['name'])) {
            $status->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $status->where('description', 'like', '%' . $filters['description'] . '%');
        }


        return $status->paginate($perPage);
    }

    public function createStatuses(array $data)
    {
       
        return Status::create($data);
    }

    public function updateStatuses(Status $status, array $data)
    {
        // Cập nhật Status Orders
        $status->update($data);

        return $status;
    }


    public function forceDeleteStatuses($id)
    {
        $status = Status::withTrashed()->find($id);

        if (!$status) {
            return false;
        }

        $status->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }



    public function softDeleteStatuses($id)
    {
        $status = Status::find($id);
        if (!$status) {
            return false;
        }
        return $status->delete();
    }

    // public function restoreStatusOrders($id)
    // {
    //     $statusOrder= Post::onlyTrashed()->find($id);
    //     return  $statusOrder->restore();
    // }

    public function restore($id)
    {
        $status  = Status::withTrashed()->find($id);
        if (!$status ) {
            return false;
        }
        return $status->restore(); // Khôi phục dữ liệu
    }

    // public function forceDeletePost($id)
    // {
    //     $post = Post::withTrashed()->find($id);

    // if (!$post) {
    //     return response()->json(['message' => 'Post not found'], 404);
    // }

    // // Xóa tất cả các liên kết tags trước khi xóa vĩnh viễn
    // $post->tags()->detach();

    // // Xóa ảnh nếu có
    // if ($post->image) {
    //     Storage::delete('public/' . $post->image);
    // }

    // // Xóa vĩnh viễn bài viết
    //  return $post->forceDelete();
    // }

    public function forceDeleteStatusesByIds(array $ids)
    {
        return Status::whereIn('id', $ids)->forceDelete();    

    }

    public function deleteStatusesByIds(array $ids)
    {
        return Status::whereIn('id', $ids)->delete();
    }

    
    public function restoreStatusesByIds(array $ids)
    {
        return Status::onlyTrashed()->whereIn('id', $ids)->restore();
    }

    public function getTrashStatuses($filters, $perPage)
    {
        $statuses = Status::onlyTrashed();

        if (!empty($filters['name'])) {
            $statuses->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $statuses->where('description', 'like', '%' . $filters['description'] . '%');
        }
        return  $statuses->paginate($perPage);
    }
}

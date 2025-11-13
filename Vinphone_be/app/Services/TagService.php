<?php

namespace App\Services;

use App\Models\Tag;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class TagService
{
    
    public function softDeleteTag($id)
    {
        $tag = Tag::find($id);
        if (!$tag) {
            return false;
        }
        return $tag->delete();
    }

    public function restoreTag($id)
    {
        $tag = Tag::onlyTrashed()->find($id);
        return $tag->restore();
    }

    public function forceDeleteTag($id)
    {
        $tag = Tag::withTrashed()->find($id);
        if (!$tag) {
            return false;
        }
       $tag ->forceDelete();
       return true;
    }
    public function forceDeleteTagsByIds(array $ids)
    {
        $tags = Tag::withTrashed()->whereIn('id', $ids)->get();
        if ($tags->isEmpty()) {
            return false;
        }    
        return Tag::withTrashed()->whereIn('id', $ids)->forceDelete();

    }

    public function deleteTagByIds(array $ids)
    {
        return Tag::whereIn('id', $ids)->delete();
    }

    
    public function restoreTagsByIds(array $ids)
    {
        return Tag::onlyTrashed()->whereIn('id', $ids)->restore();
    }

    public function getAllTrash($filters, $perPage)
    {
        $query = Tag::onlyTrashed();
        if (!empty($filters['name'])) {
            $query->where('name', 'like', '%' . $filters['name'] . '%');
        }
        return $query->paginate($perPage);
    }
}
<?php

namespace App\Services;


use App\Models\Comment;


class CommentService
{
    public function getComments($filters, $perPage)
    {
        $comments = Comment::with(['user']);

        if (!empty($filters['title'])) {
            $comments->where('title', 'like', '%' . $filters['title'] . '%');
        }

        if (!empty($filters['content'])) {
            $comments->where('content', 'like', '%' . $filters['content'] . '%');
        }

        if (!empty($filters['active'])) {
            $comments->where('active', $filters['active']);
        }

        return $comments->paginate($perPage);
    }

    public function createComment($data)
    {
        return Comment::create($data);
    }

    public function forceDeleteComment($id)
    {
        return Comment::withTrashed()->find($id)->forceDelete();
    }

    public function restoreComment($id)
    {
        return Comment::withTrashed()->find($id)->restore();
    }
    public function forceDeleteCommentByIds($ids)
    {
        return Comment::whereIn('id', $ids)->forceDelete();
    }

    public function restoreCommentByIds($ids)
    {
        return Comment::withTrashed()->whereIn('id', $ids)->restore();
    }

    public function deleteCommentByIds($ids)
    {
        return Comment::whereIn('id', $ids)->delete();
    }

    public function softDeleteComment($id)
    {
        return Comment::find($id)->delete();
    }
    public function getTrashComments($filters, $perPage)
    {
        $comments = Comment::onlyTrashed();

        if (!empty($filters['title'])) {
            $comments->where('title', 'like', '%' . $filters['title'] . '%');
        }

        if (!empty($filters['content'])) {
            $comments->where('content', 'like', '%' . $filters['content'] . '%');   

        }
        if (!empty($filters['active'])) {
            $comments->where('active', $filters['active']);
        }

        return $comments->paginate($perPage);
    }

    
}

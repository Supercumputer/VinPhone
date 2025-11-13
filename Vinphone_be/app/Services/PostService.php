<?php

namespace App\Services;

use App\Models\Album;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PostService
{
    public function getPosts($filters, $perPage)
{
    $posts = Post::with(['user', 'comments', 'tags'])->where('active', 1);

    if (!empty($filters['title'])) {
        $posts->where('title', 'like', '%' . $filters['title'] . '%');
    }

    if (!empty($filters['content'])) {
        $posts->where('content', 'like', '%' . $filters['content'] . '%');
    }

    if (!empty($filters['active'])) {
        $posts->where('active', $filters['active']);
    }

    return $posts->paginate($perPage);
}

public function getPostsByAdmin($filters, $perPage)
{
    $posts = Post::with(['user', 'comments', 'tags']);

    if (!empty($filters['title'])) {
        $posts->where('title', 'like', '%' . $filters['title'] . '%');
    }

    if (!empty($filters['content'])) {
        $posts->where('content', 'like', '%' . $filters['content'] . '%');
    }

    if (!empty($filters['active'])) {
        $posts->where('active', $filters['active']);
    }

    return $posts->paginate($perPage);
}

    public function createPost(array $data)
    {
        if (!empty($data['image']) && $data['image'] instanceof UploadedFile) {
            $path = $data['image']->store('images', 'public'); // Lưu vào storage/app/public/
            $data['image'] = $path; // Lưu đường dẫn vào DB
        }

        // Tạo Post
        $post = Post::create($data);

        // Mảng chứa ID của tất cả tags cần gán vào post
        // 6️⃣ Gán tags (nếu có)
        // Gán tags có sẵn
        $tagIds = $data['tags'] ?? [];

        // Tạo tags mới nếu có
        if (!empty($data['tagsNew'])) {
            foreach ($data['tagsNew'] as $tagName) {
                $tag = Tag::firstOrCreate(
                    ['name' => $tagName, 'type' => 'post'],
                    ['slug' => Str::slug($tagName)]
                );
                $tagIds[] = $tag->id;
            }
        }

        // Gán tất cả tags vào bài viết
        if (!empty($tagIds)) {
            $post->tags()->sync($tagIds);
        }

        return $post;
    }







    public function updatePost(Post $post, array $data)
    {
        // Xử lý upload ảnh chính (nếu có)
        if (!empty($data['image']) && $data['image'] instanceof UploadedFile) {
            if ($post->image) {
                Storage::disk('public')->delete($post->image);
            }
            $path = $data['image']->store('images', 'public');
            $data['image'] = $path;
        }
        $post->update($data);

        // Xử lý tags
        $tagIds = $data['tags'] ?? []; // Lấy danh sách tag có sẵn

        // Xử lý tags mới
        if (!empty($data['tagsNew'])) {
            foreach ($data['tagsNew'] as $tagName) {
                $tag = Tag::firstOrCreate(
                    ['name' => $tagName, 'type' => 'post'],
                    ['slug' => Str::slug($tagName)]
                );
                $tagIds[] = $tag->id;
            }
        }

        // Gán tất cả tags vào post
        if (!empty($tagIds)) {
            $post->tags()->sync($tagIds);
        }
        return $post;
    }


    public function softDeletePost($id)
    {
        $post = Post::find($id);
        if (!$post) {
            return false;
        }
        return $post->delete();
    }

    public function softDeletePostsByIds(array $ids)
    {
        return Post::whereIn('id', $ids)->delete();
    }

    public function restorePost($id)
    {
        $post = Post::onlyTrashed()->find($id);
        return $post->restore();
    }

    public function forceDeletePost($id)
    {
        $post = Post::withTrashed()->find($id);

        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        // Xóa tất cả các liên kết tags trước khi xóa vĩnh viễn
        $post->tags()->detach();

        // Xóa ảnh nếu có
        if ($post->image) {
            Storage::delete('public/' . $post->image);
        }

        // Xóa vĩnh viễn bài viết
        return $post->forceDelete();
    }

    public function forceDeletePostsByIds(array $ids)
    {
        return Post::whereIn('id', $ids)->forceDelete();

    }

    public function deletePostByIds(array $ids)
    {
        return Post::whereIn('id', $ids)->delete();
    }


    public function restorePostsByIds(array $ids)
    {
        return Post::onlyTrashed()->whereIn('id', $ids)->restore();
    }

    public function getTrashPosts($filters, $perPage)
    {
        $query = Post::onlyTrashed()->with(['user', 'comments', 'tags']);
        if (!empty($filters['title'])) {
            $query->where('title', 'like', '%' . $filters['title'] . '%');
        }
        if (!empty($filters['content'])) {
            $query->where('content', 'like', '%' . $filters['content'] . '%');
        }
        return $query->paginate($perPage);
    }
}

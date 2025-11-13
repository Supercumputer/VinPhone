<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    protected $isAdmin;

    public function __construct($resource, $isAdmin = false)
    {
        parent::__construct($resource);
        $this->isAdmin = $isAdmin;
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'post_category_id' => $this->post_category_id,
            'post_category.name' => optional($this->post_category)->name,
            'title' => $this->title,
            'content' => $this->content,
            'image' => $this->image ? asset('storage/' . $this->image) : null,

            'comments' => CommentResource::collection(
                $this->whenLoaded('comments', function () {
                    return $this->isAdmin ? $this->comments : $this->comments->where('active', 1);
                })
            ),

            'user' => [
                'id' => $this->user_id,
                'name' => optional($this->user)->name,
            ],

            'favorites_count' => $this->favorites_count , 
            'views' => $this->views,
            'active' => $this->active,

            'tags' => TagResource::collection($this->whenLoaded('tags')),

            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}

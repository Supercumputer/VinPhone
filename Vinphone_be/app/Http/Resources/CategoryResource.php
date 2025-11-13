<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'parent.name'   => $this->parent->name ?? null,
            'brands'    => BrandResource::collection($this->brands),
            'name'        => $this->name,
            'description' => $this->description,
            'image'   => $this->image ? asset('storage/' . $this->image) : null,
            'active'      => $this->active,
            'parent_id'   => $this->parent_id,
            'created_at'  => $this->created_at->format('Y-m-d H:i:s'),
        ];
    }
}

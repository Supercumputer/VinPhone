<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'                    => $this->id,
            'sku'                   => $this->sku,
            'name'                  => $this->name,
            'short_description'     => $this->short_description,
            'img_path'              => $this->img_path ? asset('storage/' . $this->img_path) : null,
            'price'                 => $this->price,
            'stock'                 => $this->stock,
            'views'                 => $this->views,
            'categories'            => CategoryResource::collection($this->whenLoaded('categories')),
            'tags'                  => TagResource::collection($this->whenLoaded('tags')),
            'brand'                 => new BrandResource($this->whenLoaded('brand')),
            'type'                  => $this->type,
            'rollback_sale_type'   => $this->rollback_sale_type,
            'rollback_sale_value'  => $this->rollback_sale_value,
            'active'                => $this->active,
        ];
    }
}

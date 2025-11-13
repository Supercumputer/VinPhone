<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BrandResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'image'   => $this->image ? asset('storage/' . $this->image) : null,
            'active'      => $this->active,
            'created_at'  => optional($this->created_at)->format('Y-m-d H:i:s'),
            // 'updated_at'  => optional($this->created_at)->format('Y-m-d H:i:s'),
            'deleted_at'  => optional($this->created_at)->format('Y-m-d H:i:s'),
        ];
    }
}

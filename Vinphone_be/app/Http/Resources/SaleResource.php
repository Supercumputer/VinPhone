<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SaleResource extends JsonResource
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
            'start_time' => $this->start_time ? Carbon::parse($this->start_time)->format('Y-m-d H:i:s') : null,
            'end_time' => $this->end_time ? Carbon::parse($this->end_time)->format('Y-m-d H:i:s') : null,
            'active' => $this->active,
            'status_action'=> $this->status_action,
            'created_at' => $this->created_at->format('Y-m-d H:i:s'),
        ];
    }
}

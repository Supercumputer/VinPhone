<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Str;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'name'          => $this->name,
            'email'         => $this->email,
            'phone'         => $this->phone,
            'gender'        => $this->gender,
            'birthday'      => $this->birthday,
            'avatar'        => $this->resolveAvatar(),
            'active'        => $this->active,
            'roles'         => $this->roles->map(function ($role) {
                return [
                    'id' => $role->id,
                    'name' => $role->name,
                    'display_name' => $role->display_name
                ];
            }),
            'default_address' => $this->when($this->addresses->isNotEmpty(), function () {
                return $this->addresses->firstWhere('is_default', true) ?? null;
            }),
            'created_at'    => $this->created_at ? $this->created_at->toDateTimeString() : null,
            'updated_at'    => $this->updated_at ? $this->updated_at->toDateTimeString() : null,
        ];
    }

    protected function resolveAvatar()
    {
        if (!$this->avatar) {
            return null; // Trả về null nếu không có avatar
        }

        // Kiểm tra nếu avatar là URL đầy đủ (bắt đầu bằng http:// hoặc https://)
        if (Str::startsWith($this->avatar, ['http://', 'https://'])) {
            return $this->avatar; // Trả về URL nguyên gốc
        }

        // Nếu là đường dẫn cục bộ, thêm tiền tố storage
        return asset('storage/' . $this->avatar);
    }
}

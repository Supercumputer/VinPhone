<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Services\EsgooService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AddressController extends Controller
{
    public function index(Request $request)
    {
        $addresses = $request->user()->addresses()
            ->orderBy('is_default', 'desc')
            ->get()
            ->map(function ($address) {
                return [
                    'id' => $address->id,
                    'province_id' => $address->province_id,
                    'district_id' => $address->district_id,
                    'ward_id' => $address->ward_id,
                    'street' => $address->street,
                    'full_address' => $address->full_address,
                    'receiver_name' => $address->receiver_name,
                    'receiver_phone' => $address->receiver_phone,
                    'is_default' => (bool)$address->is_default,
                    'created_at' => $address->created_at->toDateTimeString()
                ];
            });

        return response()->json(['success' => true, 'data' => $addresses]);
    }

    public function store(Request $request, EsgooService $esgoo)
    {
        $validated = $request->validate([
            'province_id' => 'required',
            'district_id' => 'required',
            'ward_id' => 'required',
            'street' => 'required|max:255',
            'receiver_name' => 'required|string|max:255',
            'receiver_phone' => 'required|string|max:22',
            'is_default' => 'sometimes|boolean'
        ]);

        $province = $esgoo->getProvinceById($validated['province_id']);
        $district = $esgoo->getDistrictById($validated['province_id'], $validated['district_id']);
        $ward = $esgoo->getWardById($validated['district_id'], $validated['ward_id']);

        return DB::transaction(function () use ($request, $validated, $province, $district, $ward) {
            $user = $request->user();
            $addressCount = $user->addresses()->count();

            // Xác định trạng thái is_default
            if ($addressCount === 0) {
                $isDefault = true; // Địa chỉ đầu tiên luôn là mặc định
            } else {
                $isDefault = $request->input('is_default', false);
                // Nếu đặt làm mặc định, cập nhật các địa chỉ cũ
                if ($isDefault) {
                    $user->addresses()->update(['is_default' => false]);
                }
            }

            $address = $user->addresses()->create([
                'province_id' => $validated['province_id'],
                'district_id' => $validated['district_id'],
                'ward_id' => $validated['ward_id'],
                'street' => $validated['street'],
                'province_name' => $province['name'],
                'district_name' => $district['name'],
                'ward_name' => $ward['name'],
                'receiver_name' => $validated['receiver_name'],
                'receiver_phone' => $validated['receiver_phone'],
                'is_default' => $isDefault
            ]);


            return response()->json($address, 201);
        });
    }

    public function setDefault(Request $request, Address $address)
    {
        if ($address->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Không có quyền'], 403);
        }

        DB::transaction(function () use ($request, $address) {
            $request->user()->addresses()->update(['is_default' => false]);
            $address->update(['is_default' => true]);
        });

        return response()->json(['message' => 'Thành công']);
    }

    public function update(Request $request, Address $address, EsgooService $esgoo)
    {
        if ($address->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Không có quyền'], 403);
        }

        $validated = $request->validate([
            'province_id' => 'sometimes',
            'district_id' => 'sometimes',
            'ward_id' => 'sometimes',
            'street' => 'sometimes|max:255',
            'receiver_name' => 'sometimes|string|max:255',
            'receiver_phone' => 'sometimes|string|max:22',
            'is_default' => 'sometimes|boolean'
        ]);

        return DB::transaction(function () use ($request, $address, $validated, $esgoo) {
            $isDefault = $validated['is_default'] ?? $address->is_default;

            if ($isDefault) {
                $request->user()->addresses()
                    ->where('id', '!=', $address->id)
                    ->update(['is_default' => false]);
            }

            // Cập nhật thông tin cơ bản
            $address->update([
                'receiver_name' => $validated['receiver_name'] ?? $address->receiver_name,
                'receiver_phone' => $validated['receiver_phone'] ?? $address->receiver_phone,
                'is_default' => $isDefault
            ]);

            // Xử lý cập nhật địa chỉ nếu có thay đổi
            if (isset($validated['province_id'])) {
                // ... (Xác thực và cập nhật thông tin địa chỉ)
            }

            return response()->json(['message' => 'Cập nhật thành công', 'address' => $address]);
        });
    }

    public function destroy(Request $request, Address $address)
    {
        if ($address->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Không có quyền'], 403);
        }

        DB::transaction(function () use ($address) {
            $wasDefault = $address->is_default;
            $address->delete();

            if ($wasDefault) {
                $newDefault = $address->user->addresses()->first();
                if ($newDefault) {
                    $newDefault->update(['is_default' => true]);
                }
            }
        });

        return response()->json(['message' => 'Xóa thành công']);
    }
}

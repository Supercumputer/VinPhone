<?php

namespace App\Services;
use App\Models\Cart;
use App\Models\CartDetail;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class CartDetailService
{
    public function getAllCartDetails()
    {
        return CartDetail::with(['user', 'product', 'variant'])->get();
    }
    public function createOrUpdateCartDetail(array $data)
    {
        // ✅ Kiểm tra xem sản phẩm đã có trong giỏ hàng chưa
        $cartDetail = CartDetail::where('cart_id', $data['cart_id'])
            ->where('product_id', $data['product_id'])
            ->when(isset($data['variant_id']), function ($query) use ($data) {
                return $query->where('variant_id', $data['variant_id']);
            })
            ->first();

        if ($cartDetail) {
            // ✅ Nếu đã có, cộng thêm số lượng sản phẩm
            $cartDetail->increment('quantity', $data['quantity']);
        } else {
            // ✅ Nếu chưa có, tạo mới
            $cartDetail = CartDetail::create($data);
        }

        return $cartDetail;
    }

    public function updateCartDetail($id, array $data)
    {
        $cartDetail = CartDetail::findOrFail($id);
        $cartDetail->update($data);
        return $cartDetail;
    }

    public function deleteCartDetail($id)
    {
        $cartDetail = CartDetail::findOrFail($id);
        return $cartDetail->delete();
    }
}



<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartDetail;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;

class CartService
{
    // public function getCarts($userId)
    // {
    //     $carts = Cart::with([
    //         'cartDetails.product', // Lấy thông tin sản phẩm
    //         'cartDetails.productVariant.attributeValues' // Lấy cả biến thể (nếu có)
    //     ])
    //         ->where('user_id', $userId)
    //         ->first();

    //     if (!$carts) {
    //         return [];
    //     }

    //     foreach ($carts->cartDetails as $cartDetail) {

    //         $updatedQuantity = $cartDetail->quantity;

    //         if ($cartDetail->product->type == 'variable') {

    //             if ($cartDetail->productVariant->stock < $cartDetail->quantity) {
    //                 $updatedQuantity = $cartDetail->productVariant->stock;
    //             }
    //         } else {
    //             if ($cartDetail->product->stock < $cartDetail->quantity) {
    //                 $updatedQuantity = $cartDetail->product->stock;
    //             }
    //         }

    //         // Nếu quantity thay đổi thì mới update
    //         if ($updatedQuantity != $cartDetail->quantity) {
    //             $cartDetail->quantity = $updatedQuantity;
    //             CartDetail::where('id', $cartDetail->id)->update(['quantity' => $updatedQuantity]);
    //         }

    //         if (!str_contains($cartDetail->product->img_path, 'storage/')) {
    //             $cartDetail->product->img_path = asset('storage/' . $cartDetail->product->img_path);
    //         } else {
    //             $cartDetail->product->img_path = asset($cartDetail->product->img_path);
    //         }
    //     }

    //     return $carts->cartDetails;
    // }

    // public function getCarts($userId)
    // {
    //     $carts = Cart::with([
    //         'cartDetails.product' => function ($query) {
    //             $query->select('id', 'name', 'slug', 'price', 'brand_id', 'img_path', 'sku', 'sale_price', 'sale_percent', 'stock', 'short_description', 'created_at', 'type', 'active');
    //         },
    //         'cartDetails.product.brand:id,name',
    //         'cartDetails.product.categories:id,name',
    //         'cartDetails.productVariant.attributeValues'
    //     ])
    //         ->where('user_id', $userId)
    //         ->first();

    //     if (!$carts) {
    //         return [];
    //     }

    //     foreach ($carts->cartDetails as $cartDetail) {
    //         // Bỏ qua nếu không có product hoặc productVariant (đã bị xóa mềm)
    //         $product = $cartDetail->product;
    //         $variant = $cartDetail->productVariant;

    //         if (!$product || $product->active == 0) {
    //             continue;
    //         }

    //         if ($product->type == 'variable') {
    //             if (!$variant || $variant->active == 0) {
    //                 continue;
    //             }
    //         }
    //         $updatedQuantity = $cartDetail->quantity;

    //         if ($cartDetail->product->type == 'variable') {
    //             if ($cartDetail->productVariant->stock < $cartDetail->quantity) {
    //                 $updatedQuantity = $cartDetail->productVariant->stock;
    //             }
    //         } else {
    //             if ($cartDetail->product->stock < $cartDetail->quantity) {
    //                 $updatedQuantity = $cartDetail->product->stock;
    //             }
    //         }

    //         if ($updatedQuantity != $cartDetail->quantity) {
    //             $cartDetail->quantity = $updatedQuantity;
    //             CartDetail::where('id', $cartDetail->id)->update(['quantity' => $updatedQuantity]);
    //         }

    //         if (!str_contains($cartDetail->product->img_path, 'storage/')) {
    //             $cartDetail->product->img_path = asset('storage/' . $cartDetail->product->img_path);
    //         } else {
    //             $cartDetail->product->img_path = asset($cartDetail->product->img_path);
    //         }
    //     }

    //     // Lọc ra những cartDetail còn product và (nếu là biến thể thì phải có variant)
    //     $cartDetails = $carts->cartDetails->filter(function ($cartDetail) {
    //         return $cartDetail->product &&
    //             ($cartDetail->product->type != 'variable' || $cartDetail->productVariant);
    //     })->values();

    //     return $cartDetails;
    // }

    public function getCarts($userId)
    {
        $carts = Cart::with([
            'cartDetails.product' => function ($query) {
                $query->select('id', 'name', 'slug', 'price', 'brand_id', 'img_path', 'sku', 'sale_price', 'sale_percent', 'stock', 'short_description', 'created_at', 'type', 'active');
            },
            'cartDetails.product.brand:id,name',
            'cartDetails.product.categories:id,name',
            'cartDetails.productVariant.attributeValues'
        ])
            ->where('user_id', $userId)
            ->first();

        if (!$carts) {
            return [];
        }

        // Lặp qua cartDetails và kiểm tra điều kiện từng sản phẩm và biến thể
        $cartDetails = $carts->cartDetails->map(function ($cartDetail) {
            $product = $cartDetail->product;
            $variant = $cartDetail->productVariant;

            // Bỏ qua nếu không có product hoặc product không active
            if (!$product || $product->active == 0) {
                return null; // Trả về null để loại bỏ sản phẩm không hợp lệ
            }

            // Nếu là sản phẩm biến thể, kiểm tra biến thể có tồn tại và active không
            if ($product->type == 'variable') {
                if (!$variant || $variant->active == 0) {
                    return null; // Trả về null nếu biến thể không hợp lệ
                }
            }

            // Kiểm tra số lượng đã cập nhật (dựa trên tồn kho)
            $updatedQuantity = $cartDetail->quantity;
            if ($product->type == 'variable') {
                if ($variant->stock < $updatedQuantity) {
                    $updatedQuantity = $variant->stock;
                }
            } else {
                if ($product->stock < $updatedQuantity) {
                    $updatedQuantity = $product->stock;
                }
            }

            // Cập nhật lại số lượng trong CSDL nếu có thay đổi
            if ($updatedQuantity != $cartDetail->quantity) {
                $cartDetail->quantity = $updatedQuantity;
                CartDetail::where('id', $cartDetail->id)->update(['quantity' => $updatedQuantity]);
            }

            // Kiểm tra đường dẫn ảnh
            if (!str_contains($product->img_path, 'storage/')) {
                $product->img_path = asset('storage/' . $product->img_path);
            } else {
                $product->img_path = asset($product->img_path);
            }

            return $cartDetail; // Trả về cartDetail hợp lệ
        });

        // Lọc những cartDetail hợp lệ (null là những sản phẩm không hợp lệ)
        $cartDetails = $cartDetails->filter(function ($cartDetail) {
            return $cartDetail !== null;
        })->values();

        return $cartDetails;
    }


    public function getCartsLocal($productIds, $productVariantIds)
    {
        try {

            if (empty($productIds)) {
                return [];
            }

            $products = Product::with(['categories:id,name', 'brand:id,name'])->select(
                'id',
                'name',
                'slug',
                'price',
                'img_path',
                'brand_id',
                'sku',
                'sale_price',
                'sale_percent',
                'stock',
                'short_description',
                'created_at',
                'type',
                'active',
                'deleted_at'
            )->whereIn('id', $productIds)->get()->map(function ($product) {
                $product->img_path = asset('storage/' . $product->img_path);
                return $product;
            });

            $productVariants = [];

            if (!empty($productVariantIds)) {
                $productVariants = ProductVariant::with('attributeValues')->whereIn('id', $productVariantIds)->get();
            }

            return [
                'products' => $products,
                'productVariants' => $productVariants
            ];
            
        } catch (\Throwable $th) {
            return [];
        }
    }

    public function addToCart($data)
    {
        try {

            $cart = Cart::where('user_id', $data['user_id'])->first();

            if (empty($cart)) {
                $cart = Cart::create([
                    'user_id' => $data['user_id']
                ]);
            }

            $cartDetail = CartDetail::where('cart_id', $cart->id)
                ->where('product_id', $data['product_id'])
                ->where('product_variant_id', $data['product_variant_id'] ?? null)
                ->first();

            if ($cartDetail) {
                $cartDetail->increment('quantity', $data['quantity'] ?? 1);
            } else {
                CartDetail::create([
                    'cart_id' => $cart->id,
                    'product_id' => $data['product_id'],
                    'product_variant_id' => $data['product_variant_id'] ?? null,
                    'quantity' => $data['quantity'] ?? 1
                ]);
            }

            return true;
        } catch (\Throwable $th) {
            return false;
        }
    }

    public function removeFromCart($data)
    {
        try {

            $cart = Cart::where('user_id', $data['user_id'])->first();

            if (!$cart) {
                return false;
            }

            $cartDetail = CartDetail::where('cart_id', $cart->id)
                ->where('product_id', $data['product_id'])
                ->where('product_variant_id', $data['product_variant_id'] ?? null)
                ->first();

            if ($cartDetail) {
                $cartDetail->delete();
                return true;
            }
        } catch (\Throwable $th) {
            return false;
        }
    }

    public function removeAllCart($data)
    {
        try {

            $cart = Cart::where('user_id', $data['user_id'])->first();

            if (!$cart) {
                return false;
            }

            CartDetail::where('cart_id', $cart->id)->delete();

            return true;
        } catch (\Throwable $th) {
            return false;
        }
    }

    public function removeAllcartSelect($data)
    {
        // return $data;
        try {
            $cart = Cart::where('user_id', $data['user_id'])->first();

            if (!$cart) {
                return false;
            }

            $productIds = $data['products'];

            if (!$productIds) {
                return false;
            }

            foreach ($productIds as $product) {
                $product_id = $product['product_id'];
                $product_variant_id = $product['product_variant_id'] ?? null; // Nếu không có `product_variant_id`, mặc định là null

                // Tìm chi tiết giỏ hàng có sản phẩm và biến thể tương ứng
                $cartDetail = CartDetail::where('cart_id', $cart->id)
                    ->where('product_id', $product_id)
                    ->where('product_variant_id', $product_variant_id)
                    ->first();

                // Nếu tìm thấy sản phẩm, xóa
                if ($cartDetail) {
                    $cartDetail->delete();
                }
            }

            return true;
        } catch (\Throwable $th) {
            return false;
        }
    }

    //Giảm số lượng sản phẩm trong giỏ hàng
    public function updateDecreaseQuantityProduct($data)
    {

        DB::beginTransaction();

        try {
            collect($data)->each(function ($item) {
                if (!empty($item['product_variant_id'])) {
                    $variant = ProductVariant::find($item['product_variant_id']);
                    if ($variant && $variant->stock >= $item['quantity']) {
                        $variant->increment('stock', $item['quantity']);
                    } else {
                        return [
                            'success' => false,
                            'message' => "Không đủ hàng cho sản phẩm ID: {$item['product_id']} với biến thể ID: {$item['product_variant_id']}"
                        ];
                    }
                } else {
                    $product = Product::find($item['product_id']);
                    if ($product && $product->stock >= $item['quantity']) {
                        $product->increment('stock', $item['quantity']);
                    } else {
                        return [
                            'success' => false,
                            'message' => "Không đủ hàng cho sản phẩm ID: {$item['product_id']}"
                        ];
                    }
                }
            });

            DB::commit(); // Xác nhận thay đổi

            return [
                'success' => true,
                'message' => "Cập nhật kho thành công"
            ];
        } catch (\Exception $e) {
            DB::rollBack(); // Hoàn tác nếu có lỗi
            return [
                'success' => false,
                'message' => "Có lỗi xảy ra: " . $e->getMessage()
            ];
        }
    }

    //Tăng số lượng sản phẩm trong giỏ hàng
    public function updateIncreaseQuantityProduct($data)
    {
        DB::beginTransaction();

        try {
            collect($data)->each(function ($item) {
                if (!empty($item['product_variant_id'])) {
                    $variant = ProductVariant::find($item['product_variant_id']);
                    if ($variant) {
                        // Cộng thêm số lượng vào stock của biến thể sản phẩm
                        $variant->increment('stock', $item['quantity']);
                    } else {
                        return [
                            'success' => false,
                            'message' => "Sản phẩm ID: {$item['product_id']} với biến thể ID: {$item['product_variant_id']} không tồn tại"
                        ];
                    }
                } else {
                    $product = Product::find($item['product_id']);
                    if ($product) {
                        // Cộng thêm số lượng vào stock của sản phẩm
                        $product->increment('stock', $item['quantity']);
                    } else {
                        return [
                            'success' => false,
                            'message' => "Sản phẩm ID: {$item['product_id']} không tồn tại"
                        ];
                    }
                }
            });

            DB::commit(); // Xác nhận thay đổi

            return [
                'success' => true,
                'message' => "Cập nhật kho thành công"
            ];
        } catch (\Exception $e) {
            DB::rollBack(); // Hoàn tác nếu có lỗi
            return [
                'success' => false,
                'message' => "Có lỗi xảy ra: " . $e->getMessage()
            ];
        }
    }

    public function updateQuantity($data)
    {
        try {
            // 🛒 1️⃣ Tìm giỏ hàng của user
            $cart = Cart::where('user_id', $data['user_id'])->first();

            if (!$cart) {
                return false;
            }

            // 🛍 2️⃣ Tìm sản phẩm trong giỏ hàng
            $cartDetail = CartDetail::where('cart_id', $cart->id)
                ->where('product_id', $data['product_id'])
                ->where('product_variant_id', $data['product_variant_id'] ?? null)
                ->first();

            if (!$cartDetail) {
                return false;
            }

            // 🔄 3️⃣ Nếu quantity <= 0 ➝ Xóa sản phẩm khỏi giỏ hàng
            if ($data['quantity'] <= 0) {
                $cartDetail->delete();
                return true;
            }

            // 🔼🔽 4️⃣ Cập nhật số lượng sản phẩm
            $cartDetail->update(['quantity' => $data['quantity']]);

            return true;
        } catch (\Throwable $th) {

            return false;
        }
    }

    public function merCart($data)
    {
        try {
            DB::beginTransaction();

            $cart = Cart::where('user_id', $data['user_id'])->first();

            if (!$cart) {
                $cart = Cart::create([
                    'user_id' => $data['user_id']
                ]);
            }

            foreach ($data['carts'] as $item) {
                $cartDetail = CartDetail::where('cart_id', $cart->id)
                    ->where('product_id', $item['product_id'])
                    ->where('product_variant_id', $item['product_variant_id'] ?? null)
                    ->first();

                if ($cartDetail) {
                    $cartDetail->increment('quantity', $item['quantity'] ?? 1);
                } else {
                    CartDetail::create([
                        'cart_id' => $cart->id,
                        'product_id' => $item['product_id'],
                        'product_variant_id' => $item['product_variant_id'] ?? null,
                        'quantity' => $item['quantity'] ?? 1
                    ]);
                }
            }

            DB::commit();
            return true;
        } catch (\Throwable $th) {
            DB::rollBack();
            return false;
        }
    }

    public function checkCart($data)
    {
        try {
            foreach ($data as $item) {
                // Lấy product trước
                $product = Product::withTrashed()->find($item['product_id']);

                if (!$product || $product->trashed()) {
                    return [
                        'success' => false,
                        'message' => "Sản phẩm không tồn tại hoặc đã bị xóa"
                    ];
                }

                if ($product->active == 0) {
                    return [
                        'success' => false,
                        'message' => "Sản phẩm không còn khả dụng"
                    ];
                }

                // Nếu là sản phẩm có biến thể thì mới check tiếp variant
                if (!empty($item['product_variant_id'])) {
                    $variant = ProductVariant::withTrashed()->find($item['product_variant_id']);

                    if (!$variant || $variant->trashed()) {
                        return [
                            'success' => false,
                            'message' => "Biến thể sản phẩm không tồn tại hoặc đã bị xóa"
                        ];
                    }

                    if ($variant->active == 0) {
                        return [
                            'success' => false,
                            'message' => "Biến thể sản phẩm không còn khả dụng"
                        ];
                    }

                    if ($variant->stock < $item['quantity']) {
                        return [
                            'success' => false,
                            'message' => "Không đủ hàng cho sản phẩm"
                        ];
                    }
                } else {
                    // Sản phẩm không có biến thể → kiểm tra stock của chính sản phẩm
                    if ($product->stock < $item['quantity']) {
                        return [
                            'success' => false,
                            'message' => "Không đủ hàng cho sản phẩm"
                        ];
                    }
                }
            }

            return [
                'success' => true,
                'message' => "Tất cả sản phẩm đều còn đủ hàng và khả dụng"
            ];
        } catch (\Throwable $th) {
            return [
                'success' => false,
                'message' => "Có lỗi xảy ra: " . $th->getMessage()
            ];
        }
    }


    // public function checkCart($data)
    // {
    //     try {
    //         foreach ($data as $item) {

    //             if ($item['product_variant_id']) {
    //                 $productVariant = ProductVariant::find($item['product_variant_id']);
    //                 if ($productVariant && $productVariant->stock < $item['quantity']) {
    //                     return [
    //                         'success' => false,
    //                         'message' => "Không đủ hàng cho sản phẩm"
    //                     ];
    //                 } 
    //             } else {
    //                 $product = Product::find($item['product_id']);
    //                 if ($product && $product->stock < $item['quantity']) {
    //                     return [
    //                         'success' => false,
    //                         'message' => "Không đủ hàng cho sản phẩm"
    //                     ];
    //                 } 
    //             }
    //         }

    //         return [
    //             'success' => true,
    //             'message' => "Sản phẩm còn đủ hàng"
    //         ];
    //     } catch (\Throwable $th) {

    //         return [
    //             'success' => false,
    //             'message' => "Có lỗi xảy ra: " . $th->getMessage()
    //         ];
    //     }
    // }
}

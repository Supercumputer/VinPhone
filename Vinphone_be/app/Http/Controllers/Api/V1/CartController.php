<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\CartService;
use Illuminate\Http\Request;

class CartController extends Controller
{

    protected $cartService;

    public function __construct(CartService $cartService)
    {
        $this->cartService = $cartService;
    }

    public function getCartByUserId($id)
    {
        $userId = $id;

        $result = $this->cartService->getCarts($userId);

        return response()->json([
            'success' => true,
            'data' => $result
        ], 200);
    }

    public function getCartLocal(Request $request)
    {

        $productIds = explode(",", $request->query('productIds', ''));

        $productVariantIds = explode(",", $request->query('variantIds', ''));

        // Lọc bỏ giá trị rỗng (nếu không có biến thể)
        $productIds = array_filter($productIds);

        $productVariantIds = array_filter($productVariantIds);


        $result = $this->cartService->getCartsLocal($productIds, $productVariantIds);

        return response()->json([
            'success' => true,
            'data' => $result
        ], 200);
    }

    public function addToCart(Request $request)
    {
        $data = $request->all();

        $result = $this->cartService->addToCart($data);

        return response()->json([
            'success' => $result,
        ], 200);
    }

    public function removeFromCart(Request $request)
    {
        $data = $request->all();

        $result = $this->cartService->removeFromCart($data);

        return response()->json([
            'success' => $result,
        ], 200);
    }

    public function removeAllCart(Request $request)
    {
        $data = $request->all();

        $result = $this->cartService->removeAllCart($data);

        return response()->json([
            'success' => $result,
        ], 200);
    }

    public function removeAllSelect(Request $request)
    {
        $data = $request->all();

        $result = $this->cartService->removeAllcartSelect($data);

        return response()->json([
            'success' => $result,
        ], 200);
    }

    public function updateCartQuantity(Request $request)
    {
        $data = $request->all();

        $result = $this->cartService->updateQuantity($data);

        return response()->json([
            'success' => $result,
        ], 200);
    }

    public function updateIncreaseStockProduct(Request $request)
    {

        $data = $request->all();

        $result = $this->cartService->updateIncreaseQuantityProduct($data);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
        ], 200);
    }

    public function merCarts(Request $request)
    {
        $data = $request->all();

        $result = $this->cartService->merCart($data);

        return response()->json([
            'success' => $result,
            'message' => $result ? 'Merge cart thành công' : 'Merge cart thất bại',
        ], 200);
    }

    public function checkCart(Request $request)
    {
        $data = $request->all();

        $result = $this->cartService->checkCart($data);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ], 200);
    }
}

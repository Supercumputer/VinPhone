<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Services\ProductVariantService;
use Illuminate\Http\Request;

class ProductVariantController extends Controller
{
    protected $productVariantService;

    public function __construct(ProductVariantService $productVariantService)
    {
        $this->productVariantService = $productVariantService;
    }
    /**
     * Display a listing of the resource.
     */
    public function deleteSoftById(string $id)
    {
        $result = $this->productVariantService->deleteSoftProductVariantById($id);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function deleteById(string $id)
    {
        $result = $this->productVariantService->deleteProductVariantsById($id);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $result = $this->productVariantService->destroyProductVariantsByIds($ids);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ], 200);
    }

    public function destroyByIds(Request $request){
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $result = $this->productVariantService->destroyProductVariantsByIds($ids);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function restore(string $id)
    {
        $result = $this->productVariantService->restoreProductVariant($id);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $result = $this->productVariantService->restoreProductVariantsByIds($ids);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message']
        ], 200);
    }

    public function listTrash()
    {
        $result = $this->productVariantService->getTrashProductVariants();

        return response()->json([
            'success' => true,
            'data' => $result
        ]);
    }

    //Hoan
    public function getProductVariants($productId)
    {
        $variants = ProductVariant::where('product_id', $productId)
            ->with('attributes')
            ->get();

        return response()->json($variants);
    }
    public function findVariant(Request $request, $productId)
    {
        $query = ProductVariant::where('product_id', $productId);

        if ($request->has('attribute_values')) {
            $attributeValues = $request->input('attribute_values');
            foreach ($attributeValues as $valueId) {
                $query->whereHas('attributeValues', function ($q) use ($valueId) {
                    $q->where('attribute_values.id', $valueId);
                });
            }
        }

        $variant = $query->with('attributeValues')->first();

        if ($variant) {
            return response()->json($variant);
        }

        return response()->json(['message' => 'Không tìm thấy biến thể phù hợp'], 404);
    }
}
//end HOAN

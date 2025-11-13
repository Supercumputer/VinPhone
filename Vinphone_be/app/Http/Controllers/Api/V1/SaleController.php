<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\AddProductToSaleRequest;
use App\Http\Requests\SaleRequest;
use App\Http\Resources\SaleCollection;
use App\Http\Resources\SaleResource;
use App\Models\Sale;
use App\Models\SaleProductVariant;
use App\Services\SaleService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller
{

    protected $saleService;

    public function __construct(SaleService $saleService)
    {
        $this->saleService = $saleService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);

        $filters = $request->only(['name', 'description', 'active']);

        $sales = Sale::paginate($per_page);

        $sales = $this->saleService->getSales($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new SaleCollection(resource: $sales),
            // 'data' => $sales
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(SaleRequest $request)
    {
        //
        $sale = $this->saleService->createSales($request->validated());
        return response()->json([
            'success' => true,
            'data' => new SaleResource($sale),
            'message' => 'Sale created successfully'
        ], 201);
    }



    public function show(string $id)
    {
        $saleData = $this->saleService->getSaleWithProducts($id);

        if (!$saleData) {
            return response()->json([
                'success' => false,
                'message' => 'Sale not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $saleData
        ], 200);
    }


    // public function getSaleWithProductsClient(string $id)
    // {
    //     $saleData = $this->saleService->getSalesWithProductsClient($id);

    //     if (!$saleData) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Sale not found'
    //         ], 404);
    //     }

    //     return response()->json([
    //         'success' => true,
    //         'data' => $saleData
    //     ], 200);
    // }


    // public function getActiveSales()
    // {
    //     // Lấy tất cả các chương trình sale đang hoạt động (active = 1)
    //     $activeSales = Sale::where('active', 1)
    //         ->whereDate('start_time', '<=', Carbon::now()) // Ngày bắt đầu sale phải trước hoặc bằng hiện tại
    //         ->whereDate('end_time', '>=', Carbon::now())  // Ngày kết thúc sale phải sau hoặc bằng hiện tại
    //         ->get();

    //     // Trả về danh sách các chương trình sale đang hoạt động
    //     return response()->json($activeSales);
    // }

    public function getActiveSales()
    {
        $sales = $this->saleService->getActiveSalesWithDetails();

        return response()->json([
            'success' => true,
            'data' => $sales
        ]);
    }


    public function getActiveAllSales()
    {
        // Lấy tất cả các chương trình sale đang bật (active = 1)
        $activeSales = Sale::where('active', 1)->get();
    
        // Trả về JSON chứa danh sách chương trình sale đang bật
        return response()->json([
            'status' => 'success',
            'data' => $activeSales
        ]);
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(SaleRequest $request, string $id)
    {
        //
        $sale = Sale::findOrFail($id);

        $updatedSale = $this->saleService->updateSales($sale, $request->validated());
        return response()->json([
            'success' => true,
            'data' => new SaleResource($updatedSale),
            'message' => 'sale updated successfully'
        ], 200);
    }
    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
        $deleted = $this->saleService->forceDeleteSale($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'sale not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'sale permanently deleted successfully'
        ], 200);
    }

    public function addProductToSale(AddProductToSaleRequest $request, string $id)
    {
        $sale = Sale::findOrFail($id);

        try {
            $Sales = $this->saleService->addProductToSale($sale, $request->validated());

            return response()->json([
                'success' => true,
                'data' => new SaleResource($Sales),
                'message' => 'Sản phẩm đã được thêm vào chương trình sale thành công'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Lỗi khi thêm sản phẩm vào chương trình sale: ' . $e->getMessage()
            ], 400);
        }
    }

    // public function updateProductInSale(AddProductToSaleRequest $request, $saleId, $productId, $variantId = null)
    // {
    //     $result = $this->saleService->updateProductInSales($saleId, $productId, $variantId, $request->all());

    //     return response()->json([
    //         'success' => $result['success'],
    //         'message' => $result['message'],
    //         'updated_product' => $result['data'] ?? null
    //     ], $result['status']);
    // }

    public function updateProductInSale(AddProductToSaleRequest $request, $saleId, $productId, $variantId = null)
    {
        $result = $this->saleService->updateProductInSale($saleId, $productId, $variantId, $request->all());

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
            'updated_product' => $result['updated_product'] ?? null
        ], $result['status']);
    }



    // public function updateProductInSale(AddProductToSaleRequest $request, $saleId, $oldProductId, $oldProductVariantId = null)
    // {
    //     $result = $this->saleService->updateProductInSale(
    //         $saleId, 
    //         $oldProductId, 
    //         $oldProductVariantId, 
    //         $request->all()
    //     );

    //     return response()->json($result, $result['status']);
    // }






    public function removeSaleProduct($saleId, $productId, $variantId = null)
    {
        $result = $this->saleService->removeProductFromSale($saleId, $productId, $variantId);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
            'error' => $result['error'] ?? null
        ], $result['status']);
    }







    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->saleService->forceDeleteSaleByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'sales not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'sales permanently deleted successfully'
        ], 200);
    }


    public function softDelete(string $id)
    {
        $deleted = $this->saleService->softDeleteSale($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'sale not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'sale soft deleted successfully'
        ], 200);
    }
    public function restore(string $id)
    {
        $restored = $this->saleService->restore($id);
        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'sale not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'sale restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->saleService->restoreSaleByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'sale not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'sale restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->saleService->deleteSaleByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'sales not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'sales deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $sales = $this->saleService->getAllTrash($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new saleCollection($sales)
        ], 200);
    }
}

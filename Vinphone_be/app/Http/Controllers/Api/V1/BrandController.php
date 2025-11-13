<?php



namespace App\Http\Controllers\Api\V1;

use App\Events\EntityUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\BrandRequest;
use App\Http\Resources\BrandCollection;
use App\Http\Resources\BrandResource;
use App\Models\Brand;
use App\Services\BrandService;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $brandService;

    public function __construct(BrandService $brandService)
    {
        $this->brandService = $brandService;
    }
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $brands = $this->brandService->getBrands($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new BrandCollection(resource: $brands)
        ], 200);
    }

    public function getActives()
    {
        $brands = $this->brandService->getBrandActives();

        return response()->json([
            'success' => true,
            'data' => $brands
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(BrandRequest $request)
    {
        //
        $brand = $this->brandService->createBrand($request->validated());
        broadcast(new EntityUpdated('brands', 'created', $brand));
        return response()->json([
            'success' => true,
            'data' => new BrandResource($brand),
            'message' => 'Brand created successfully'
        ], 201);
    }

    public function updateActive(Request $request, string $id)
    {
        $brand = Brand::withTrashed()->find($id);
        $brand->active = $request->active;
        $brand->save();

        return response()->json([
            'success' => true,
            'message' => 'Brand updated successfully'
        ], 200);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
        $brand = Brand::find($id);

        if (!$brand) {
            return response()->json([
                'success' => false,
                'message' => 'Brand not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new BrandResource($brand)
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */

    public function update(BrandRequest $request, string $id)
    {
        //
        $brand = Brand::findOrFail($id);
        $updatedBrand = $this->brandService->updateBrand($brand, $request->validated());

        broadcast(new EntityUpdated('brands', 'updated', $updatedBrand));
        return response()->json([
            'success' => true,
            'data' => new BrandResource($updatedBrand),
            'message' => 'Brand updated successfully'
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
        $deleted = $this->brandService->forceDeleteBrand($id);
        broadcast(new EntityUpdated('brands', 'deleted', $deleted));
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Brand not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Brand permanently deleted successfully'
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->brandService->forceDeleteBrandByIds($ids);
        broadcast(new EntityUpdated('brands', 'deletedByIds', $deleted));
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Brands not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Brands permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->brandService->softDeleteBrand($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Brand not found'
            ], 404);
        }
        broadcast(new EntityUpdated('brands', 'softDelete', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Brand soft deleted successfully'
        ], 200);
    }
    public function restore(string $id)
    {
        $restored = $this->brandService->restore($id);
        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Brand not found'
            ], 404);
        }
        broadcast(new EntityUpdated('brands', 'restore', $restored));
        return response()->json([
            'success' => true,
            'message' => 'Brand restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->brandService->restoreBrandByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Brand not found'
            ], 404);
        }
        broadcast(new EntityUpdated('brands', 'restoreByIds', $restored));
        return response()->json([
            'success' => true,
            'message' => 'Brand restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->brandService->deleteBrandByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Brands not found'
            ], 404);
        }
        broadcast(new EntityUpdated('brands', 'deleteByIds', $deleted));
        return response()->json([
            'success' => true,
            'message' => 'Brands deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description', 'active']);

        $brands = $this->brandService->getAllTrash($filters, $per_page);
        broadcast(new EntityUpdated('brands', 'getTrashs', $brands));
        return response()->json([
            'success' => true,
            'data'    => new BrandCollection($brands)
        ], 200);
    }
}

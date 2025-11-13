<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\AttributeRequest;
use App\Http\Resources\AttributeCollection;
use App\Http\Resources\AttributeResource;
use App\Models\Attribute;
use App\Services\AttributeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AttributeController extends Controller
{

    protected $attributeService;

    public function __construct(AttributeService $attributeService)
    {
        $this->attributeService = $attributeService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description']);

        $banners = $this->attributeService->getAttributes($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new AttributeCollection($banners)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AttributeRequest $request)
    {
        //
        $brand = $this->attributeService->createAttribute($request->validated());
        return response()->json([
            'success' => true,
            'data' => new AttributeResource($brand),
            'message' => 'Attribute created successfully'
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $attribute = Attribute::find($id);

        if (!$attribute) {
            return response()->json([
                'success' => false,
                'message' => 'Attribute not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new AttributeResource($attribute)
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(AttributeRequest $request, string $id)
    {
        $attribute = Attribute::findOrFail($id);
        $updateAttribute = $this->attributeService->updateAttribute($attribute, $request->validated());
        return response()->json([
            'success' => true,
            'data' => new AttributeResource($updateAttribute),
            'message' => 'Attribute updated successfully'
        ], 200);
    }

    public function updateOrder(Request $request)
    {
        try {
            DB::transaction(function () use ($request) {
                foreach ($request->all() as $item) {
                    Attribute::where('id', $item['id'])->update(['priority' => $item['priority']]);
                }
            });
            return response()->json(['success' => true, 'message' => 'Priority updated successfully']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to update priority: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
        $deleted = $this->attributeService->forceDeleteAttribute($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Attribute not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Attribute permanently deleted successfully'
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->attributeService->forceDeleteAttributeByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Attributes not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Attributes permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->attributeService->softDeleteAttribute($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Attribute not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Attribute soft deleted successfully'
        ], 200);
    }
    public function restore(string $id)
    {
        $restored = $this->attributeService->restore($id);
        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Attribute not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Attribute restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->attributeService->restoreAttributeByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Attribute not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Attribute restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->attributeService->deleteAttributeByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Attributes not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Attributes deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description']);

        $attribute = $this->attributeService->getAllTrash($filters, $per_page);

        return response()->json([
            'success' => true,
            'data'    => new AttributeCollection($attribute)
        ], 200);
    }

    public function getAttributeAndValues()
    {
        $resutl = $this->attributeService->getAttributeAndValues();

        return response()->json([
            'success' => true,
            'data' => $resutl
        ], 200);
    }
}

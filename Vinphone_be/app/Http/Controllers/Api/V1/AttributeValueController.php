<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\AttributeValueRequest;
use App\Http\Resources\AttributeValueCollection;
use App\Http\Resources\AttributeValueResource;
use App\Models\AttributeValue;
use App\Services\AttributeValueService;
use Illuminate\Http\Request;

class AttributeValueController extends Controller
{
    protected $attributeValueService;

    public function __construct(AttributeValueService $attributeValueService)
    {
        $this->attributeValueService = $attributeValueService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description']);
        $attributeId = $request->get('attribute_id');

        $attributeValues = $this->attributeValueService->getAttributes($attributeId, $filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new AttributeValueCollection($attributeValues)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(AttributeValueRequest $request)
    {
        //
        $attributeValue = $this->attributeValueService->createAttribute($request->validated());

        return response()->json([
            'success' => true,
            'data' => new AttributeValueResource($attributeValue),
            'message' => 'AttributeValue created successfully'
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $attributeValue = AttributeValue::find($id);

        if (!$attributeValue) {
            return response()->json([
                'success' => false,
                'message' => 'AttributeValue not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new AttributeValueResource($attributeValue)
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(AttributeValueRequest $request, string $id)
    {
        $attributeValue = AttributeValue::findOrFail($id);
        
        $updateAttribute = $this->attributeValueService->updateAttribute($attributeValue, $request->validated());
        return response()->json([
            'success' => true,
            'data' => new AttributeValueResource($updateAttribute),
            'message' => 'AttributeValue updated successfully'
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
        $deleted = $this->attributeValueService->forceDeleteAttribute($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'AttributeValue not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'AttributeValue permanently deleted successfully'
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->attributeValueService->forceDeleteAttributeByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'AttributeValue not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'AttributeValue permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->attributeValueService->softDeleteAttribute($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'AttributeValue not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'AttributeValue soft deleted successfully'
        ], 200);
    }
    public function restore(string $id)
    {
        $restored = $this->attributeValueService->restore($id);
        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'AttributeValue not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'AttributeValue restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->attributeValueService->restoreAttributeByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'AttributeValue not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'AttributeValue restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->attributeValueService->deleteAttributeByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'AttributeValue not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'AttributeValue deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description']);
    
        $attributeValue = $this->attributeValueService->getAllTrash( $filters, $per_page);

        return response()->json([
            'success' => true,
            'data'    => new AttributeValueCollection($attributeValue)
        ], 200);
    }
}

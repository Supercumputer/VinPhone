<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\SpecificationRequest;
use App\Http\Resources\SpecificationCollection;
use App\Http\Resources\SpecificationResource;
use App\Models\Specification;
use App\Services\SpecificationService;
use Illuminate\Http\Request;

// class SpecificationController extends Controller
// {

//     protected $specificationervice;

//     public function __construct(SpecificationService $specificationervice)
//     {
//         $this->specificationervice = $specificationervice;
//     }

//     /**
//      * Display a listing of the resource.
//      */
//     public function index(Request $request)
//     {
//         $per_page = $request->get('per_page', 10);
//         $filters = $request->only(['name', 'description']);

//         $banners = $this->specificationervice->getSpecifications($filters, $per_page);

//         return response()->json([
//             'success' => true,
//             'data' => new SpecificationCollection($banners)
//         ], 200);
//     }

//     /**
//      * Store a newly created resource in storage.
//      */
//     public function store(SpecificationRequest $request)
//     {
//         //
//         $brand = $this->specificationervice->createSpecification($request->validated());
//         return response()->json([
//             'success' => true,
//             'data' => new SpecificationResource($brand),
//             'message' => 'Specification created successfully'
//         ], 201);
//     }

//     /**
//      * Display the specified resource.
//      */
//     public function show(string $id)
//     {
//         $Specification = Specification::find($id);

//         if (!$Specification) {
//             return response()->json([
//                 'success' => false,
//                 'message' => 'Specification not found'
//             ], 404);
//         }

//         return response()->json([
//             'success' => true,
//             'data' => new SpecificationResource($Specification)
//         ], 200);
//     }

//     /**
//      * Update the specified resource in storage.
//      */
//     public function update(SpecificationRequest $request, string $id)
//     {
//         $Specification = Specification::findOrFail($id);
//         $updateSpecification = $this->specificationervice->updateSpecification($Specification, $request->validated());
//         return response()->json([
//             'success' => true,
//             'data' => new SpecificationResource($updateSpecification),
//             'message' => 'Specification updated successfully'
//         ], 200);
//     }

//     /**
//      * Remove the specified resource from storage.
//      */
//     public function destroy(string $id)
//     {
//         //
//         $deleted = $this->specificationervice->forceDeleteSpecification($id);

//         if (!$deleted) {
//             return response()->json([
//                 'success' => false,
//                 'message' => 'Specification not found'
//             ], 404);
//         }
//         return response()->json([
//             'success' => true,
//             'message' => 'Specification permanently deleted successfully'
//         ], 200);
//     }

//     public function destroyByIds(Request $request)
//     {
//         $idsString = $request->query('ids', '');

//         // Chuyển thành mảng nếu có dữ liệu
//         $ids = array_filter(explode(',', $idsString));

//         $deleted = $this->specificationervice->forceDeleteSpecificationByIds($ids);

//         if (!$deleted) {
//             return response()->json([
//                 'success' => false,
//                 'message' => 'Specification not found'
//             ], 404);
//         }

//         return response()->json([
//             'success' => true,
//             'message' => 'Specification permanently deleted successfully'
//         ], 200);
//     }

//     public function softDelete(string $id)
//     {
//         $deleted = $this->specificationervice->softDeleteSpecification($id);

//         if (!$deleted) {
//             return response()->json([
//                 'success' => false,
//                 'message' => 'Specification not found'
//             ], 404);
//         }
//         return response()->json([
//             'success' => true,
//             'message' => 'Specification soft deleted successfully'
//         ], 200);
//     }
//     public function restore(string $id)
//     {
//         $restored = $this->specificationervice->restore($id);
//         if (!$restored) {
//             return response()->json([
//                 'success' => false,
//                 'message' => 'Specification not found'
//             ], 404);
//         }
//         return response()->json([
//             'success' => true,
//             'message' => 'Specification restored successfully'
//         ], 200);
//     }

//     public function restoreByIds(Request $request)
//     {
//         $idsString = $request->query('ids', '');

//         // Chuyển thành mảng nếu có dữ liệu
//         $ids = array_filter(explode(',', $idsString));

//         $restored = $this->specificationervice->restoreSpecificationByIds($ids);

//         if (!$restored) {
//             return response()->json([
//                 'success' => false,
//                 'message' => 'Specification not found'
//             ], 404);
//         }

//         return response()->json([
//             'success' => true,
//             'message' => 'Specification restored successfully'
//         ], 200);
//     }

//     public function deleteByIds(Request $request)
//     {
//         // Lấy giá trị từ query string (mặc định là chuỗi)
//         $idsString = $request->query('ids', '');

//         // Chuyển thành mảng nếu có dữ liệu
//         $ids = array_filter(explode(',', $idsString));

//         $deleted = $this->specificationervice->deleteSpecificationByIds($ids);

//         if (!$deleted) {
//             return response()->json([
//                 'success' => false,
//                 'message' => 'Specification not found'
//             ], 404);
//         }

//         return response()->json([
//             'success' => true,
//             'message' => 'Specification deleted successfully'
//         ], 200);
//     }

//     public function getTrashs(Request $request)
//     {
//         $per_page = $request->get('per_page', 10);
//         $filters = $request->only(['name', 'description']);

//         $Specification = $this->specificationervice->getAllTrash($filters, $per_page);

//         return response()->json([
//             'success' => true,
//             'data'    => new SpecificationCollection($Specification)
//         ], 200);
//     }
// }

class SpecificationController extends Controller
{
    protected $specificationService;

    public function __construct(SpecificationService $specificationService)
    {
        $this->specificationService = $specificationService;
    }

    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description']);

        $banners = $this->specificationService->getSpecifications($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new SpecificationCollection($banners)
        ], 200);
    }

    public function store(SpecificationRequest $request)
    {
        $brand = $this->specificationService->createSpecification($request->validated());
        return response()->json([
            'success' => $brand['success'],
            // 'data' => new SpecificationResource($brand),
            'message' => $brand['message']
        ], 201);
    }

    public function show(string $id)
    {
        $Specification = Specification::find($id);

        if (!$Specification) {
            return response()->json([
                'success' => false,
                'message' => 'Specification not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new SpecificationResource($Specification)
        ], 200);
    }

    public function update(SpecificationRequest $request, string $id)
    {
        $Specification = Specification::findOrFail($id);
        $updateSpecification = $this->specificationService->updateSpecification($Specification, $request->validated());
        return response()->json([
            'success' => true,
            'data' => new SpecificationResource($updateSpecification),
            'message' => 'Specification updated successfully'
        ], 200);
    }

    public function destroy(string $id)
    {
        $deleted = $this->specificationService->forceDeleteSpecification($id);

        if (!$deleted['success']) {
            return response()->json([
                'success' => false,
                'message' => 'Specification not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Specification permanently deleted successfully'
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->specificationService->forceDeleteSpecificationByIds($ids);

        if (!$deleted['success']) {
            return response()->json([
                'success' => false,
                'message' => 'Specification not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Specification permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->specificationService->softDeleteSpecification($id);

        if (!$deleted['success']) {
            return response()->json([
                'success' => false,
                'message' => 'Specification not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Specification soft deleted successfully'
        ], 200);
    }

    public function restore(string $id)
    {
        $restored = $this->specificationService->restore($id);
        if (!$restored['success']) {
            return response()->json([
                'success' => false,
                'message' => 'Specification not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Specification restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->specificationService->restoreSpecificationByIds($ids);

        if (!$restored['success']) {
            return response()->json([
                'success' => false,
                'message' => 'Specification not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Specification restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->specificationService->deleteSpecificationByIds($ids);

        if (!$deleted['success']) {
            return response()->json([
                'success' => false,
                'message' => 'Specification not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Specification deleted successfully'
        ], 200);
    }

    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['name', 'description']);

        $Specification = $this->specificationService->getAllTrash($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new SpecificationCollection($Specification)
        ], 200);
    }
}

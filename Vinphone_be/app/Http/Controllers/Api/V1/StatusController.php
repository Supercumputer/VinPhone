<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StatusRequest;
use App\Http\Resources\StatusCollection;
use App\Http\Resources\StatusResource;
use App\Models\Status;


use App\Services\StatusService;
use Illuminate\Http\Request;



class StatusController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $statusService;

    public function __construct(StatusService $statusService)
    {
        $this->statusService = $statusService;
    }
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['link']);

        $status = Status::paginate($per_page);
        $status = $this->statusService->getStatuses($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new StatusCollection( $status)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StatusRequest $request)
    {
        $status = $this->statusService->createStatuses($request->validated());

        return response()->json([
            'success' => true,
            'data' => new StatusResource($status),
            'message' => 'Status created successfully'
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $status  = Status::find($id);
        return response()->json([
            'success' => true,
            'data' => new StatusResource($status)
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(StatusRequest $request, string $id)
    {
        $status = Status::findOrFail($id);

        $updatedStatus = $this->statusService->updateStatuses($status, $request->validated());
        return response()->json([
            'success' => true,
            'data' => new StatusResource(  $updatedStatus),
            'message' => 'Status updated successfully'
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $deleted = $this->statusService->forceDeleteStatuses($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'status  not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'status  permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->statusService->softDeleteStatuses($id);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'status  not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'status   deleted successfully'
        ], 200);
    }

    public function restore(string $id)
    {
        $restored = $this->statusService->restore($id);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'status  not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'status restored successfully'
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->statusService->forceDeleteStatusesByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'status  not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'status  deleted successfully'
        ]);
    }

    public function deleteByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->statusService->deleteStatusesByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'status  not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'status deleted successfully'
        ]);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->statusService->restoreStatusesByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'status r  not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'status   restored successfully'
        ], 200);
    }

      // Danh sách bài viết bị xóa mềm
      public function getTrashs(Request $request)
      {
          $per_page = $request->get('per_page', 10);
          $filters = $request->only(['name', 'description']);
  
          $status = $this->statusService->getTrashStatuses($filters, $per_page);
  
          return response()->json([
              'success' => true,
              'data' => new StatusCollection($status)
          ], 200);
      }

}

<?php



namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PermissionRequest;
use App\Http\Resources\PermissionCollection;
use App\Http\Resources\PermissionResource;
use App\Models\Permission;
use App\Services\PermissionService;
use Illuminate\Http\Request;

class PermissionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $permissionService;

    public function __construct(PermissionService $permissionService )
    {
        $this->permissionService = $permissionService;;
    }
    public function index(Request $request)
    {
        $filters = $request->only(['name', 'display_name']);

        $permissions = $this->permissionService->getPermissions($filters);

        return response()->json([
            'success' => true,
            'data' => new PermissionCollection(resource:  $permissions)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(PermissionRequest $request)
    {
        //
        $permission = $this->permissionService->createPermission($request->validated());
        return response()->json([
            'success' => true,
            'data' => new PermissionResource($permission),
            'message' => 'Permission created successfully'
        ], 201);
    }

    // /**
    //  * Display the specified resource.
    //  */
    public function show(string $id)
    {
        //
        $permission = Permission::find($id);
        return response()->json([
            'success' => true,
            'data' => new PermissionResource($permission)
        ], 404);
    }

    // /**
    //  * Update the specified resource in storage.
    //  */

    public function update(PermissionRequest $request, string $id)
    {
        $permission = Permission::findOrFail($id);
        // dd($permission->toSql()); // Kiểm tra dữ liệu và query thực tế
        $updatePermission  = $this->permissionService->updatePermission($permission, $request->validated());

        return response()->json([
            'success' => true,
            'data' => new PermissionResource( $updatePermission ),
            'message' => 'Permission updated successfully'
        ], 200);
    }



    // /**
    //  * Remove the specified resource from storage.
    //  */
    public function destroy(string $id)
    {
        //
        $deleted = $this->permissionService->forceDeletePermission($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'permission not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'permission permanently deleted successfully'
        ], 200);
    }
}




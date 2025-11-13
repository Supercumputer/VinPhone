<?php



namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoleRequest;
use App\Http\Resources\RoleCollection;
use App\Http\Resources\RoleResource;
use App\Models\Role;
use App\Models\User;
use App\Services\RoleService;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $roleService;
    protected $maxAdminUsers = 6; // Tối đa 6 tại khoản admin

    public function __construct(RoleService $roleService)
    {
        $this->roleService = $roleService;
    }
    public function index(Request $request)
    {
        $filters = $request->only(['name', 'display_name']);

        $roles = $this->roleService->getRoles($filters);

        return response()->json([
            'success' => true,
            'data' => new RoleCollection(resource: $roles)
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */

    public function store(RoleRequest $request)
    {
        //
        $role = $this->roleService->createRole($request->validated());
        return response()->json([
            'success' => true,
            'data' => new RoleResource($role),
            'message' => 'Role created successfully'
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
        $role = Role::find($id);
        return response()->json([
            'success' => true,
            'data' => new RoleResource($role)
        ], 404);
    }

    /**
     * Update the specified resource in storage.
     */

    public function update(RoleRequest $request, string $id)
    {
        //
        $role = Role::findOrFail($id);

        $updatedRole = $this->roleService->updateRole($role, $request->validated());

        return response()->json([
            'success' => true,
            'data' => new RoleResource($updatedRole),
            'message' => 'Role updated successfully'
        ], 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $deleted = $this->roleService->forceDeleteRole($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Role not found'
            ], 404);
        }
        
        return response()->json([
            'success' => true,
            'message' => 'Role permanently deleted successfully'
        ], 200);
    }

    public function getAdminCount()
    {
        // Lấy role admin
        $adminRole = Role::where('name', 'admin')->first();

        if (!$adminRole) {
            return response()->json([
                'success' => false,
                'message' => 'Admin role not found',
                'count' => 0
            ]);
        }

        // Đếm số user có role admin
        $adminCount = User::whereHas('roles', function ($query) use ($adminRole) {
            $query->where('roles.id', $adminRole->id);
        })->count();

        return response()->json([
            'success' => true,
            'count' => $adminCount
        ]);
    }
    
    public function getPermissions($roleId)
    {
        $role = Role::with('permissions')->find($roleId);

        if (!$role) {
            return response()->json(['success' => false, 'message' => 'Role not found'], 404);
        }

        return response()->json([
            'success' => true,
            'roles' => $role->permissions ?? [] // Trả về mảng rỗng nếu role không có roles
        ]);
    }

    public function updatePermissions(Request $request, $id)
    {
        $role = Role::findOrFail($id);

        $role->permissions()->sync($request->input('permission_ids', []));

        return response()->json([
            'success' => true,
            'message' => 'Cap nhật vai trò thành công!'
        ]);
    }

}

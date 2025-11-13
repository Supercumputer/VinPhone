<?php



namespace App\Http\Controllers\Api\V1;

use App\Events\EntityUpdated;
use App\Http\Controllers\Controller;
use App\Http\Requests\BannerRequest;
use App\Http\Resources\BannerCollection;
use App\Http\Resources\BannerResource;
use App\Models\Banner;
use App\Services\BannerService;
use Illuminate\Http\Request;

class BannerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $bannerService;

    public function __construct(BannerService $bannerService)
    {
        $this->bannerService = $bannerService;
    }
    public function index(Request $request)
    {
        $per_page = $request->get('per_page', 10);

        // Lấy các filter được hỗ trợ
        $filters = $request->only(['link', 'position', 'active']);

        // Gọi service để lấy danh sách banner có lọc và phân trang
        $banners = $this->bannerService->getBanners($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new BannerCollection($banners)
        ], 200);
    
    
    }



 
    







    /**
     * Store a newly created resource in storage.
     */

    public function store(BannerRequest $request)
    {
        //
        $banner = $this->bannerService->createBanners($request->validated());
        broadcast(new EntityUpdated('banners', 'created', $banner));
        return response()->json([
            'success' => true,
            'data' => new BannerResource($banner),
            'message' => 'Banner created successfully'
        ], 201);
    }

    // /**
    //  * Display the specified resource.
    //  */

    public function show(string $id)
    {
        //
        $banner = Banner::find($id);
        return response()->json([
            'success' => true,
            'data' => new BannerResource($banner)
        ], 404);
    }

    // /**
    //  * Update the specified resource in storage.
    //  */

    public function update(BannerRequest $request, string $id)
    {
        //
        $banner = Banner::findOrFail($id);

        $updatedBanner = $this->bannerService->updateBanners($banner, $request->validated());
        return response()->json([
            'success' => true,
            'data' => new BannerResource($updatedBanner),
            'message' => 'Banner updated successfully'
        ], 200);
    }
    public function destroy(string $id)
    {
        //
        $deleted = $this->bannerService->forceDeleteBanners($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Banner not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Banner permanently deleted successfully'
        ], 200);
    }

    public function destroyByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->bannerService->forceDeleteBannerByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Banners not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Banners permanently deleted successfully'
        ], 200);
    }

    public function softDelete(string $id)
    {
        $deleted = $this->bannerService->softDeleteBanners($id);
        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Banner not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Banner soft deleted successfully'
        ], 200);
    }
    public function restore(string $id)
    {
        $restored = $this->bannerService->restore($id);
        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Banner not found'
            ], 404);
        }
        return response()->json([
            'success' => true,
            'message' => 'Banner restored successfully'
        ], 200);
    }

    public function restoreByIds(Request $request)
    {
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $restored = $this->bannerService->restoreBannerByIds($ids);

        if (!$restored) {
            return response()->json([
                'success' => false,
                'message' => 'Banner not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Banner restored successfully'
        ], 200);
    }

    public function deleteByIds(Request $request)
    {
        // Lấy giá trị từ query string (mặc định là chuỗi)
        $idsString = $request->query('ids', '');

        // Chuyển thành mảng nếu có dữ liệu
        $ids = array_filter(explode(',', $idsString));

        $deleted = $this->bannerService->deleteBannerByIds($ids);

        if (!$deleted) {
            return response()->json([
                'success' => false,
                'message' => 'Banners not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Banners deleted successfully'
        ], 200);
    }
    public function getTrashs(Request $request)
    {
        $per_page = $request->get('per_page', 10);
        $filters = $request->only(['link']);

        $banners = $this->bannerService->getAllTrash($filters, $per_page);

        return response()->json([
            'success' => true,
            'data' => new BannerCollection($banners)
        ], 200);
    }

    public function banners()
    {
        $banners = Banner::where('active', 1)->get();

        $ressult = $banners->map(function ($banner) {
            $banner->image_url = $banner->image ? asset('storage/' . $banner->image) : null;
            return [
                'id' => $banner->id,
                'title' => $banner->title,
                'image_url' => $banner->image_url,
                'link' => $banner->link,
                'position' => $banner->position,
                'priority' => $banner->priority,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $ressult
        ], 200);
    }
}

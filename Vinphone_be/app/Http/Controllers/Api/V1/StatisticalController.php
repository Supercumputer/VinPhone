<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\EmailService;
use App\Services\StatisticalService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class StatisticalController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    protected $statisticalService;
    protected $emailService;

    public function __construct(StatisticalService $statisticalService, EmailService $emailService)
    {
        $this->statisticalService = $statisticalService;
        $this->emailService = $emailService;
    }

    public function newUserStatistics(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);
        $limit = $request->input('params.limit', null);

        $statistics = $this->statisticalService->newUserStatistics($from, $to, $limit);

        return response()->json([
            'success' => true,
            'data' => $statistics
        ], 200);
    }

    public function accountStatisticsLocked(Request $request)
    {
        $limit = $request->get('limit', 10);
        $page = $request->get('page', 1);

        $statistics = $this->statisticalService->accountStatisticsLocked($limit, $page);

        return response()->json([
            'success' => true,
            'data' => $statistics
        ], 200);
    }

    public function bestPurchaseAccountStatistics(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);
        $limit = $request->input('params.limit', null);

        $statistics = $this->statisticalService->bestPurchaseAccountStatistics($from, $to, $limit);

        return response()->json([
            'success' => true,
            'data' => $statistics
        ], 200);
    }

    public function orderStatusStatistics(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);
        $limit = $request->input('params.limit', null);
        $status = $request->input('params.status', null);

        $statistics = $this->statisticalService->orderStatusStatistics($from, $to, $limit, $status);

        return response()->json([
            'success' => true,
            'data' => $statistics
        ], 200);
    }

    public function dashboardStatistics(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);

        $data = $this->statisticalService->dashboardStatistics($from, $to);

        return response()->json([
            'success' => true,
            'data' => $data
        ], 200);
    }

    public function statisticsProducts(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);

        $data = $this->statisticalService->StatisticsProduct($from, $to);

        return response()->json([
            'success' => true,
            'data' => $data
        ], 200);
    }

    public function getListSatisticsUsers(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);
        $limit = $request->input('params.limit', 10);
        $page = $request->input('params.page', 1);
        $type = $request->input('params.type', null);
        $data = $this->statisticalService->getListSatisticsUser($from, $to, $type, $limit, $page);
        return response()->json([
            'success' => true,
            'data' => $data
        ], 200);
    }

    public function statisticsUsers(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);

        $data = $this->statisticalService->StatisticsUser($from, $to);

        return response()->json([
            'success' => true,
            'data' => $data
        ], 200);
    }
    public function statisticsOrders(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);

        $data = $this->statisticalService->StatisticsOrder($from, $to);

        return response()->json([
            'success' => true,
            'data' => $data
        ], 200);
    }
    public function statisticsRevenues(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);
        $timeRange = $request->input('params.timeRange', null);

        $data = $this->statisticalService->statisticsRevenue($from, $to, $timeRange);

        return response()->json([
            'success' => true,
            'data' => $data
        ], 200);
    }

    public function getStatisticsByTimeRange(Request $request)
    {
        $from = $request->input('params.from', null);
        $to = $request->input('params.to', null);
        $timeRange = $request->input('params.timeRange', null);

        return $this->statisticalService->getStatisticsByTimeRange($from, $to, $timeRange);
    }

    public function getInventoryStatus(Request $request, $status)
    {
        $validStatuses = ['Sắp hết hàng', 'Còn ít hàng', 'Còn nhiều hàng'];

        if (!in_array($status, $validStatuses)) {
            return response()->json([
                'success' => false,
                'message' => 'Trạng thái không hợp lệ. Vui lòng chọn: ' . implode(', ', $validStatuses),
            ], 422);
        }

        $data = $this->statisticalService->getInventoryByStatus($status);

        return response()->json([
            'success' => true,
            'status' => $status,
            'data' => $data,
        ], 200);
    }

    public function sendEmails(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'emails' => 'required|array|min:1',
                'emails.*' => 'required|email',
                'subject' => 'required|string|min:1',
                'content' => 'required|string|min:1',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Dữ liệu không hợp lệ',
                    'errors' => $validator->errors()
                ], 422);
            }

            $emails = $request->input('emails');
            $subject = $request->input('subject');
            $content = $request->input('content');

            // Gọi EmailService để gửi email
            $this->emailService->sendCustomEmailToEmails($emails, $subject, $content);

            return response()->json([
                'success' => true,
                'message' => 'Email đã được gửi vào hàng đợi'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gửi email thất bại',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

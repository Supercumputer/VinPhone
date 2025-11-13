<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\OrderStatus;
use App\Models\Payment;
use App\Models\Voucher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    private $vnp_TmnCode;
    private $vnp_HashSecret;
    private $vnp_Url;
    private $vnp_ReturnUrl;

    public function __construct()
    {
        $this->vnp_TmnCode = env('VNP_TMN_CODE', 'AH3CU7G5');
        $this->vnp_HashSecret = env('VNP_HASH_SECRET', '4QNVLVPOL30MH1MLUOXXU0A0CCVCTFB7');
        $this->vnp_Url = env('VNP_URL', 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html');
        $this->vnp_ReturnUrl = env('VNP_RETURN_URL', 'http://127.0.0.1:8000/api/v1/payments/vnpay-result');
    }

    // 🚦 Tạo URL thanh toán
    public function createPayment(Request $request)
    {
        $request->validate([
            'amount' => 'required|numeric|min:1000',
            'orderId' => 'required|exists:orders,id',
        ]);

        $amount = (int) $request->input('amount');
        $orderId = $request->input('orderId');

        // Kiểm tra giao dịch đã tồn tại chưa
        if (Payment::where('transaction_id', $orderId)->exists()) {
            return response()->json(['error' => 'Order has already been processed'], 400);
        }

        return $this->createVnpayPayment($amount, $request, $orderId);
    }

    // ⚙️ Hàm tạo URL VNPay
    private function createVnpayPayment($amount, $request, $orderId)
    {
        $vnp_TxnRef = $orderId . '_' . time(); // Thêm timestamp để đảm bảo duy nhất
        $vnp_Amount = $amount * 100; // Nhân 100 theo yêu cầu VNPay
        $vnp_IpAddr = $request->ip();

        $inputData = [
            'vnp_Version'    => '2.1.0',
            'vnp_TmnCode'    => $this->vnp_TmnCode,
            'vnp_Amount'     => $vnp_Amount,
            'vnp_Command'    => 'pay',
            'vnp_CreateDate' => date('YmdHis'),
            'vnp_CurrCode'   => 'VND',
            'vnp_IpAddr'     => $vnp_IpAddr,
            'vnp_Locale'     => 'vn',
            'vnp_OrderInfo'  => 'Thanh toán đơn hàng #' . $orderId,
            'vnp_OrderType'  => 'billpayment',
            'vnp_ReturnUrl'  => $this->vnp_ReturnUrl,
            'vnp_TxnRef'     => $vnp_TxnRef,
            'vnp_ExpireDate' => date('YmdHis', strtotime('+15 minutes')), // 🔹 Sửa thành 15 phút
        ];

        ksort($inputData);

        $queryString = '';
        foreach ($inputData as $key => $value) {
            $queryString .= urlencode($key) . '=' . urlencode($value) . '&';
        }
        $queryString = rtrim($queryString, '&');

        $vnp_SecureHash = hash_hmac('sha512', $queryString, $this->vnp_HashSecret);

        $payUrl = $this->vnp_Url . '?' . $queryString . '&vnp_SecureHash=' . $vnp_SecureHash;

        Log::info('Tạo giao dịch VNPay:', [
            'txn_ref' => $vnp_TxnRef,
            'amount' => $amount,
            'payUrl' => $payUrl,
            'inputData' => $inputData
        ]);

        return response()->json(['payUrl' => $payUrl]);
    }

    // 📌 Xử lý callback từ VNPay
    public function vnpayCallback(Request $request)
    {
        $inputData = $request->except(['vnp_SecureHash', 'vnp_SecureHashType']);
        ksort($inputData);

        $hashData = '';
        foreach ($inputData as $key => $value) {
            $hashData .= urlencode($key) . '=' . urlencode($value) . '&';
        }
        $hashData = rtrim($hashData, '&');

        $secureHashCheck = hash_hmac('sha512', $hashData, $this->vnp_HashSecret);
        $vnp_SecureHash = $request->input('vnp_SecureHash');

        $orderId = explode('_', $inputData['vnp_TxnRef'] ?? '')[0] ?? null;
        $order = Order::find($orderId);

        if ($vnp_SecureHash && hash_equals($secureHashCheck, $vnp_SecureHash)) {
            if ($request->input('vnp_ResponseCode') === '00') {
                if ($order && !Payment::where('transaction_id', $inputData['vnp_TransactionNo'])->exists()) {
                    DB::transaction(function () use ($order, $inputData) {
                        // 1. Lưu vào bảng payments
                        Payment::create([
                            'order_id'      => $order->id,
                            'amount'        => $inputData['vnp_Amount'] / 100,
                            'gateway'       => 'vnpay',
                            'transaction_id' => $inputData['vnp_TransactionNo'] ?? null,
                            'bank_code'     => $inputData['vnp_BankCode'] ?? null,
                            'pay_date'      => $inputData['vnp_PayDate'] ?? null,
                            'pay_type'      => $inputData['vnp_PayType'] ?? null,
                            'response_code' => $inputData['vnp_ResponseCode'] ?? null,
                            'status'        => 'success',
                            'paid_at'       => now(),
                            'raw_response'  => json_encode($inputData),
                        ]);

                        // 2. Cập nhật payment_status cho đơn hàng
                        $order->update(['payment_status' => 'paid']);
                    });

                    return redirect('http://localhost:5173/thank-you?orderId=' . $order->tracking_number . '&paymentStatus=00&type=VNPAY');
                }
            } else {
                if ($order) {
                    DB::transaction(function () use ($order) {
                        // Xóa tất cả các chi tiết đơn hàng liên quan
                        OrderDetail::where('order_id', $order->id)->delete();
                        OrderStatus::where('order_id', $order->id)->delete();

                        // Xóa đơn hàng
                        $order->delete();

                        if ($order->voucher_id) {
                            $voucher = Voucher::find($order->voucher_id);
                            if ($voucher) {
                                $voucher->decrement('used_count');
                                if (!$voucher->isExpired() && $voucher->used_count >= 0) {
                                    $voucher->update(['is_active' => 1, 'status' => 'active']);
                                }
                            }
                        }
                    });

                    return redirect('http://localhost:5173/thank-you?paymentStatus=01&type=VNPAY');
                }
            }
        }

        // Trường hợp không hợp lệ (chữ ký không khớp hoặc lỗi khác)
        Log::error('Invalid VNPay callback', $inputData);
        return redirect('http://localhost:5173/thank-you?paymentStatus=01&type=VNPAY');
    }
}
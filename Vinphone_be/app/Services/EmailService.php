<?php

namespace App\Services;

use App\Models\ReturnRequest;
use App\Models\User;
use App\Models\Voucher;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EmailService
{
    /**
     * Gửi email thông tin đơn hàng cho người dùng.
     *
     * @param  $order
     * @return void
     */
    public function sendOrderShippedEmail($order)
    {
        try {
            $to = $order->user_email;
            $subject = 'Thông báo đơn hàng #' . $order->id . ' đã được tạo thành công';

            // Dữ liệu để truyền vào view
            $data = [
                'order' => $order,
                'subject' => $subject
            ];

            // Thay nội dung phức tạp bằng view đơn giản
            Mail::send('emails.order_confirmation', $data, function ($message) use ($to, $subject) {
                $message->to($to)
                    ->subject($subject);
            });
        } catch (\Exception $e) {
            // Xử lý lỗi nếu cần
            return response()->json(['message' => 'Lỗi gửi email: ' . $e->getMessage()], 500);
        }
    }

    public function sendReturnRequestStatusEmail($returnRequest, $status)
    {
        try {
            $order = $returnRequest->order;
            $user = $order->user;

            if (empty($order->user_email)) {
                Log::warning('Không thể gửi email: Người dùng không có email', [
                    'return_request_id' => $returnRequest->id
                ]);
                return;
            }

            // Dữ liệu chung cho tất cả các template
            $commonData = [
                'order' => $order,
                'user' => $user,
                'returnRequest' => $returnRequest,
                'return_code' => $returnRequest->return_code,
                'current_date' => now()->format('d/m/Y H:i'),
                'app_name' => config('app.name'),
                'app_logo' => asset('images/logo.png'), // Đường dẫn logo
            ];

            // Xác định template và chuẩn bị dữ liệu riêng
            switch ($status) {
                case ReturnRequest::STATUS_APPROVED:
                    $template = 'emails.return_approved';
                    $subject = 'Yêu cầu hoàn trả #' . $returnRequest->return_code . ' đã được duyệt';
                    $specificData = [
                        'approved_date' => $returnRequest->approved_at->format('d/m/Y H:i'),
                        'admin_note' => $returnRequest->admin_note,
                        'next_steps' => 'Vui lòng đóng gói sản phẩm và gửi về địa chỉ của chúng tôi trong vòng 7 ngày.',
                    ];
                    break;

                case ReturnRequest::STATUS_REJECTED:
                    $template = 'emails.return_rejected';
                    $subject = 'Yêu cầu hoàn trả #' . $returnRequest->return_code . ' đã bị từ chối';
                    $specificData = [
                        'rejection_reason' => $returnRequest->admin_note ?? 'Không có ghi chú cụ thể',
                        'contact_info' => 'Liên hệ bộ phận CSKH nếu bạn cần giải thích thêm.',
                    ];
                    break;

                case ReturnRequest::STATUS_REFUNDED:
                    $template = 'emails.return_refunded';
                    $subject = 'Hoàn tiền thành công cho yêu cầu #' . $returnRequest->return_code;
                    $specificData = [
                        'refund_amount' => number_format($returnRequest->refund_amount, 0, ',', '.') . ' VNĐ',
                        'refund_method' => $this->getRefundMethodName($returnRequest->refund_method),
                        'refunded_date' => $returnRequest->refunded_at->format('d/m/Y H:i'),
                        'bank_info' => $returnRequest->refund_method === 'bank_transfer'
                            ? $returnRequest->bank_account_info
                            : null,
                    ];
                    break;

                default:
                    Log::warning('Trạng thái không hợp lệ', [
                        'status' => $status,
                        'return_request_id' => $returnRequest->id
                    ]);
                    return;
            }

            // Merge dữ liệu chung và riêng
            $emailData = array_merge($commonData, $specificData);

            // Gửi email
            Mail::send($template, $emailData, function ($message) use ($order, $subject) {
                $message->to($order->user_email)
                    ->subject($subject)
                    ->from(config('mail.from.address'), config('mail.from.name'));
            });
        } catch (\Exception $e) {
            Log::error('Gửi email thất bại: ' . $e->getMessage(), [
                'return_request_id' => $returnRequest->id,
                'error' => $e->getTraceAsString()
            ]);
        }
    }

    private function getRefundMethodName($method)
    {
        $methods = [
            'bank_transfer' => 'Chuyển khoản ngân hàng',
            'cash' => 'Tiền mặt',
            'wallet' => 'Ví điện tử',
            'credit' => 'Tín dụng cửa hàng'
        ];

        return $methods[$method] ?? $method;
    }

    public function sendVoucherEmail(array $userIds, string $voucherCode, ?string $voucherDescription = null, string $note = ''): void
    {
        try {
            // Tìm voucher
            $voucher = Voucher::where('code', $voucherCode)->first();
            if (!$voucher) {
                Log::warning('Không tìm thấy voucher', [
                    'voucher_code' => $voucherCode
                ]);
                return;
            }

            // Kiểm tra trạng thái voucher
            if (!$voucher->is_active || $voucher->isExpired()) {
                Log::warning('Voucher không hợp lệ để gửi', [
                    'voucher_code' => $voucherCode,
                    'is_active' => $voucher->is_active,
                    'is_expired' => $voucher->isExpired()
                ]);
                return;
            }

            // Lấy danh sách user
            $users = User::whereIn('id', $userIds)->get();
            if ($users->isEmpty()) {
                Log::warning('Không tìm thấy người dùng để gửi voucher', [
                    'user_ids' => $userIds
                ]);
                return;
            }

            // Chuẩn bị dữ liệu cho email
            $discountDescription = $voucher->discount_type === 'percent'
                ? "Giảm {$voucher->discount_value}%"
                : "Giảm " . number_format($voucher->discount_value, 0, ',', '.') . " VNĐ";

            if ($voucher->discount_type === 'percent' && $voucher->max_discount) {
                $discountDescription .= " (tối đa " . number_format($voucher->max_discount, 0, ',', '.') . " VNĐ)";
            }

            $emailData = [
                'voucherCode' => $voucher->code,
                'discountDescription' => $discountDescription,
                'minOrderValue' => $voucher->min_order_value
                    ? number_format($voucher->min_order_value, 0, ',', '.') . " VNĐ"
                    : "Không yêu cầu",
                'startDate' => $voucher->start_date
                    ? (is_string($voucher->start_date)
                        ? Carbon::parse($voucher->start_date)->format('d/m/Y H:i')
                        : $voucher->start_date->format('d/m/Y H:i'))
                    : "Không xác định",
                'endDate' => $voucher->end_date
                    ? (is_string($voucher->end_date)
                        ? Carbon::parse($voucher->end_date)->format('d/m/Y H:i')
                        : $voucher->end_date->format('d/m/Y H:i'))
                    : "Không xác định",
                'usagePerUser' => $voucher->usage_per_user ?? "Không giới hạn",
                'current_date' => now()->format('d/m/Y H:i'),
                'app_name' => config('app.name'),
                'app_logo' => asset('images/logo.png'),
                'note' => $note, // Thêm note vào emailData
            ];

            // Gửi email tới từng user (sử dụng queue)
            foreach ($users as $user) {
                if (empty($user->email)) {
                    Log::warning('Không thể gửi email: Người dùng không có email', [
                        'user_id' => $user->id,
                        'voucher_code' => $voucherCode
                    ]);
                    continue;
                }

                $emailData['userName'] = $user->name ?? "Khách hàng";

                // Sử dụng queue để gửi email
                Mail::send('emails.voucher', $emailData, function ($message) use ($user, $voucherCode) {
                    $message->to($user->email)
                        ->subject('Chúc mừng bạn nhận được voucher #' . $voucherCode)
                        ->from(config('mail.from.address'), config('mail.from.name'));
                });
            }
        } catch (\Exception $e) {
            Log::error('Gửi email voucher thất bại: ' . $e->getMessage(), [
                'user_ids' => $userIds,
                'voucher_code' => $voucherCode,
                'error' => $e->getTraceAsString()
            ]);
            throw $e; // Ném lỗi để controller xử lý
        }
    }

    public function sendVoucherEmailToEmails(array $emails, string $voucherCode, string $voucherDescription, string $note = ''): void
    {
        try {
            // Tìm voucher
            $voucher = Voucher::where('code', $voucherCode)->first();
            if (!$voucher) {
                Log::warning('Không tìm thấy voucher', [
                    'voucher_code' => $voucherCode
                ]);
                return;
            }

            // Kiểm tra trạng thái voucher
            if (!$voucher->is_active || $voucher->isExpired()) {
                Log::warning('Voucher không hợp lệ để gửi', [
                    'voucher_code' => $voucherCode,
                    'is_active' => $voucher->is_active,
                    'is_expired' => $voucher->isExpired()
                ]);
                return;
            }

            // Chuẩn bị mô tả giảm giá
            $discountDescription = $voucher->discount_type === 'percent'
                ? "Giảm {$voucher->discount_value}%"
                : "Giảm " . number_format($voucher->discount_value, 0, ',', '.') . " VNĐ";

            if ($voucher->discount_type === 'percent' && $voucher->max_discount) {
                $discountDescription .= " (tối đa " . number_format($voucher->max_discount, 0, ',', '.') . " VNĐ)";
            }

            // Chuẩn bị dữ liệu cho email
            $emailData = [
                'voucherCode' => $voucher->code,
                'discountDescription' => $discountDescription,
                'minOrderValue' => $voucher->min_order_value
                    ? number_format($voucher->min_order_value, 0, ',', '.') . " VNĐ"
                    : "Không yêu cầu",
                'startDate' => $voucher->start_date
                    ? (is_string($voucher->start_date)
                        ? Carbon::parse($voucher->start_date)->format('d/m/Y H:i')
                        : $voucher->start_date->format('d/m/Y H:i'))
                    : "Không xác định",
                'endDate' => $voucher->end_date
                    ? (is_string($voucher->end_date)
                        ? Carbon::parse($voucher->end_date)->format('d/m/Y H:i')
                        : $voucher->end_date->format('d/m/Y H:i'))
                    : "Không xác định",
                'usagePerUser' => $voucher->usage_per_user ?? "Không giới hạn",
                'current_date' => now()->format('d/m/Y H:i'),
                'app_name' => config('app.name'),
                'app_logo' => asset('images/logo.png'),
                'note' => $note, // Thêm note vào emailData
            ];

            // Gửi email tới từng email
            foreach ($emails as $email) {
                if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $emailData['userName'] = "Khách hàng"; // Không có thông tin user, đặt mặc định
                    Mail::send('emails.voucher', $emailData, function ($message) use ($email, $voucherCode) {
                        $message->to($email)
                            ->subject('Chúc mừng bạn nhận được voucher #' . $voucherCode)
                            ->from(config('mail.from.address'), config('mail.from.name'));
                    });
                } else {
                    Log::warning("Địa chỉ email không hợp lệ, bỏ qua: {$email}");
                }
            }
        } catch (\Exception $e) {
            Log::error("Lỗi khi gửi email voucher: {$e->getMessage()}");
            throw new \Exception("Không thể gửi email voucher: {$e->getMessage()}");
        }
    }

    /**
     * Gửi email tùy chỉnh tới danh sách email.
     *
     * @param array $emails Danh sách email nhận
     * @param string $subject Tiêu đề email
     * @param string $content Nội dung email
     * @return void
     * @throws \Exception
     */
    public function sendCustomEmailToEmails(array $emails, string $subject, string $content): void
    {
        try {
            // Loại bỏ email trùng lặp và kiểm tra tính hợp lệ
            $validEmails = array_unique(array_filter($emails, function ($email) {
                return filter_var($email, FILTER_VALIDATE_EMAIL);
            }));

            if (empty($validEmails)) {
                Log::warning('Không có email hợp lệ để gửi', [
                    'emails' => $emails
                ]);
                throw new \Exception('Không có email hợp lệ để gửi');
            }

            // Chuẩn bị dữ liệu cho email
            $emailData = [
                'subject' => $subject,
                'content' => $content,
                'current_date' => now()->format('d/m/Y H:i'),
                'app_name' => config('app.name'),
                'app_logo' => asset('images/logo.png'),
            ];

            // Gửi email tới từng email (sử dụng queue)
            foreach ($validEmails as $email) {
                $emailData['userName'] = "Khách hàng"; // Mặc định vì không có thông tin user

                Mail::send('emails.custom', $emailData, function ($message) use ($email, $subject) {
                    $message->to($email)
                        ->subject($subject)
                        ->from(config('mail.from.address'), config('mail.from.name'));
                });
            }
        } catch (\Exception $e) {
            Log::error("Lỗi khi gửi email tùy chỉnh: {$e->getMessage()}", [
                'emails' => $emails,
                'subject' => $subject,
                'error' => $e->getTraceAsString()
            ]);
            throw new \Exception("Không thể gửi email: {$e->getMessage()}");
        }
    }

    public function sendPersonalizedEmails(array $emailItems): void
    {
        Log::info("Bắt đầu gửi email cá nhân", ['email_items' => $emailItems]);
        try {
            foreach ($emailItems as $item) {
                $email = $item['email'] ?? null;
                $subject = $item['subject'] ?? 'Thông báo';
                $content = $item['content'] ?? '';
                $userName = $item['userName'] ?? 'Khách hàng';
    
                if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    Log::warning("Email không hợp lệ: $email", ['item' => $item]);
                    continue;
                }
    
                $emailData = [
                    'subject' => $subject,
                    'content' => $content,
                    'userName' => $userName,
                    'current_date' => now()->format('d/m/Y H:i'),
                    'app_name' => config('app.name'),
                    'app_logo' => asset('images/logo.png'),
                ];
    
                Log::info("Gửi email tới: $email", ['email_data' => $emailData]);
    
                Mail::send('emails.return_approved_admin', $emailData, function ($message) use ($email, $subject) {
                    $message->to($email)
                        ->subject($subject)
                        ->from(config('mail.from.address'), config('mail.from.name'));
                });
            }
        } catch (\Exception $e) {
            Log::error("Lỗi khi gửi email cá nhân: {$e->getMessage()}", [
                'email_items' => $emailItems,
                'trace' => $e->getTraceAsString(),
            ]);
            throw new \Exception("Không thể gửi email: {$e->getMessage()}");
        }
    }

}

@extends('emails.base')

@section('content')
    <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
            <td class="content-block">
                <h2>Yêu cầu hoàn trả #{{ $return_code }} đã được duyệt</h2>
            </td>
        </tr>
        <tr>
            <td class="content-block">
                <p>Xin chào {{ $user->name ?? $order->user_name ?? 'Khách hàng' }},</p>
                <p>Chúng tôi xin thông báo yêu cầu hoàn trả của bạn đã được duyệt vào {{ $approved_date }}.</p>
            </td>
        </tr>

        @if(!empty($admin_note))
            <tr>
                <td class="content-block">
                    <div class="note-box">
                        <strong>Ghi chú từ quản trị viên:</strong>
                        <p>{{ $admin_note }}</p>
                    </div>
                </td>
            </tr>
        @endif

        <tr>
            <td class="content-block">
                <h3>Hướng dẫn tiếp theo:</h3>
                <p>Vui lòng gửi sản phẩm về địa chỉ:</p>
                <address>
                    543 Nguyễn Trãi, P. Thanh Xuân Nam, Q. Thanh Xuân, TP. Hà Nội
                </address>
            </td>
        </tr>

    </table>
@endsection
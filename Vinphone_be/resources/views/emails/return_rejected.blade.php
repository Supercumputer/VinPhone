@extends('emails.base')

@section('content')
<table width="100%" cellpadding="0" cellspacing="0">
    <tr>
        <td class="content-block">
            <h2>Yêu cầu hoàn trả #{{ $return_code }} không được chấp nhận</h2>
        </td>
    </tr>
    <tr>
        <td class="content-block">
            <p>Xin chào {{ $user->name ?? $order->user_name ?? 'Khách hàng' }},</p>
            <p>Rất tiếc phải thông báo yêu cầu hoàn trả của bạn đã không được chấp nhận.</p>
        </td>
    </tr>
    
    <tr>
        <td class="content-block">
            <div class="alert-box" style="background-color: #fff3f3; border-left: 4px solid #ff5252; padding: 15px;">
                <strong style="color: #ff5252;">Lý do từ chối:</strong>
                <p>{{ $rejection_reason }}</p>
            </div>
        </td>
    </tr>
    
    <tr>
        <td class="content-block">
            <h3>Bạn có thể:</h3>
            <ul>
                <li>Liên hệ bộ phận CSKH để biết thêm chi tiết: 0325905331</li>
                <li>Kiểm tra lại chính sách hoàn trả của chúng tôi</li>
                <li>Đến trực tiếp địa chỉ của hàng của chúng tôi tại: 543 Nguyễn Trãi, P. Thanh Xuân Nam, Q. Thanh Xuân, TP. Hà Nội</li>
            </ul>
        </td>
    </tr>
    
</table>
@endsection
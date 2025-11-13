@extends('emails.base')

@section('content')
    <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
            <td class="content-block">
                <h2>Hoàn tiền thành công cho yêu cầu #{{ $return_code }}</h2>
            </td>
        </tr>
        <tr>
            <td class="content-block">
                <p>Xin chào {{ $user->name ?? $order->user_name ?? 'Khách hàng' }},</p>
                <p>Chúng tôi xin thông báo rằng yêu cầu hoàn trả của bạn đã được xử lý thành công vào ngày {{ $refunded_date }}.</p>
            </td>
        </tr>
        <tr>
            <td class="content-block">
                <div class="success-box">
                    <strong>Thông tin hoàn tiền:</strong>
                    <ul>
                        <li>Số tiền hoàn: {{ $refund_amount }}</li>
                        <li>Phương thức hoàn tiền: {{ $refund_method }}</li>
                        @if($bank_info)
                            <li>Thông tin ngân hàng: {{ $bank_info }}</li>
                        @endif
                        <li>Ngày hoàn tiền: {{ $refunded_date }}</li>
                    </ul>
                </div>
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
                <p>Nếu bạn có bất kỳ câu hỏi nào về quá trình hoàn tiền, vui lòng liên hệ với chúng tôi qua:</p>
                <ul>
                    <li>Email: <a href="mailto:vinphone28@gmail.com">vinphone28@gmail.com</a></li>
                    <li>Hotline: <a href="tel:0325905331">0325905331</a></li>
                </ul>
            </td>
        </tr>
    </table>
@endsection
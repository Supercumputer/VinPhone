@extends('emails.base')

@section('content')
<table width="100%" cellpadding="0" cellspacing="0">
    <tr>
        <td align="center">
            <table width="600" cellpadding="20" cellspacing="0" style="background-color: #ffffff; margin-top: 30px; border-radius: 8px;">
                <tr>
                    <td>
                        <h2>Xin chào {{ $userName ?? 'Khách hàng' }},</h2>
                        <p style="font-size: 16px; line-height: 1.5;">
                            {!! nl2br(e($content)) !!}
                        </p>
                        <p style="margin-top: 30px; font-size: 14px; color: #666;">
                            Trân trọng,<br>
                            <strong>{{ $app_name }}</strong><br>
                            <small>Gửi lúc: {{ $current_date }}</small>
                        </p>
                    </td>
                </tr>
                <tr>
                    <td align="center" style="padding-top: 20px; font-size: 12px; color: #999;">
                        © {{ now()->year }} {{ $app_name }}. Mọi quyền được bảo lưu.
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
@endsection
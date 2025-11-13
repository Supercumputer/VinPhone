<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Voucher</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 8px;
            background-color: #f9f9f9;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
        }
        .header img {
            max-width: 150px;
        }
        .voucher-code {
            background-color: #e8f4ff;
            padding: 10px;
            text-align: center;
            font-size: 18px;
            font-weight: bold;
            border-radius: 5px;
            margin: 10px 0;
        }
        .details {
            margin-top: 20px;
        }
        .details p {
            margin: 5px 0;
        }
        .footer {
            margin-top: 20px;
            text-align: center;
            font-size: 14px;
            color: #777;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Chúc mừng {{ $userName }} nhận được voucher!</h2>
        </div>

        <div class="voucher-code">
            Mã voucher: {{ $voucherCode }}
        </div>

        <div class="details">
            <p><strong>Chi tiết ưu đãi:</strong> {{ $discountDescription }}</p>
            <p><strong>Giá trị đơn hàng tối thiểu:</strong> {{ $minOrderValue }}</p>
            <p><strong>Ngày bắt đầu:</strong> {{ $startDate }}</p>
            <p><strong>Ngày hết hạn:</strong> {{ $endDate }}</p>
            <p><strong>Số lần sử dụng tối đa mỗi người:</strong> {{ $usagePerUser }}</p>
            <p><strong>Ngày gửi:</strong> {{ $current_date }}</p>
            @if($note)
                <p><strong>Ghi chú:</strong> {{ $note }}</p>
            @endif
        </div>

        <div class="footer">
            <p>Cảm ơn bạn đã ủng hộ <span style="font-weight: bold; color: rgb(189, 6, 43); font-size: large;">Vinphone</span>!</p>
            <p>Nếu có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ qua email: <br>
                <span>vinphone28@gmail.com</span> hoặc <span>hotline: 0325905331</span>
            </p>
            <address>
                543 Nguyễn Trãi, P. Thanh Xuân Nam, Q. Thanh Xuân, TP. Hà Nội
            </address>
        </div>
    </div>
</body>
</html>
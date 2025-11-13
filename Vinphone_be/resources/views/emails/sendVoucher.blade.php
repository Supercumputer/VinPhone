<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chúc mừng bạn nhận được voucher</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
            color: #333;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background-color: #4CAF50;
            padding: 20px;
            text-align: center;
            color: white;
        }
        .header img {
            max-width: 150px;
            height: auto;
        }
        .content {
            padding: 20px;
        }
        .content h1 {
            font-size: 24px;
            color: #4CAF50;
            margin-bottom: 10px;
        }
        .content p {
            font-size: 16px;
            line-height: 1.5;
            margin: 10px 0;
        }
        .voucher-code {
            font-size: 20px;
            font-weight: bold;
            color: #e91e63;
            text-align: center;
            padding: 10px;
            border: 2px dashed #e91e63;
            border-radius: 5px;
            margin: 15px 0;
        }
        .voucher-details {
            background-color: #f9f9f9;
            padding: 15px;
            border-radius: 5px;
            margin-top: 15px;
        }
        .voucher-details p {
            margin: 5px 0;
            font-size: 14px;
        }
        .footer {
            background-color: #f4f4f4;
            padding: 10px;
            text-align: center;
            font-size: 12px;
            color: #777;
        }
        .footer a {
            color: #4CAF50;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Chúc mừng bạn nhận được voucher!</h2>
        </div>
        <div class="content">
            <p>Kính gửi {{ $userName }},</p>
            <p>Chúng tôi rất vui được gửi đến bạn mã voucher đặc biệt từ <span style="font-weight: bold; color: rgb(189, 6, 43); font-size: large;">Vinphone</span>. Dùng mã này để nhận ưu đãi ngay hôm nay!</p>

            <div class="voucher-code">{{ $voucherCode }}</div>

            <div class="voucher-details">
                <p><strong>Mô tả ưu đãi:</strong> {{ $discountDescription }}</p>
                <p><strong>Đơn hàng tối thiểu:</strong> {{ $minOrderValue }}</p>
                <p><strong>Thời gian bắt đầu:</strong> {{ $startDate }}</p>
                <p><strong>Thời gian kết thúc:</strong> {{ $endDate }}</p>
                <p><strong>Số lần sử dụng mỗi người:</strong> {{ $usagePerUser }}</p>
            </div>

            <p>Hãy sử dụng mã này trước khi hết hạn nhé! Nếu có bất kỳ thắc mắc nào, đừng ngần ngại liên hệ với chúng tôi.</p>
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
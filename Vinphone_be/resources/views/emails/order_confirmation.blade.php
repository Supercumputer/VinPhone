<!DOCTYPE html>
<html>

<head>
    <title>{{ $subject }}</title>
    <style>
        /* Thêm CSS tùy chỉnh của bạn ở đây */
        .email-container {
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 5px;
        }

        .header {
            color: #2d3748;
            text-align: center;
        }

        .order-info {
            margin: 20px 0;
        }

        .footer {
            margin-top: 20px;
            font-size: 12px;
            color: #718096;
            text-align: center;
        }
    </style>
</head>

<body>
    <div class="email-container">
        <h1 class="header">{{ $subject }}</h1>

        <div class="order-info">
            <p>Xin chào,</p>
            <p>Cảm ơn bạn đã đặt hàng tại cửa hàng của chúng tôi.</p>

            <h3>Thông tin đơn hàng:</h3>
            <p><strong>Mã đơn hàng:</strong> #{{ $order->id }}</p>
            <p><strong>Mã tracking:</strong> {{ $order->tracking_number }}</p>
            <p><strong>Ngày đặt hàng:</strong> {{ $order->created_at->format('d/m/Y H:i') }}</p>

            <!-- Thêm các thông tin khác về đơn hàng nếu cần -->
        </div>

        <div class="footer">
            <p>Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi.</p>
            <p><strong>Cảm ơn bạn đã tin tưởng dịch vụ của Vinphone!</strong></p>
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

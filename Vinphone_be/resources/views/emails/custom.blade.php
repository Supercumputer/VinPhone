<!-- resources/views/emails/custom.blade.php -->
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>{{ $subject }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #f9f9f9;
        }
        .header {
            background-color: #007bff;
            color: white;
            padding: 20px;
            text-align: center;
        }
        .header img {
            max-width: 150px;
        }
        .content {
            padding: 20px;
            background-color: white;
            border-radius: 5px;
            margin: 10px;
        }
        .footer {
            text-align: center;
            padding: 20px;
            color: #777;
            font-size: 12px;
        }
        .footer a {
            color: #007bff;
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{ $subject }}</h1>
        </div>
        <div class="content">
            {!! nl2br(e($content)) !!}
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
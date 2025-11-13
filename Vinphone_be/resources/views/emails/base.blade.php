<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <style type="text/css">
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }

        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            text-align: center;
            margin-bottom: 20px;
        }

        .logo {
            max-height: 50px;
        }

        .content-block {
            padding: 15px 0;
        }

        .note-box {
            background: #f8f9fa;
            padding: 15px;
            border-left: 4px solid #6c757d;
        }

        .btn-primary {
            display: inline-block;
            padding: 10px 20px;
            background-color: #007bff;
            color: white !important;
            text-decoration: none;
            border-radius: 4px;
        }

        footer {
            margin-top: 30px;
            font-size: 12px;
            color: #6c757d;
        }

        .alert-box {
            background: #fff3f3;
            padding: 15px;
            border-left: 4px solid #ff5252;
            margin: 15px 0;
        }

        .success-box {
            background: #f0fff4;
            padding: 15px;
            border-left: 4px solid #38a169;
            margin: 15px 0;
        }

        .btn-secondary {
            display: inline-block;
            padding: 10px 20px;
            background-color: #f8f9fa;
            color: #333 !important;
            text-decoration: none;
            border-radius: 4px;
            border: 1px solid #ddd;
            margin-left: 10px;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">

        </div>

        @yield('content')

        <tr>
            <td class="content-block">
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
                    <p><strong>Cảm ơn bạn đã tin tưởng dịch vụ của Vinphone!</strong></p>
                    <p>Chúng tôi đánh giá cao sự hợp tác của bạn trong quá trình xử lý yêu cầu hoàn trả.
                        Mong rằng bạn sẽ tiếp tục ủng hộ chúng tôi trong thời gian tới.</p>
                    <p>Nếu có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ qua email: <br>
                        <span>vinphone28@gmail.com</span> hoặc <span>hotline: 0325905331</span>
                    </p>
                </div>
            </td>
        </tr>
    </div>
</body>

</html>

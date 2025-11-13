<!DOCTYPE html>
<html>
<head>
    <title>Google Login Error</title>
</head>
<body>
    <script>
        // Gửi thông báo lỗi đến cửa sổ chính (nếu là popup)
        if (window.opener) {
            window.opener.postMessage({
                type: 'GOOGLE_LOGIN_ERROR',
                error: '{{ $error }}',
                redirectUrl: '{{ $redirectUrl }}'
            }, '*');
            // Đóng popup
            window.close();
        } else {
            // Nếu không phải popup, chuyển hướng trực tiếp
            window.location.href = '{{ $redirectUrl }}';
        }
    </script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Google Login Callback</title>
</head>
<body>
    <script>
        // Gửi dữ liệu về trang chính (opener)
        window.opener.postMessage({
            token: '{{ $token }}',
            user: {!! json_encode($user) !!},
            roles: {!! json_encode($roles) !!},
            permissions: {!! json_encode($permissions) !!},
            expires_at: '{{ $expires_at }}'
        }, 'http://localhost:5173'); // Thay bằng URL frontend của bạn

        // Đóng popup
        window.close();
    </script>
</body>
</html>
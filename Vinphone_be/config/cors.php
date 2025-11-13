<?php

return [
    'paths' => ['api/*', 'broadcasting/auth'], // Cho phép CORS trên các route API và Pusher auth
    'allowed_methods' => ['*'], // Cho phép tất cả phương thức (GET, POST, PUT, DELETE, v.v.)
    'allowed_origins' => ['http://localhost:5173'], // Cho phép truy cập từ frontend
    'allowed_origins_patterns' => [], // Các pattern cho phép origins
    'allowed_headers' => ['*'], // Cho phép tất cả headers
    'exposed_headers' => [], // Các headers được expose
    'max_age' => 0, // Thời gian cache preflight request
    'supports_credentials' => true, // Có hỗ trợ credentials (cookies, authorization headers) không
];

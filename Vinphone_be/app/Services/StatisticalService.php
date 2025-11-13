<?php

namespace App\Services;

use App\Http\Resources\OrderResource;
use App\Http\Resources\StatiscalUserResource;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ReturnRequest;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Collection;

class StatisticalService
{

    public function newUserStatistics($from = null, $to = null, $limit)
    {

        try {
            $query = User::query();

            if ($from) {
                $query->where('created_at', '>=', Carbon::parse($from));
            }

            if ($to) {
                $query->where('created_at', '<=', Carbon::parse($to));
            }

            if ($limit) {
                $query->limit($limit);
            }

            $users = $query->orderBy('created_at', 'desc')->get();


            return $users->map(function ($user) {
                return new StatiscalUserResource($user);
            });
        } catch (\Exception $e) {
            return false;
        }
    }

    public function accountStatisticsLocked($limit = 10, $page = 1)
    {
        try {
            $users = User::where('active', 0)
                ->orderBy('created_at', 'desc')
                ->paginate($limit, ['*'], 'page', $page); // Truyền số trang vào paginate

            return [
                'users' => StatiscalUserResource::collection($users),
                'current_page' => $users->currentPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ];
        } catch (\Exception $e) {
            return [];
        }
    }

    public function bestPurchaseAccountStatistics($from, $to, $limit)
    {
        try {
            $query = User::whereHas('orders.statuses', function ($q) use ($from, $to) {
                $q->where('statuses.name', 'completed'); // Chỉ lấy đơn hàng có trạng thái "completed"

                if ($from) {
                    $q->where('order_status.created_at', '>=', Carbon::parse($from));
                }
                if ($to) {
                    $q->where('order_status.created_at', '<=', Carbon::parse($to));
                }
            });

            $users = $query->orderBy('created_at', 'desc')->paginate($limit);

            return $users->map(function ($user) {
                return new StatiscalUserResource($user);
            });
        } catch (\Exception $e) {
            return [];
        }
    }

    public function orderStatusStatistics($from, $to, $limit, $status)
    {
        try {
            $query = Order::whereHas('statuses', function ($q) use ($from, $to, $status) {
                $q->where('statuses.name', $status); // Lọc đơn hàng có trạng thái "completed"

                if ($from) {
                    $q->where('order_status.created_at', '>=', Carbon::parse($from));
                }
                if ($to) {
                    $q->where('order_status.created_at', '<=', Carbon::parse($to));
                }
            });

            $orders = $query->orderBy('created_at', 'desc')->paginate($limit);

            return $orders->map(function ($order) {
                return new OrderResource($order);
            });
        } catch (\Throwable $th) {
            return [];
        }
    }

    public function productStatistics($from, $to, $limit)
    {
        try {
            return Product::select('products.id', 'products.name')
                ->selectRaw('SUM(order_items.quantity) as total_sold')
                ->join('order_items', 'products.id', '=', 'order_items.product_id')
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->join('order_status', 'orders.id', '=', 'order_status.order_id')
                ->join('statuses', 'order_status.status_id', '=', 'statuses.id')
                ->whereBetween('orders.created_at', [$from, $to])
                ->where('statuses.name', 'completed') // Chỉ lấy đơn hàng đã hoàn thành
                ->where('products.is_variant', 0) // Loại bỏ sản phẩm biến thể
                ->groupBy('products.id', 'products.name')
                ->orderByDesc('total_sold')
                ->limit($limit)
                ->get();
        } catch (\Throwable $th) {
            //throw $th;
            return [];
        }
    }

    public function dashboardStatistics($from, $to)
    {
        try {
            $fromDate = Carbon::parse($from)->startOfDay();
            $toDate = Carbon::parse($to)->endOfDay();

            // 1. Tổng số người dùng mới
            $totalNewUsers = User::whereBetween('created_at', [$fromDate, $toDate])->count();

            // 2. Tổng số đơn hàng mới
            $totalNewOrders = Order::whereBetween('created_at', [$fromDate, $toDate])->count();

            // 3. Tổng doanh thu (chỉ tính đơn hàng có trạng thái cuối cùng là 4 hoặc 6)
            $totalSales = Order::join(DB::raw('(
            SELECT os.order_id, os.status_id, os.created_at
            FROM order_status os
            INNER JOIN (
                SELECT order_id, MAX(created_at) AS latest_status_time
                FROM order_status
                GROUP BY order_id
            ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
            WHERE os.status_id IN (4, 6)
        ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->sum('orders.final_price');

            // 4. Tổng số sản phẩm bán ra
            $totalSold = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
                ->join(DB::raw('(
                SELECT os.order_id, os.status_id, os.created_at
                FROM order_status os
                INNER JOIN (
                    SELECT order_id, MAX(created_at) AS latest_status_time
                    FROM order_status
                    GROUP BY order_id
                ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
                WHERE os.status_id IN (4, 6)
            ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->sum('order_details.quantity');

            // 5. Top 5 sản phẩm bán chạy nhất
            // $topSoldProducts = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
            //     ->join('products', 'order_details.product_id', '=', 'products.id')
            //     ->join(DB::raw('(
            //     SELECT os.order_id, os.status_id, os.created_at
            //     FROM order_status os
            //     INNER JOIN (
            //         SELECT order_id, MAX(created_at) AS latest_status_time
            //         FROM order_status
            //         GROUP BY order_id
            //     ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
            //     WHERE os.status_id IN (4, 6)
            // ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
            //     ->whereBetween('orders.created_at', [$fromDate, $toDate])
            //     ->groupBy('order_details.product_id', 'products.name', 'products.slug', 'products.sku', 'products.created_at', 'products.active', 'products.img_path')
            //     ->selectRaw('order_details.product_id, products.name, products.slug, products.sku, products.created_at, products.active, products.img_path, SUM(order_details.quantity) AS total_quantity')
            //     ->orderByDesc('total_quantity')
            //     ->limit(5)
            //     ->get();

            // $topSoldProducts->transform(function ($product) {
            //     $product->img_path = $product->img_path ? asset('storage/' . $product->img_path) : asset('images/default_product_image.jpg');
            //     return $product;
            // });
            //

            // 2. Top 5 sản phẩm bán chạy nhất (topSoldProducts)
            $topSoldProducts = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
                ->join(DB::raw('(
                SELECT os.order_id, os.status_id, os.created_at
                FROM order_status os
                INNER JOIN (
                    SELECT order_id, MAX(created_at) AS latest_status_time
                    FROM order_status
                    GROUP BY order_id
                ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
                WHERE os.status_id IN (4, 6)
            ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->leftJoin('products', 'order_details.product_id', '=', 'products.id')
                ->leftJoin('product_variants', 'order_details.product_variant_id', '=', 'product_variants.id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->groupBy('order_details.product_id', 'order_details.product_variant_id')
                ->selectRaw('
                order_details.product_id,
                order_details.product_variant_id,
                CASE 
                    WHEN products.deleted_at IS NULL THEN products.name
                    ELSE MAX(JSON_UNQUOTE(JSON_EXTRACT(order_details.meta_data, "$.product.name")))
                END AS product_name,
                CASE 
                    WHEN product_variants.deleted_at IS NULL THEN 0
                    ELSE MAX(JSON_EXTRACT(order_details.meta_data, "$.product_variant.attributes[*].name"))
                END AS variant_names,
                CASE 
                    WHEN products.deleted_at IS NULL THEN products.img_path
                    ELSE MAX(JSON_UNQUOTE(JSON_EXTRACT(order_details.meta_data, "$.product.img_path")))
                END AS img_path,
                CASE 
                    WHEN products.deleted_at IS NULL THEN products.created_at
                    ELSE MAX(JSON_UNQUOTE(JSON_EXTRACT(order_details.meta_data, "$.product.created_at")))
                END AS created_at,
               CASE 
                    WHEN products.deleted_at IS NULL THEN products.active
                    ELSE IFNULL(MAX(JSON_EXTRACT(order_details.meta_data, "$.product.active")), 0)
                END AS active,
                products.deleted_at AS product_deleted_at,
                product_variants.deleted_at AS variant_deleted_at,
                SUM(order_details.quantity) AS total_quantity
            ')
                ->orderByDesc('total_quantity')
                ->limit(5)
                ->get()
                ->map(function ($item) {
                    $item->product_name = $item->product_name ?? "Sản phẩm không xác định";
                    $item->img_path = $item->img_path ? asset('storage/' . $item->img_path) : null;
                    if ($item->variant_deleted_at) {
                        // Nếu biến thể đã bị xóa, lấy từ meta_data
                        if ($item->variant_names) {
                            $names = json_decode($item->variant_names, true);
                            $item->variant_name = is_array($names) ? implode(', ', $names) : '';
                        } else {
                            $item->variant_name = '';
                        }
                    } else {
                        // Nếu biến thể chưa bị xóa, lấy từ quan hệ attributeValues
                        if ($item->product_variant_id) {
                            $variant = ProductVariant::find($item->product_variant_id);
                            $item->variant_name = $variant ? $variant->attributeValues->pluck('name')->implode(', ') : '';
                        } else {
                            $item->variant_name = '';
                        }
                    }
                    return $item;
                });



            //
            // 6. Top 5 người dùng chi tiêu cao nhất
            $topUsers = DB::table('users')
                ->join('orders', 'users.id', '=', 'orders.user_id')
                ->join(DB::raw('(
                SELECT os.order_id, os.status_id, os.created_at
                FROM order_status os
                INNER JOIN (
                    SELECT order_id, MAX(created_at) AS latest_status_time
                    FROM order_status
                    GROUP BY order_id
                ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
                WHERE os.status_id IN (4, 6)
            ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->select('users.id', 'users.name', 'users.email', 'users.avatar', DB::raw('SUM(orders.final_price) AS total_spent'))
                ->groupBy('users.id', 'users.name', 'users.email', 'users.avatar')
                ->orderByDesc('total_spent')
                ->limit(5)
                ->get();

            $topUsers->transform(function ($user) {
                $user->avatar = $user->avatar ? asset('storage/' . $user->avatar) : asset('images/default_user_avatar.jpg');
                return $user;
            });

            // 7. Top 5 đơn hàng giá trị cao
            $topOrders = Order::join(DB::raw('(
            SELECT os.order_id, os.status_id, os.created_at
            FROM order_status os
            INNER JOIN (
                SELECT order_id, MAX(created_at) AS latest_status_time
                FROM order_status
                GROUP BY order_id
            ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
            WHERE os.status_id IN (4, 6)
        ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->select('orders.*')
                ->orderByDesc('orders.final_price')
                ->limit(5)
                ->get();

            return [
                'totalNewUsers' => (int) $totalNewUsers,
                'totalNewOrders' => (int) $totalNewOrders,
                'totalSales' => (float) $totalSales,
                'totalSold' => (int) $totalSold,
                'topSoldProducts' => $topSoldProducts,
                'topNewUsers' => $topUsers,
                'topOrders' => $topOrders,
            ];
        } catch (\Throwable $th) {

            return [
                'totalNewUsers' => 0,
                'totalNewOrders' => 0,
                'totalSales' => 0,
                'totalSold' => 0,
                'topSoldProducts' => [],
                'topNewUsers' => [],
                'topOrders' => [],
            ];
        }
    }

    public function getListSatisticsUser($from, $to, $type, $limit, $page)
    {
        try {
            $fromDate = Carbon::parse($from)->startOfDay();
            $toDate = Carbon::parse($to)->endOfDay();
            $offset = ($page - 1) * $limit;

            $result = [];

            if ($type == '1') {

                // Top khách hàng chi tiêu - Đã có tài khoản
                $topSpendingUsers = DB::table('users')
                    ->join('orders', 'users.id', '=', 'orders.user_id')
                    ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                    ->join('order_status', function ($join) {
                        $join->on('orders.id', '=', 'order_status.order_id')
                            ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                    })
                    ->whereIn('order_status.status_id', [4, 6])
                    ->whereBetween('orders.created_at', [$fromDate, $toDate])
                    ->select(
                        'users.id',
                        'users.name',
                        'users.email',
                        'users.avatar',
                        DB::raw('SUM(orders.final_price) as total_spent')
                    )
                    ->groupBy('users.id', 'users.name', 'users.email', 'users.avatar')
                    ->orderByDesc('total_spent')
                    ->having('total_spent', '>=', 10000000)
                    ->offset($offset)
                    ->limit($limit)
                    ->get();

                // Top khách hàng chi tiêu - Chưa có tài khoản
                $topSpendingGuests = DB::table('orders')
                    ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                    ->join('order_status', function ($join) {
                        $join->on('orders.id', '=', 'order_status.order_id')
                            ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                    })
                    ->whereIn('order_status.status_id', [4, 6])
                    ->whereBetween('orders.created_at', [$fromDate, $toDate])
                    ->whereNull('orders.user_id')
                    ->whereNotNull('orders.user_email')
                    ->select(
                        DB::raw('NULL as id'),
                        'orders.user_name as name',
                        DB::raw('LOWER(orders.user_email) as email'),
                        DB::raw('NULL as avatar'),
                        DB::raw('SUM(orders.final_price) as total_spent')
                    )
                    ->groupBy('orders.user_email', 'orders.user_name')
                    ->orderByDesc('total_spent')
                    ->having('total_spent', '>=', 10000000)
                    ->offset($offset)
                    ->limit($limit)
                    ->get();

                $result = [
                    'topSpendingUsers' => $topSpendingUsers,
                    'topSpendingGuests' => $topSpendingGuests,
                ];
            } elseif ($type == '2') {

                // Top khách mua nhiều - Đã có tài khoản
                $frequentPurchaseUsers = DB::table('users')
                    ->join('orders', 'users.id', '=', 'orders.user_id')
                    ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                    ->join('order_status', function ($join) {
                        $join->on('orders.id', '=', 'order_status.order_id')
                            ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                    })
                    ->whereIn('order_status.status_id', [4, 6])
                    ->whereBetween('orders.created_at', [$fromDate, $toDate])
                    ->select(
                        'users.id',
                        'users.name',
                        'users.email',
                        'users.avatar',
                        DB::raw('COUNT(orders.id) as order_count')
                    )
                    ->groupBy('users.id', 'users.name', 'users.email', 'users.avatar')
                    ->having('order_count', '>=', 5)
                    ->orderByDesc('order_count')
                    ->offset($offset)
                    ->limit($limit)
                    ->get();

                // Top khách mua nhiều - Chưa có tài khoản
                $frequentPurchaseGuests = DB::table('orders')
                    ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                    ->join('order_status', function ($join) {
                        $join->on('orders.id', '=', 'order_status.order_id')
                            ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                    })
                    ->whereIn('order_status.status_id', [4, 6])
                    ->whereBetween('orders.created_at', [$fromDate, $toDate])
                    ->whereNull('orders.user_id')
                    ->whereNotNull('orders.user_email')
                    ->select(
                        DB::raw('NULL as id'),
                        'orders.user_name as name',
                        DB::raw('LOWER(orders.user_email) as email'),
                        DB::raw('NULL as avatar'),
                        DB::raw('COUNT(orders.id) as order_count')
                    )
                    ->groupBy('orders.user_email', 'orders.user_name')
                    ->having('order_count', '>=', 5)
                    ->orderByDesc('order_count')
                    ->offset($offset)
                    ->limit($limit)
                    ->get();

                $result = [
                    'frequentPurchaseUsers' => $frequentPurchaseUsers,
                    'frequentPurchaseGuests' => $frequentPurchaseGuests,
                ];
            }

            return $result;
        } catch (\Throwable $th) {
            return [];
        }
    }

    public function StatisticsUser($from, $to)
    {
        try {
            $fromDate = Carbon::parse($from)->startOfDay();
            $toDate = Carbon::parse($to)->endOfDay();

            // Tài khoản bị khóa
            $lockedAccounts = User::whereBetween('created_at', [$fromDate, $toDate])
                ->where('active', 0)
                ->selectRaw('deactivation_reason, COUNT(*) as count')
                ->groupBy('deactivation_reason')
                ->get();
            $totalLockedAccounts = $lockedAccounts->sum('count');

            // Top khách hàng chi tiêu - Đã có tài khoản
            $topSpendingUsers = DB::table('users')
                ->join('orders', 'users.id', '=', 'orders.user_id')
                ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->join('order_status', function ($join) {
                    $join->on('orders.id', '=', 'order_status.order_id')
                        ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                })
                ->whereIn('order_status.status_id', [4, 6])
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->select(
                    'users.id',
                    'users.name',
                    'users.email',
                    'users.avatar',
                    DB::raw('SUM(orders.final_price) as total_spent')
                )
                ->groupBy('users.id', 'users.name', 'users.email', 'users.avatar')
                ->orderByDesc('total_spent')
                ->having('total_spent', '>=', 10000000)
                ->get();

            // Top khách hàng chi tiêu - Chưa có tài khoản
            $topSpendingGuests = DB::table('orders')
                ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->join('order_status', function ($join) {
                    $join->on('orders.id', '=', 'order_status.order_id')
                        ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                })
                ->whereIn('order_status.status_id', [4, 6])
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->whereNull('orders.user_id')
                ->whereNotNull('orders.user_email')
                ->select(
                    DB::raw('NULL as id'),
                    'orders.user_name as name',
                    DB::raw('LOWER(orders.user_email) as email'),
                    DB::raw('NULL as avatar'),
                    DB::raw('SUM(orders.final_price) as total_spent')
                )
                ->groupBy('orders.user_email', 'orders.user_name')
                ->orderByDesc('total_spent')
                ->having('total_spent', '>=', 10000000)
                ->get();

            // Phân loại giá trị đơn hàng - Đã có tài khoản
            $highValueOrdersDataUsers = [
                ['range' => '10-15 triệu', 'count' => $topSpendingUsers->whereBetween('total_spent', [10000000, 15000000])->count()],
                ['range' => '15-20 triệu', 'count' => $topSpendingUsers->whereBetween('total_spent', [15000000, 20000000])->count()],
                ['range' => '> 20 triệu', 'count' => $topSpendingUsers->where('total_spent', '>', 20000000)->count()],
            ];

            // Phân loại giá trị đơn hàng - Chưa có tài khoản
            $highValueOrdersDataGuests = [
                ['range' => '10-15 triệu', 'count' => $topSpendingGuests->whereBetween('total_spent', [10000000, 15000000])->count()],
                ['range' => '15-20 triệu', 'count' => $topSpendingGuests->whereBetween('total_spent', [15000000, 20000000])->count()],
                ['range' => '> 20 triệu', 'count' => $topSpendingGuests->where('total_spent', '>', 20000000)->count()],
            ];

            // Top khách mua nhiều - Đã có tài khoản
            $frequentPurchaseUsers = DB::table('users')
                ->join('orders', 'users.id', '=', 'orders.user_id')
                ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->join('order_status', function ($join) {
                    $join->on('orders.id', '=', 'order_status.order_id')
                        ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                })
                ->whereIn('order_status.status_id', [4, 6])
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->select('users.id', DB::raw('COUNT(orders.id) as order_count'))
                ->groupBy('users.id')
                ->having('order_count', '>=', 5)
                ->get();

            // Top khách mua nhiều - Chưa có tài khoản
            $frequentPurchaseGuests = DB::table('orders')
                ->join(DB::raw('(SELECT order_id, MAX(created_at) AS latest_status_time FROM order_status GROUP BY order_id) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->join('order_status', function ($join) {
                    $join->on('orders.id', '=', 'order_status.order_id')
                        ->on('latest_status.latest_status_time', '=', 'order_status.created_at');
                })
                ->whereIn('order_status.status_id', [4, 6])
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->whereNull('orders.user_id')
                ->whereNotNull('orders.user_email')
                ->select(DB::raw('LOWER(orders.user_email) as email'), DB::raw('COUNT(orders.id) as order_count'))
                ->groupBy('orders.user_email')
                ->having('order_count', '>=', 5)
                ->get();

            // Phân loại số đơn hàng - Đã có tài khoản
            $frequentPurchasesDataUsers = [
                ['purchases' => '5-7 đơn', 'count' => $frequentPurchaseUsers->whereBetween('order_count', [5, 7])->count()],
                ['purchases' => '8-10 đơn', 'count' => $frequentPurchaseUsers->whereBetween('order_count', [8, 10])->count()],
                ['purchases' => '> 10 đơn', 'count' => $frequentPurchaseUsers->where('order_count', '>', 10)->count()],
            ];

            // Phân loại số đơn hàng - Chưa có tài khoản
            $frequentPurchasesDataGuests = [
                ['purchases' => '5-7 đơn', 'count' => $frequentPurchaseGuests->whereBetween('order_count', [5, 7])->count()],
                ['purchases' => '8-10 đơn', 'count' => $frequentPurchaseGuests->whereBetween('order_count', [8, 10])->count()],
                ['purchases' => '> 10 đơn', 'count' => $frequentPurchaseGuests->where('order_count', '>', 10)->count()],
            ];

            // Tài khoản theo giới tính
            $genderData = User::whereBetween('created_at', [$fromDate, $toDate])
                ->selectRaw('gender, COUNT(*) as count')
                ->groupBy('gender')
                ->get()
                ->map(function ($item) {
                    return ['name' => $item->gender, 'value' => (int) $item->count];
                })
                ->toArray();
            $totalAccounts = array_sum(array_column($genderData, 'value'));

            // Tổng số khách VIP và trung thành
            $totalHighValueAccounts = $topSpendingUsers->count() + $topSpendingGuests->count();
            $totalFrequentPurchaseAccounts = $frequentPurchaseUsers->count() + $frequentPurchaseGuests->count();

            return [
                'lockedAccountsData' => $lockedAccounts,
                'totalLockedAccounts' => $totalLockedAccounts,
                'topSpendingUsers' => $topSpendingUsers,
                'countTopSpendingUsers' => $topSpendingUsers->count(),
                'countTopSpendingGuests' => $topSpendingGuests->count(),
                'countFrequentPurchaseUsers' => $frequentPurchaseUsers->count(),
                'countFrequentPurchaseGuests' => $frequentPurchaseGuests->count(),
                'topSpendingGuests' => $topSpendingGuests,
                'highValueOrdersDataUsers' => $highValueOrdersDataUsers,
                'highValueOrdersDataGuests' => $highValueOrdersDataGuests,
                'frequentPurchaseUsers' => $frequentPurchaseUsers,
                'frequentPurchaseGuests' => $frequentPurchaseGuests,
                'frequentPurchasesDataUsers' => $frequentPurchasesDataUsers,
                'frequentPurchasesDataGuests' => $frequentPurchasesDataGuests,
                'genderData' => $genderData,
                'totalAccounts' => (int) $totalAccounts,
                'totalHighValueAccounts' => (int) $totalHighValueAccounts,
                'totalFrequentPurchaseAccounts' => (int) $totalFrequentPurchaseAccounts,
            ];
        } catch (\Throwable $th) {
            return ['success' => false, 'data' => []];
        }
    }
    public function StatisticsProduct($from, $to)
    {
        try {
            $fromDate = Carbon::parse($from)->startOfDay();
            $toDate = Carbon::parse($to)->endOfDay();

            // 1. Tổng số sản phẩm đã bán (totalSold)
            $totalSold = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
                ->join('order_status', 'orders.id', '=', 'order_status.order_id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->whereIn('order_status.status_id', [4, 6])
                ->whereIn('orders.id', function ($query) {
                    $query->selectRaw('order_status.order_id')
                        ->from('order_status')
                        ->whereIn('order_status.status_id', [4, 6])
                        ->groupBy('order_status.order_id')
                        ->havingRaw('MAX(order_status.created_at) = order_status.created_at');
                })
                ->sum('order_details.quantity');

            // 2. Top 5 sản phẩm bán chạy nhất (topSoldProducts)
            $topSoldProducts = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
                ->join(DB::raw('(
                SELECT os.order_id, os.status_id, os.created_at
                FROM order_status os
                INNER JOIN (
                    SELECT order_id, MAX(created_at) AS latest_status_time
                    FROM order_status
                    GROUP BY order_id
                ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
                WHERE os.status_id IN (4, 6)
            ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->leftJoin('products', 'order_details.product_id', '=', 'products.id')
                ->leftJoin('product_variants', 'order_details.product_variant_id', '=', 'product_variants.id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->groupBy('order_details.product_id', 'order_details.product_variant_id')
                ->selectRaw('
                order_details.product_id,
                order_details.product_variant_id,
                CASE 
                    WHEN products.deleted_at IS NULL THEN products.name
                    ELSE MAX(JSON_UNQUOTE(JSON_EXTRACT(order_details.meta_data, "$.product.name")))
                END AS product_name,
                CASE 
                    WHEN product_variants.deleted_at IS NULL THEN 0
                    ELSE MAX(JSON_EXTRACT(order_details.meta_data, "$.product_variant.attributes[*].name"))
                END AS variant_names,
                products.deleted_at AS product_deleted_at,
                product_variants.deleted_at AS variant_deleted_at,
                SUM(order_details.quantity) AS total_quantity
            ')
                ->orderByDesc('total_quantity')
                ->limit(5)
                ->get()
                ->map(function ($item) {
                    $item->product_name = $item->product_name ?? "Sản phẩm không xác định";
                    if ($item->variant_deleted_at) {
                        // Nếu biến thể đã bị xóa, lấy từ meta_data
                        if ($item->variant_names) {
                            $names = json_decode($item->variant_names, true);
                            $item->variant_name = is_array($names) ? implode(', ', $names) : '';
                        } else {
                            $item->variant_name = '';
                        }
                    } else {
                        // Nếu biến thể chưa bị xóa, lấy từ quan hệ attributeValues
                        if ($item->product_variant_id) {
                            $variant = ProductVariant::find($item->product_variant_id);
                            $item->variant_name = $variant ? $variant->attributeValues->pluck('name')->implode(', ') : '';
                        } else {
                            $item->variant_name = '';
                        }
                    }
                    return $item;
                });

            // $soldByCategory = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
            //     ->join('products', 'order_details.product_id', '=', 'products.id')
            //     ->join('product_category', 'products.id', '=', 'product_category.product_id')
            //     ->join('categories', 'product_category.category_id', '=', 'categories.id')
            //     ->join(DB::raw('(
            //         SELECT os.order_id, os.status_id, os.created_at
            //         FROM order_status os
            //         INNER JOIN (
            //             SELECT order_id, MAX(created_at) AS latest_status_time
            //             FROM order_status
            //             GROUP BY order_id
            //         ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
            //         WHERE os.status_id IN (4, 6)
            //     ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
            //     ->whereBetween('orders.created_at', [$fromDate, $toDate])
            //     ->whereRaw('products.deleted_at IS NULL OR products.deleted_at IS NOT NULL') // cho phép lấy cả sản phẩm đã soft delete
            //     ->groupBy('product_category.category_id', 'categories.name')
            //     ->selectRaw('categories.name AS category_name, SUM(order_details.quantity) AS total_quantity')
            //     ->orderByDesc('total_quantity')
            //     ->get();

            $soldByCategory = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
                ->join(DB::raw('(
        SELECT os.order_id, os.status_id, os.created_at
        FROM order_status os
        INNER JOIN (
            SELECT order_id, MAX(created_at) AS latest_status_time
            FROM order_status
            GROUP BY order_id
        ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
        WHERE os.status_id IN (4, 6)  -- Trạng thái 4 hoặc 6
    ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->leftJoin('products', 'order_details.product_id', '=', 'products.id')
                ->leftJoin('product_variants', 'order_details.product_variant_id', '=', 'product_variants.id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])  // Lọc theo khoảng thời gian
                ->get()
                ->flatMap(function ($item) {
                    $meta = json_decode($item->meta_data, true);

                    // Lấy danh sách categories từ meta_data
                    $categories = $meta['product']['categories'] ?? [];

                    // Nếu không có categories thì bỏ qua
                    if (empty($categories)) {
                        return collect();
                    }

                    // Trả về mỗi category kèm theo số lượng đã bán
                    return collect($categories)->map(function ($category) use ($item) {
                        return [
                            'category_id' => $category['id'],
                            'category_name' => $category['name'],
                            'quantity' => $item->quantity,
                        ];
                    });
                })
                ->groupBy('category_id')  // Gom nhóm theo category_id
                ->map(function (Collection $items) {
                    return [
                        'category_id' => $items->first()['category_id'],
                        'category_name' => $items->first()['category_name'],
                        'total_quantity' => $items->sum('quantity'),
                    ];
                })
                ->sortByDesc('total_quantity')  // Sắp xếp theo tổng số lượng bán
                ->values();  // Đảm bảo chỉ trả về dữ liệu theo thứ tự đã sắp xếp



            // 4. Top 5 sản phẩm có doanh thu cao nhất (topRevenueProducts)
            $topRevenueProducts = OrderDetail::join('orders', 'order_details.order_id', '=', 'orders.id')
                ->join(DB::raw('(
                SELECT os.order_id, os.status_id, os.created_at
                FROM order_status os
                INNER JOIN (
                    SELECT order_id, MAX(created_at) AS latest_status_time
                    FROM order_status
                    GROUP BY order_id
                ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
                WHERE os.status_id IN (4, 6)
            ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->leftJoin('products', 'order_details.product_id', '=', 'products.id')
                ->leftJoin('product_variants', 'order_details.product_variant_id', '=', 'product_variants.id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->groupBy('order_details.product_id', 'order_details.product_variant_id')
                ->selectRaw('
                order_details.product_id,
                order_details.product_variant_id,
                CASE 
                    WHEN products.deleted_at IS NULL THEN products.name
                    ELSE MAX(JSON_UNQUOTE(JSON_EXTRACT(order_details.meta_data, "$.product.name")))
                END AS product_name,
                CASE 
                    WHEN product_variants.deleted_at IS NULL THEN 0
                    ELSE MAX(JSON_EXTRACT(order_details.meta_data, "$.product_variant.attributes[*].name"))
                END AS variant_names,
                products.deleted_at AS product_deleted_at,
                product_variants.deleted_at AS variant_deleted_at,
                SUM(order_details.total_price) AS total_revenue
            ')
                ->orderByDesc('total_revenue')
                ->limit(5)
                ->get()
                ->map(function ($item) {
                    $item->product_name = $item->product_name ?? "Sản phẩm không xác định";
                    if ($item->variant_deleted_at) {
                        // Nếu biến thể đã bị xóa, lấy từ meta_data
                        if ($item->variant_names) {
                            $names = json_decode($item->variant_names, true);
                            $item->variant_name = is_array($names) ? implode(', ', $names) : '';
                        } else {
                            $item->variant_name = '';
                        }
                    } else {
                        // Nếu biến thể chưa bị xóa, lấy từ quan hệ attributeValues
                        if ($item->product_variant_id) {
                            $variant = ProductVariant::find($item->product_variant_id);
                            $item->variant_name = $variant ? $variant->attributeValues->pluck('name')->implode(', ') : '';
                        } else {
                            $item->variant_name = '';
                        }
                    }
                    return $item;
                });

            // 5. Tình trạng tồn kho (inventoryStatus)
            $inventoryStatusProducts = Product::whereDoesntHave('productVariants')
                ->selectRaw('CASE
                    WHEN stock <= 10 THEN "Sắp hết hàng"
                    WHEN stock > 10 AND stock <= 50 THEN "Còn ít hàng"
                    ELSE "Còn nhiều hàng"
                END as status, COUNT(*) as count')
                ->groupBy('status')
                ->get();

            $inventoryStatusVariants = ProductVariant::selectRaw('CASE
                    WHEN stock <= 10 THEN "Sắp hết hàng"
                    WHEN stock > 10 AND stock <= 50 THEN "Còn ít hàng"
                    ELSE "Còn nhiều hàng"
                END as status, COUNT(*) as count')
                ->groupBy('status')
                ->get();

            $inventoryStatus = collect([
                'Sắp hết hàng' => 0,
                'Còn ít hàng' => 0,
                'Còn nhiều hàng' => 0,
            ]);

            foreach ($inventoryStatusProducts as $status) {
                $inventoryStatus[$status->status] += $status->count;
            }
            foreach ($inventoryStatusVariants as $status) {
                $inventoryStatus[$status->status] += $status->count;
            }
            $inventoryStatus = $inventoryStatus->map(function ($count, $status) {
                return ['status' => $status, 'count' => $count];
            })->values();

            // 6. Tổng số sản phẩm bị hoàn trả (trạng thái approved hoặc refunded)
            $totalReturnedItems = ReturnRequest::whereIn('status', [
                ReturnRequest::STATUS_APPROVED,
                ReturnRequest::STATUS_REFUNDED
            ])
                ->whereBetween('created_at', [$fromDate, $toDate])
                ->sum('quantity');

            // 7. Tỷ lệ hoàn trả
            $returnRate = $totalSold > 0 ? ($totalReturnedItems / $totalSold) * 100 : 0;

            return [
                'totalSold' => (int) $totalSold,
                'topSoldProducts' => $topSoldProducts,
                'soldByCategory' => $soldByCategory,
                'topRevenueProducts' => $topRevenueProducts,
                'inventoryStatus' => $inventoryStatus,
                'returnRate' => round($returnRate, 2),
                'totalReturnedItems' => (int) $totalReturnedItems,
            ];
        } catch (\Throwable $th) {
            // \Log::error("StatisticsProduct error: " . $th->getMessage());
            // return $th;
            return [
                'totalSold' => 0,
                'topSoldProducts' => [],
                'soldByCategory' => [],
                'topRevenueProducts' => [],
                'inventoryStatus' => [],
                'returnRate' => 0,
                'totalReturnedItems' => 0,
            ];
        }
    }

    public function StatisticsOrder($from, $to)
    {
        try {
            $fromDate = Carbon::parse($from)->startOfDay();
            $toDate = Carbon::parse($to)->endOfDay();

            $totalOrders = Order::whereBetween('created_at', [$fromDate, $toDate])
                ->whereIn('id', function ($query) {
                    $query->select('os.order_id')
                        ->from('order_status as os')
                        ->join(DB::raw('(
                SELECT order_id, MAX(created_at) AS latest_status_time
                FROM order_status
                GROUP BY order_id
            ) latest'), 'os.order_id', '=', 'latest.order_id')
                        ->whereColumn('os.created_at', 'latest.latest_status_time')
                        ->whereIn('os.status_id', [4, 6]);
                })
                ->count();

            // 2. Top 5 đơn hàng có giá trị cao nhất (topRevenueOrders)
            $topRevenueOrders = Order::join(DB::raw('(
            SELECT os.order_id, os.status_id, os.created_at
            FROM order_status os
            INNER JOIN (
                SELECT order_id, MAX(created_at) AS latest_status_time
                FROM order_status
                GROUP BY order_id
            ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
            WHERE os.status_id IN (4, 6)
        ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->selectRaw('orders.id, orders.total_price AS total_revenue')
                ->orderByDesc('total_revenue')
                ->limit(5)
                ->get();

            // 3. Số lượng đơn hàng theo trạng thái (ordersByStatus)
            $ordersByStatus = Order::join(DB::raw('(
                SELECT os.order_id, os.status_id, os.created_at
                FROM order_status os
                INNER JOIN (
                    SELECT order_id, MAX(created_at) AS latest_status_time
                    FROM order_status
                    GROUP BY order_id
                ) latest ON os.order_id = latest.order_id AND os.created_at = latest.latest_status_time
            ) AS latest_status'), 'orders.id', '=', 'latest_status.order_id')
                ->whereBetween('orders.created_at', [$fromDate, $toDate])
                ->groupBy('latest_status.status_id')
                ->selectRaw('
                    latest_status.status_id,
                    CASE 
                        WHEN latest_status.status_id = 1 THEN "Chờ xử lý"
                        WHEN latest_status.status_id = 2 THEN "Đã xác nhận"
                        WHEN latest_status.status_id = 3 THEN "Đang giao hàng"
                        WHEN latest_status.status_id = 4 THEN "Đã giao hàng"
                        WHEN latest_status.status_id = 5 THEN "Đã hủy"
                        WHEN latest_status.status_id = 6 THEN "Hoàn thành"
                    END AS status_name,
                    COUNT(*) AS total_orders
                ')
                ->get();

            // Đảm bảo tất cả trạng thái được trả về (kể cả trạng thái không có đơn hàng)
            $allStatuses = [
                ['status_id' => 1, 'status_name' => 'Chờ xử lý', 'total_orders' => 0],
                ['status_id' => 2, 'status_name' => 'Đã xác nhận', 'total_orders' => 0],
                ['status_id' => 3, 'status_name' => 'Đang giao hàng', 'total_orders' => 0],
                ['status_id' => 4, 'status_name' => 'Đã giao hàng', 'total_orders' => 0],
                ['status_id' => 5, 'status_name' => 'Đã hủy', 'total_orders' => 0],
                ['status_id' => 6, 'status_name' => 'Hoàn thành', 'total_orders' => 0],
            ];

            $ordersByStatus = collect($allStatuses)->map(function ($status) use ($ordersByStatus) {
                $found = $ordersByStatus->firstWhere('status_id', $status['status_id']);
                return $found ? [
                    'status_id' => $found['status_id'],
                    'status_name' => $found['status_name'],
                    'total_orders' => (int) $found['total_orders'],
                ] : $status;
            })->values();

            return [
                'totalOrders' => (int) $totalOrders,
                'topRevenueOrders' => $topRevenueOrders,
                'ordersByStatus' => $ordersByStatus,
            ];
        } catch (\Throwable $th) {

            return [
                'totalOrders' => 0,
                'topRevenueOrders' => [],
                'ordersByStatus' => [],
            ];
        }
    }
    public function statisticsRevenue($from, $to, $timeRange = 'month')
    {
        try {
            // Parse từ dữ liệu 'from' và 'to' từ frontend
            $fromDate = Carbon::parse($from);
            $toDate = Carbon::parse($to);

            // Tạo mảng để lưu labels và data
            $labels = [];
            $data = [
                'revenue' => [],
                'returns' => [],
            ];

            // Lọc trạng thái đơn hàng 4 (Delivered) và 6 (Completed)
            $validStatuses = [4, 6];

            switch ($timeRange) {
                case "day":
                    $fromDate = $fromDate->copy()->startOfDay();
                    $toDate = $fromDate->copy()->endOfDay();

                    for ($hour = 0; $hour < 24; $hour++) {
                        $labels[] = $hour . 'h';

                        $hourStart = $fromDate->copy()->setHour($hour)->startOfHour();
                        $hourEnd = $fromDate->copy()->setHour($hour)->endOfHour();

                        // Doanh thu
                        $revenueQuery = Order::join(DB::raw('(
                            SELECT order_id, status_id
                            FROM order_status
                            WHERE (order_id, created_at) IN (
                                SELECT order_id, MAX(created_at)
                                FROM order_status
                                GROUP BY order_id
                            )
                        ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                            ->whereBetween('orders.created_at', [$hourStart, $hourEnd])
                            ->whereIn('latest_status.status_id', $validStatuses);

                        // Hoàn trả
                        $returnQuery = ReturnRequest::where('status', 'refunded')
                            ->whereBetween('created_at', [$hourStart, $hourEnd]);

                        $data['revenue'][] = (float)$revenueQuery->sum('orders.final_price');
                        $data['returns'][] = (float)$returnQuery->sum('refund_amount');
                    }
                    break;

                case "week":
                    $fromDate = $fromDate->copy()->startOfWeek();
                    $toDate = $toDate->copy()->endOfWeek();
                    $period = CarbonPeriod::create($fromDate, $toDate);

                    foreach ($period as $date) {
                        $labels[] = $date->format('d/m');

                        $dayStart = $date->copy()->startOfDay();
                        $dayEnd = $date->copy()->endOfDay();

                        // Doanh thu
                        $revenueQuery = Order::join(DB::raw('(
                            SELECT order_id, status_id
                            FROM order_status
                            WHERE (order_id, created_at) IN (
                                SELECT order_id, MAX(created_at)
                                FROM order_status
                                GROUP BY order_id
                            )
                        ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                            ->whereBetween('orders.created_at', [$dayStart, $dayEnd])
                            ->whereIn('latest_status.status_id', $validStatuses);

                        // Hoàn trả
                        $returnQuery = ReturnRequest::where('status', 'refunded')
                            ->whereBetween('created_at', [$dayStart, $dayEnd]);

                        $data['revenue'][] = (float)$revenueQuery->sum('orders.final_price');
                        $data['returns'][] = (float)$returnQuery->sum('refund_amount');
                    }
                    break;

                case "month":
                    $fromDate = $fromDate->copy()->startOfMonth();
                    $toDate = $toDate->copy()->endOfMonth();

                    for ($day = 1; $day <= $toDate->day; $day++) {
                        $labels[] = "Ngày " . $day;

                        $dayStart = $fromDate->copy()->setDay($day)->startOfDay();
                        $dayEnd = $dayStart->copy()->endOfDay();

                        // Doanh thu
                        $revenueQuery = Order::join(DB::raw('(
                            SELECT order_id, status_id
                            FROM order_status
                            WHERE (order_id, created_at) IN (
                                SELECT order_id, MAX(created_at)
                                FROM order_status
                                GROUP BY order_id
                            )
                        ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                            ->whereBetween('orders.created_at', [$dayStart, $dayEnd])
                            ->whereIn('latest_status.status_id', $validStatuses);

                        // Hoàn trả
                        $returnQuery = ReturnRequest::where('status', 'refunded')
                            ->whereBetween('created_at', [$dayStart, $dayEnd]);

                        $data['revenue'][] = (float)$revenueQuery->sum('orders.final_price');
                        $data['returns'][] = (float)$returnQuery->sum('refund_amount');
                    }
                    break;

                case "year":
                    $fromDate = $fromDate->copy()->startOfYear();
                    $toDate = $toDate->copy()->endOfYear();

                    for ($month = 1; $month <= 12; $month++) {
                        $labels[] = "Tháng " . $month;

                        $monthStart = $fromDate->copy()->setMonth($month)->startOfMonth();
                        $monthEnd = $monthStart->copy()->endOfMonth();

                        // Doanh thu
                        $revenueQuery = Order::join(DB::raw('(
                            SELECT order_id, status_id
                            FROM order_status
                            WHERE (order_id, created_at) IN (
                                SELECT order_id, MAX(created_at)
                                FROM order_status
                                GROUP BY order_id
                            )
                        ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                            ->whereBetween('orders.created_at', [$monthStart, $monthEnd])
                            ->whereIn('latest_status.status_id', $validStatuses);

                        // Hoàn trả
                        $returnQuery = ReturnRequest::where('status', 'refunded')
                            ->whereBetween('created_at', [$monthStart, $monthEnd]);

                        $data['revenue'][] = (float)$revenueQuery->sum('orders.final_price');
                        $data['returns'][] = (float)$returnQuery->sum('refund_amount');
                    }
                    break;

                case "custom":
                    $period = CarbonPeriod::create($fromDate, $toDate);

                    foreach ($period as $date) {
                        $labels[] = $date->format('d/m');

                        $dayStart = $date->copy()->startOfDay();
                        $dayEnd = $date->copy()->endOfDay();

                        // Doanh thu
                        $revenueQuery = Order::join(DB::raw('(
                            SELECT order_id, status_id
                            FROM order_status
                            WHERE (order_id, created_at) IN (
                                SELECT order_id, MAX(created_at)
                                FROM order_status
                                GROUP BY order_id
                            )
                        ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                            ->whereBetween('orders.created_at', [$dayStart, $dayEnd])
                            ->whereIn('latest_status.status_id', $validStatuses);

                        // Hoàn trả
                        $returnQuery = ReturnRequest::where('status', 'refunded')
                            ->whereBetween('created_at', [$dayStart, $dayEnd]);

                        $data['revenue'][] = (float)$revenueQuery->sum('orders.final_price');
                        $data['returns'][] = (float)$returnQuery->sum('refund_amount');
                    }
                    break;

                default:
                    return [
                        'success' => false,
                        'message' => 'Invalid time range',
                    ];
            }

            // Tính tổng doanh thu và tổng hoàn trả
            $totalRevenue = array_sum($data['revenue']);
            $totalReturn = array_sum($data['returns']);

            return [
                'totalRevenue' => (float)$totalRevenue,
                'totalReturn' => (float)$totalReturn,
                'labels' => $labels,
                'revenueByTime' => $data['revenue'],
                'returnsByTime' => $data['returns'],
            ];
        } catch (\Throwable $th) {
            return [
                'success' => false,
                'message' => 'Lỗi khi tải dữ liệu thống kê',
                'error' => $th->getMessage(),
            ];
        }
    }

    // public function getStatisticsByTimeRange($from, $to, $timeRange)
    // {
    //     // Parse từ dữ liệu 'from' và 'to' từ frontend
    //     $fromDate = Carbon::parse($from);
    //     $toDate = Carbon::parse($to);

    //     // Tạo mảng để lưu labels và data
    //     $labels = [];
    //     $data = [
    //         'revenue' => [],
    //         'newOrders' => []
    //     ];

    //     switch ($timeRange) {
    //         case "day":
    //             // Xử lý theo giờ trong ngày
    //             $labels = [];
    //             for ($hour = $fromDate->hour; $hour <= $toDate->hour; $hour++) {
    //                 $labels[] = $hour . 'h';  // Labels theo giờ
    //             }

    //             // Lấy doanh thu và số đơn hàng mới cho từng giờ
    //             for ($hour = $fromDate->hour; $hour <= $toDate->hour; $hour++) {
    //                 $hourStart = $fromDate->copy()->setHour($hour)->startOfHour();
    //                 $hourEnd = $fromDate->copy()->setHour($hour)->endOfHour();

    //                 // Tính tổng doanh thu trong khoảng thời gian này
    //                 $data['revenue'][] = Order::whereBetween('created_at', [$hourStart, $hourEnd])->sum('final_price');
    //                 // Tính số đơn hàng mới trong khoảng thời gian này
    //                 $data['newOrders'][] = Order::whereBetween('created_at', [$hourStart, $hourEnd])->count();
    //             }
    //             break;

    //         case "week":
    //             // Xử lý theo tuần
    //             $labels = [];
    //             $startOfWeek = $fromDate->startOfWeek();
    //             $endOfWeek = $toDate->endOfWeek();

    //             while ($startOfWeek->lte($endOfWeek)) {
    //                 $labels[] = $startOfWeek->format('D');  // Labels theo ngày trong tuần
    //                 $startOfWeek->addDay();
    //             }

    //             // Lấy doanh thu và số đơn hàng mới cho từng ngày trong tuần
    //             foreach ($labels as $label) {
    //                 $dayStart = $fromDate->copy()->startOfWeek()->addDays(array_search($label, $labels));
    //                 $dayEnd = $dayStart->copy()->endOfDay();

    //                 $data['revenue'][] = Order::whereBetween('created_at', [$dayStart, $dayEnd])->sum('final_price');
    //                 $data['newOrders'][] = Order::whereBetween('created_at', [$dayStart, $dayEnd])->count();
    //             }
    //             break;

    //         case "month":
    //             // Xử lý theo tháng
    //             $labels = [];
    //             for ($day = 1; $day <= $toDate->day; $day++) {
    //                 $labels[] = "Ngày " . $day;  // Labels theo ngày trong tháng
    //             }

    //             // Lấy doanh thu và số đơn hàng mới cho từng ngày trong tháng
    //             foreach ($labels as $label) {
    //                 $dayStart = $fromDate->copy()->setDay(array_search($label, $labels) + 1)->startOfDay();
    //                 $dayEnd = $dayStart->copy()->endOfDay();

    //                 $data['revenue'][] = Order::whereBetween('created_at', [$dayStart, $dayEnd])->sum('final_price');
    //                 $data['newOrders'][] = Order::whereBetween('created_at', [$dayStart, $dayEnd])->count();
    //             }
    //             break;

    //         case "year":
    //             // Xử lý theo năm
    //             $labels = [];
    //             for ($month = 1; $month <= 12; $month++) {
    //                 $labels[] = "Tháng " . $month;  // Labels theo tháng
    //             }

    //             // Lấy doanh thu và số đơn hàng mới cho từng tháng trong năm
    //             foreach ($labels as $label) {
    //                 $monthStart = $fromDate->copy()->setMonth(array_search($label, $labels) + 1)->startOfMonth();
    //                 $monthEnd = $monthStart->copy()->endOfMonth();

    //                 $data['revenue'][] = Order::whereBetween('created_at', [$monthStart, $monthEnd])->sum('final_price');
    //                 $data['newOrders'][] = Order::whereBetween('created_at', [$monthStart, $monthEnd])->count();
    //             }
    //             break;

    //         case "custom":
    //             // Trường hợp chọn khoảng thời gian tùy chỉnh
    //             break;

    //         default:
    //             return response()->json(['message' => 'Invalid time range']);
    //     }

    //     // Trả về dữ liệu
    //     return response()->json([
    //         'labels' => $labels,
    //         'data' => $data,
    //     ]);
    // }

    public function getStatisticsByTimeRange($from, $to, $timeRange)
    {
        // Parse từ dữ liệu 'from' và 'to' từ frontend
        $fromDate = Carbon::parse($from);
        $toDate = Carbon::parse($to);

        // Tạo mảng để lưu labels và data
        $labels = [];
        $data = [
            'revenue' => [],
            'newOrders' => []
        ];

        // Lọc trạng thái đơn hàng 4 (hoàn thành) và 6 (giao hàng)
        $validStatuses = [4, 6];

        switch ($timeRange) {
            case "day":
                $fromDate = $fromDate->copy()->startOfDay();
                $toDate = $toDate->copy()->endOfDay();

                for ($hour = 0; $hour < 24; $hour++) {
                    $labels[] = $hour . 'h';

                    $hourStart = $fromDate->copy()->setHour($hour)->startOfHour();
                    $hourEnd = $fromDate->copy()->setHour($hour)->endOfHour();

                    $query = Order::join(DB::raw('(
                    SELECT order_id, status_id
                    FROM order_status
                    WHERE (order_id, created_at) IN (
                        SELECT order_id, MAX(created_at)
                        FROM order_status
                        GROUP BY order_id
                    )
                ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                        ->whereBetween('orders.created_at', [$hourStart, $hourEnd])
                        ->whereIn('latest_status.status_id', $validStatuses);

                    $data['revenue'][] = $query->sum('orders.final_price');
                    $data['newOrders'][] = $query->count();
                }
                break;

            case "week":
                $period = \Carbon\CarbonPeriod::create($fromDate, $toDate);

                foreach ($period as $date) {
                    $labels[] = $date->format('d/m');

                    $dayStart = $date->copy()->startOfDay();
                    $dayEnd = $date->copy()->endOfDay();

                    $query = Order::join(DB::raw('(
                    SELECT order_id, status_id
                    FROM order_status
                    WHERE (order_id, created_at) IN (
                        SELECT order_id, MAX(created_at)
                        FROM order_status
                        GROUP BY order_id
                    )
                ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                        ->whereBetween('orders.created_at', [$dayStart, $dayEnd])
                        ->whereIn('latest_status.status_id', $validStatuses);

                    $data['revenue'][] = $query->sum('orders.final_price');
                    $data['newOrders'][] = $query->count();
                }
                break;

            case "month":
                for ($day = 1; $day <= $toDate->day; $day++) {
                    $labels[] = "Ngày " . $day;
                }

                foreach ($labels as $label) {
                    $dayStart = $fromDate->copy()->setDay(array_search($label, $labels) + 1)->startOfDay();
                    $dayEnd = $dayStart->copy()->endOfDay();

                    $query = Order::join(DB::raw('(
                    SELECT order_id, status_id
                    FROM order_status
                    WHERE (order_id, created_at) IN (
                        SELECT order_id, MAX(created_at)
                        FROM order_status
                        GROUP BY order_id
                    )
                ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                        ->whereBetween('orders.created_at', [$dayStart, $dayEnd])
                        ->whereIn('latest_status.status_id', $validStatuses);

                    $data['revenue'][] = $query->sum('orders.final_price');
                    $data['newOrders'][] = $query->count();
                }
                break;

            case "year":
                for ($month = 1; $month <= 12; $month++) {
                    $labels[] = "Tháng " . $month;
                }

                foreach ($labels as $label) {
                    $monthStart = $fromDate->copy()->setMonth(array_search($label, $labels) + 1)->startOfMonth();
                    $monthEnd = $monthStart->copy()->endOfMonth();

                    $query = Order::join(DB::raw('(
                    SELECT order_id, status_id
                    FROM order_status
                    WHERE (order_id, created_at) IN (
                        SELECT order_id, MAX(created_at)
                        FROM order_status
                        GROUP BY order_id
                    )
                ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                        ->whereBetween('orders.created_at', [$monthStart, $monthEnd])
                        ->whereIn('latest_status.status_id', $validStatuses);

                    $data['revenue'][] = $query->sum('orders.final_price');
                    $data['newOrders'][] = $query->count();
                }
                break;

            case "custom":
                $period = \Carbon\CarbonPeriod::create($fromDate, $toDate);

                foreach ($period as $date) {
                    $labels[] = $date->format('d/m');

                    $dayStart = $date->copy()->startOfDay();
                    $dayEnd = $date->copy()->endOfDay();

                    $query = Order::join(DB::raw('(
                    SELECT order_id, status_id
                    FROM order_status
                    WHERE (order_id, created_at) IN (
                        SELECT order_id, MAX(created_at)
                        FROM order_status
                        GROUP BY order_id
                    )
                ) as latest_status'), 'orders.id', '=', 'latest_status.order_id')
                        ->whereBetween('orders.created_at', [$dayStart, $dayEnd])
                        ->whereIn('latest_status.status_id', $validStatuses);

                    $data['revenue'][] = $query->sum('orders.final_price');
                    $data['newOrders'][] = $query->count();
                }
                break;

            default:
                return response()->json(['message' => 'Invalid time range']);
        }

        return response()->json([
            'labels' => $labels,
            'data' => $data,
        ]);
    }
    public function getInventoryByStatus($status)
    {
        $validStatuses = ['Sắp hết hàng', 'Còn ít hàng', 'Còn nhiều hàng'];

        if (!in_array($status, $validStatuses)) {
            return ['error' => 'Trạng thái không hợp lệ'];
        }

        // Biến thể sản phẩm
        $variants = ProductVariant::with([
            'product:id,name,img_path,price,active',
            'attributeValues',
            'sales:id,name' // Thêm tên chương trình sale
        ])
            ->select('id', 'product_id', 'stock', 'price')
            ->selectRaw('
            CASE
                WHEN stock <= 10 THEN "Sắp hết hàng"
                WHEN stock > 10 AND stock <= 50 THEN "Còn ít hàng"
                ELSE "Còn nhiều hàng"
            END AS stock_status
        ')
            ->having('stock_status', '=', $status)
            ->get()
            ->map(function ($item) {
                return [
                    'type' => 'variant',
                    'product_id' => $item->product_id,
                    'product_name' => $item->product->name ?? 'Không rõ',
                    'variant_id' => $item->id,
                    'variant_name' => $item->attributeValues->pluck('name')->implode(', '),
                    'stock' => $item->stock,
                    'price' => $item->price ?? $item->product->price ?? 0,
                    'img_path' => $item->product->img_path ? asset('storage/' . $item->product->img_path) : null,
                    'active' => $item->product->active,
                    'status' => $item->stock_status,
                    'sales' => $item->sales->map(function ($sale) {
                        return [
                            'id' => $sale->id,
                            'name' => $sale->name,
                        ];
                    }),
                ];
            });

        // Sản phẩm không có biến thể
        $products = Product::whereDoesntHave('productVariants')
            ->with('sales:id,name') // Thêm tên chương trình sale
            ->select('id', 'name', 'stock', 'price', 'img_path', 'active')
            ->selectRaw('
            CASE
                WHEN stock <= 10 THEN "Sắp hết hàng"
                WHEN stock > 10 AND stock <= 50 THEN "Còn ít hàng"
                ELSE "Còn nhiều hàng"
            END AS stock_status
        ')
            ->having('stock_status', '=', $status)
            ->get()
            ->map(function ($item) {
                return [
                    'type' => 'product',
                    'product_id' => $item->id,
                    'product_name' => $item->name,
                    'variant_id' => null,
                    'variant_name' => null,
                    'stock' => $item->stock,
                    'price' => $item->price,
                    'img_path' => $item->img_path ? asset('storage/' . $item->img_path) : null,
                    'active' => $item->active,
                    'status' => $item->stock_status,
                    'sales' => $item->sales->map(function ($sale) {
                        return [
                            'id' => $sale->id,
                            'name' => $sale->name,
                        ];
                    }),
                ];
            });

        return collect($variants)->merge($products)->sortBy('stock')->take(10)->values()->toArray();
    }
}

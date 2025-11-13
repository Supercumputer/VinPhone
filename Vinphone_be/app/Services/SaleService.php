<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\SaleProductVariant;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class SaleService
{

    public function getSales($filters, $perPage)
    {
        $now = Carbon::now();

        // 1️⃣ Tự động cập nhật active = 0 nếu sale hết hạn
        // Sale::whereNotNull('end_time')
        //     ->where('end_time', '<', $now)
        //     ->where('active', 1)
        //     ->update(['active' => 0]);

        $this->rollbackInvalidSales();


        $sales = Sale::query();



        if (!empty($filters['name'])) {
            $sales->where('name', 'like', '%' . $filters['name'] . '%');
        }
        if (!empty($filters['description'])) {
            $sales->where('description', 'like', '%' . $filters['description'] . '%');
        }
        if (!empty($filters['active'])) {
            $sales->where('active', $filters['active']);
        }

        return $sales->orderBy('created_at', 'desc')->paginate($perPage);
    }




    public function createSales(array $data)
    {
        // Kiểm tra và thiết lập ngày giờ bắt đầu
        if (!empty($data['start_time'])) {
            $startTime = Carbon::parse($data['start_time']);
            if ($startTime->lt(now())) {
                throw new \Exception("Thời gian bắt đầu không được nhỏ hơn hiện tại.");
            }
            $data['start_time'] = $startTime;
        } else {
            throw new \Exception("Thời gian bắt đầu là bắt buộc.");
        }

        // Kiểm tra và thiết lập ngày giờ kết thúc
        if (!empty($data['end_time'])) {
            $endTime = Carbon::parse($data['end_time']);

            // Kiểm tra thời gian kết thúc phải lớn hơn hoặc bằng thời gian bắt đầu
            if ($endTime->lte($data['start_time'])) {
                throw new \Exception("Thời gian kết thúc phải lớn hơn thời gian bắt đầu.");
            }

            // Kiểm tra thời gian kết thúc phải lớn hơn hoặc bằng hiện tại (nếu active)
            if (!empty($data['active']) && $endTime->lt(now())) {
                throw new \Exception("Thời gian kết thúc phải lớn hơn hoặc bằng hiện tại khi kích hoạt sale.");
            }

            $data['end_time'] = $endTime;
        } else {
            throw new \Exception("Thời gian kết thúc là bắt buộc.");
        }

        // Kiểm tra trùng thời gian với các chương trình đang bật
        if (!empty($data['active']) && $data['active']) {
            $start = $data['start_time'];
            $end = $data['end_time'];

            $conflictSale = Sale::where('active', 1)
                ->where(function ($query) use ($start, $end) {
                    $query->where(function ($q) use ($start, $end) {
                        // Sale hiện tại bắt đầu trong khoảng sale đang có
                        $q->where('start_time', '<=', $start)
                            ->where('end_time', '>=', $start);
                    })
                        ->orWhere(function ($q) use ($start, $end) {
                            // Sale hiện tại kết thúc trong khoảng sale đang có
                            $q->where('start_time', '<=', $end)
                                ->where('end_time', '>=', $end);
                        })
                        ->orWhere(function ($q) use ($start, $end) {
                            // Sale hiện tại bao phủ sale đang có
                            $q->where('start_time', '>=', $start)
                                ->where('end_time', '<=', $end);
                        })
                        ->orWhere(function ($q) use ($start, $end) {
                            // Sale đang có bao phủ sale hiện tại
                            $q->where('start_time', '<=', $start)
                                ->where('end_time', '>=', $end);
                        });
                })
                ->exists();

            if ($conflictSale) {
                throw new \Exception("Chỉ được phép có 1 chương trình sale hoạt động tại một thời điểm. Hãy chọn thời gian bắt đầu sau khi chương trình hiện tại kết thúc.");
            }
        }

        // Tạo sale và trả về
        return Sale::create($data);
    }


    public function updateSales(Sale $sale, array $data)
    {
        $now = Carbon::now(); // Lấy thời gian hiện tại
        $isActive = $sale->active == 1; // Kiểm tra trạng thái hiện tại

        // Kiểm tra nếu start_time và end_time lớn hơn hiện tại
        $isFutureSale = $sale->start_time > $now && $sale->end_time > $now;

        // Kiểm tra nếu start_time nhỏ hơn hoặc bằng hiện tại
        $isPastStartTime = $sale->start_time <= $now;

        // Thiết lập start_time và end_time với định dạng gốc (giữ giờ/phút/giây)
        if (isset($data['start_time'])) {
            $data['start_time'] = Carbon::parse($data['start_time']);
        }
        if (isset($data['end_time'])) {
            $data['end_time'] = Carbon::parse($data['end_time']);
        }

        // Nếu chỉ cập nhật active, không thay đổi start_time và end_time
        if (isset($data['active']) && count($data) === 1) {
            $data['status_action'] = $data['active'] == 0 ? 1 : 0;
            $sale->update($data);
            return $sale;
        }

        // Kiểm tra trùng thời gian với các chương trình đang bật
        if (isset($data['start_time']) && isset($data['end_time']) && (!isset($data['active']) || $data['active'])) {
            $start = $data['start_time'];
            $end = $data['end_time'];

            $conflictSale = Sale::where('active', 1)
                ->where('id', '!=', $sale->id) // Loại trừ sale hiện tại
                ->where(function ($query) use ($start, $end) {
                    $query->where(function ($q) use ($start, $end) {
                        // Sale hiện tại bắt đầu trong khoảng sale đang có
                        $q->where('start_time', '<=', $start)
                            ->where('end_time', '>=', $start);
                    })
                        ->orWhere(function ($q) use ($start, $end) {
                            // Sale hiện tại kết thúc trong khoảng sale đang có
                            $q->where('start_time', '<=', $end)
                                ->where('end_time', '>=', $end);
                        })
                        ->orWhere(function ($q) use ($start, $end) {
                            // Sale hiện tại bao phủ sale đang có
                            $q->where('start_time', '>=', $start)
                                ->where('end_time', '<=', $end);
                        })
                        ->orWhere(function ($q) use ($start, $end) {
                            // Sale đang có bao phủ sale hiện tại
                            $q->where('start_time', '<=', $start)
                                ->where('end_time', '>=', $end);
                        });
                })
                ->exists();

            if ($conflictSale) {
                throw new \Exception('Thời gian của chương trình giảm giá này trùng với một chương trình đang bật.');
            }
        }

        // Nếu sale đang bật và đã bắt đầu
        if ($isActive && $isPastStartTime) {
            if (isset($data['start_time']) && $data['start_time']->lt($now)) {
                throw new \Exception('Thời gian bắt đầu phải lớn hơn hoặc bằng thời gian hiện tại.');
            }
            if (isset($data['end_time'])) {
                if ($data['end_time']->lt($now)) {
                    throw new \Exception('Thời gian kết thúc phải lớn hơn hoặc bằng thời gian hiện tại.');
                }
                $startTime = isset($data['start_time']) ? $data['start_time'] : $sale->start_time;
                if ($data['end_time']->lte($startTime)) {
                    throw new \Exception('Thời gian kết thúc phải lớn hơn thời gian bắt đầu.');
                }
            }
        }

        // Nếu sale chưa bắt đầu và còn trong tương lai
        if ($isActive && $isFutureSale) {
            if (isset($data['start_time'])) {
                if ($data['start_time']->lt($now)) {
                    throw new \Exception('Thời gian bắt đầu phải lớn hơn hoặc bằng thời gian hiện tại.');
                }

                if (!isset($data['end_time']) || empty($data['end_time'])) {
                    $data['end_time'] = $sale->end_time;
                }

                if ($data['end_time']->lte($data['start_time'])) {
                    throw new \Exception('Thời gian kết thúc phải lớn hơn thời gian bắt đầu.');
                }
            }

            if (isset($data['end_time']) && !isset($data['start_time'])) {
                if ($data['end_time']->lte($sale->start_time)) {
                    throw new \Exception('Thời gian kết thúc phải lớn hơn thời gian bắt đầu.');
                }
            }
        }

        // Nếu sale đang tắt (active = 0)
        if (!$isActive) {
            if (!isset($data['start_time']) || empty($data['start_time'])) {
                $data['start_time'] = $sale->start_time;
            }

            if ($data['start_time']->lt($now)) {
                throw new \Exception('Thời gian bắt đầu phải lớn hơn hoặc bằng thời gian hiện tại.');
            }

            if (!isset($data['end_time']) || empty($data['end_time'])) {
                $data['end_time'] = $sale->end_time;
            }

            if ($data['end_time']->lte($data['start_time'])) {
                throw new \Exception('Thời gian kết thúc phải lớn hơn thời gian bắt đầu.');
            }
        }

        if (isset($data['active'])) {
            $data['status_action'] = $data['active'] == 0 ? 1 : 0;
        }

        // Cập nhật sale
        $sale->update($data);

        return $sale;
    }

    // public function addProductToSale(Sale $sale, array $data)
    // {
    //     try {
    //         return DB::transaction(function () use ($sale, $data) {
    //             Log::info("Bắt đầu thêm sản phẩm vào chương trình sale.", $data);

    //             // 🔹 Kiểm tra chương trình sale có đang active không
    //             if ($sale->active != 1) {
    //                 Log::error("Lỗi: Chương trình sale đang bị vô hiệu hóa.");
    //                 throw new \Exception("Chương trình sale đang bị vô hiệu hóa.");
    //             }

    //             // 🔹 Kiểm tra sản phẩm có tồn tại và đang active không
    //             $product = Product::where('id', $data['product_id'])
    //                 ->where('active', 1)
    //                 ->first();

    //             if (!$product) {
    //                 Log::error("Lỗi: Sản phẩm không tồn tại hoặc đã bị vô hiệu hóa.");
    //                 throw new \Exception("Sản phẩm không tồn tại hoặc đã bị vô hiệu hóa.");
    //             }

    //             // 🔹 Nếu không có biến thể được chọn → Áp dụng giảm giá cho sản phẩm chính và tất cả biến thể của nó
    //             if (empty($data['product_variant_id'])) {
    //                 // Kiểm tra nếu sản phẩm đã có trong chương trình sale
    //                 $existingProduct = $sale->products()->where('product_id', $product->id)->exists();
    //                 if ($existingProduct) {
    //                     Log::error("Lỗi: Sản phẩm đã có trong chương trình sale.");
    //                     throw new \Exception("Sản phẩm đã có trong chương trình sale.");
    //                 }

    //                 // Thêm sản phẩm vào chương trình sale với discount_type và discount_value
    //                 $sale->products()->attach($product->id, [
    //                     'discount_type' => $data['discount_type'],
    //                     'discount_value' => $data['discount_value']
    //                 ]);

    //                 // Cập nhật giá trị giảm giá cho tất cả biến thể của sản phẩm này
    //                 ProductVariant::where('product_id', $product->id)->update([
    //                     'discount_type' => $data['discount_type'],
    //                     'discount_value' => $data['discount_value']
    //                 ]);

    //             } else {
    //                 // 🔹 Nếu có biến thể sản phẩm được chọn → Chỉ cập nhật giá trị giảm giá cho biến thể đó
    //                 $productVariant = ProductVariant::where('id', $data['product_variant_id'])
    //                     ->where('product_id', $product->id)
    //                     ->where('active', 1)
    //                     ->first();

    //                 if (!$productVariant) {
    //                     Log::error("Lỗi: Biến thể không hợp lệ hoặc đã bị vô hiệu hóa.");
    //                     throw new \Exception("Biến thể không hợp lệ hoặc đã bị vô hiệu hóa.");
    //                 }

    //                 // Kiểm tra nếu biến thể đã tồn tại trong chương trình sale
    //                 $existingVariant = $sale->productVariants()->where('product_variant_id', $data['product_variant_id'])->exists();
    //                 if ($existingVariant) {
    //                     Log::error("Lỗi: Biến thể sản phẩm đã có trong chương trình sale.");
    //                     throw new \Exception("Biến thể sản phẩm đã có trong chương trình sale.");
    //                 }

    //                 // Thêm biến thể vào chương trình sale với discount_type và discount_value
    //                 $sale->productVariants()->attach($data['product_variant_id'], [
    //                     'discount_type' => $data['discount_type'],
    //                     'discount_value' => $data['discount_value'],
    //                     'product_id' => $data['product_id']
    //                 ]);
    //             }

    //             Log::info("Thêm sản phẩm vào chương trình sale thành công.");
    //             return $sale;
    //         });
    //     } catch (ModelNotFoundException $e) {
    //         Log::error("Lỗi: Không tìm thấy sản phẩm hoặc biến thể. " . $e->getMessage());
    //         throw new \Exception("Sản phẩm hoặc biến thể không tồn tại.");
    //     } catch (\Exception $e) {
    //         Log::error("Lỗi khi thêm sản phẩm vào chương trình sale: " . $e->getMessage());
    //         throw new \Exception($e->getMessage());
    //     }
    // }

    public function addProductToSale(Sale $sale, array $data)
    {
        try {
            return DB::transaction(function () use ($sale, $data) {
                Log::info("Bắt đầu thêm sản phẩm vào chương trình sale.", $data);

                // 🔹 Kiểm tra chương trình sale có đang active không
                if ($sale->active != 1) {
                    Log::error("Lỗi: Chương trình sale đang bị vô hiệu hóa.");
                    throw new \Exception("Chương trình sale đang bị vô hiệu hóa.");
                }

                // 🔹 Kiểm tra sản phẩm có tồn tại và đang active không
                $product = Product::where('id', $data['product_id'])
                    ->where('active', 1)
                    ->first();

                if (!$product) {
                    Log::error("Lỗi: Sản phẩm không tồn tại hoặc đã bị vô hiệu hóa.");
                    throw new \Exception("Sản phẩm không tồn tại hoặc đã bị vô hiệu hóa.");
                }

                // 🔹 Nếu không có biến thể được chọn → Áp dụng giảm giá cho sản phẩm chính và tất cả biến thể của nó
                if (empty($data['product_variant_id'])) {
                    // Kiểm tra nếu sản phẩm đã có trong chương trình sale
                    $existingProduct = $sale->products()->where('product_id', $product->id)->exists();
                    if ($existingProduct) {
                        Log::error("Lỗi: Sản phẩm đã có trong chương trình sale.");
                        throw new \Exception("Sản phẩm đã có trong chương trình sale.");
                    }

                    // Thêm sản phẩm vào chương trình sale với discount_type và discount_value
                    $sale->products()->attach($product->id, [
                        'discount_type' => $data['discount_type'],
                        'discount_value' => $data['discount_value']
                    ]);

                    // Cập nhật giá trị giảm giá cho tất cả biến thể của sản phẩm này
                    $productVariants = ProductVariant::where('product_id', $product->id)->get();
                    if ($productVariants->count()) {
                        foreach ($productVariants as $variant) {
                            $variant->update([
                                'discount_type' => $data['discount_type'],
                                'discount_value' => $data['discount_value']
                            ]);
                        }
                    }
                } else {
                    // 🔹 Nếu có biến thể sản phẩm được chọn → Chỉ cập nhật giá trị giảm giá cho biến thể đó
                    $productVariant = ProductVariant::where('id', $data['product_variant_id'])
                        ->where('product_id', $product->id)
                        ->where('active', 1)
                        ->first();

                    if (!$productVariant) {
                        Log::error("Lỗi: Biến thể không hợp lệ hoặc đã bị vô hiệu hóa.");
                        throw new \Exception("Biến thể không hợp lệ hoặc đã bị vô hiệu hóa.");
                    }

                    // Kiểm tra nếu biến thể đã tồn tại trong chương trình sale
                    $existingVariant = $sale->productVariants()->where('product_variant_id', $data['product_variant_id'])->exists();
                    if ($existingVariant) {
                        Log::error("Lỗi: Biến thể sản phẩm đã có trong chương trình sale.");
                        throw new \Exception("Biến thể sản phẩm đã có trong chương trình sale.");
                    }

                    // Thêm biến thể vào chương trình sale với discount_type và discount_value
                    $sale->productVariants()->attach($data['product_variant_id'], [
                        'discount_type' => $data['discount_type'],
                        'discount_value' => $data['discount_value'],
                        'product_id' => $data['product_id']
                    ]);
                }

                if ($sale->status_action == 1) {
                    if (empty($data['product_variant_id'])) {
                        // ➕ Áp dụng giảm giá cho sản phẩm chính nếu là sản phẩm đơn giản
                        if ($product->type === 'simple') {
                            // Chỉ lưu rollback nếu chưa có rollback
                            $rollback_sale_value = !empty($product->sale_price) ? $product->sale_price : (!empty($product->sale_percent) ? $product->sale_percent : null);
                            $rollback_sale_type = !empty($product->sale_price) ? 'sale_price' : (!empty($product->sale_percent) ? 'sale_percent' : null);

                            if ($rollback_sale_type && $rollback_sale_value && $product->rollback_sale_value === null) {
                                $product->rollback_sale_value = $rollback_sale_value;
                                $product->rollback_sale_type = $rollback_sale_type;
                            }

                            // Áp dụng giảm giá theo discount_type (enum: fixed / percent)
                            if ($data['discount_type'] === 'percent') {
                                $product->sale_percent = $data['discount_value'];
                                $product->sale_price = null;
                            } else {
                                $product->sale_price = $data['discount_value'];
                                $product->sale_percent = null;
                            }

                            $product->save();
                            Log::info("✅ Đã áp dụng giảm giá cho sản phẩm đơn giản.");
                        } else {
                            // ➕ Áp dụng cho tất cả biến thể nếu là sản phẩm có biến thể
                            $productVariants = ProductVariant::where('product_id', $product->id)->get();

                            foreach ($productVariants as $variant) {
                                $rollback_sale_value = !empty($variant->sale_price) ? $variant->sale_price : (!empty($variant->sale_percent) ? $variant->sale_percent : null);
                                $rollback_sale_type = !empty($variant->sale_price) ? 'sale_price' : (!empty($variant->sale_percent) ? 'sale_percent' : null);

                                if ($rollback_sale_type && $rollback_sale_value && $variant->rollback_sale_value === null) {
                                    $variant->rollback_sale_value = $rollback_sale_value;
                                    $variant->rollback_sale_type = $rollback_sale_type;
                                }

                                if ($data['discount_type'] === 'percent') {
                                    $variant->sale_percent = $data['discount_value'];
                                    $variant->sale_price = null;
                                } else {
                                    $variant->sale_price = $data['discount_value'];
                                    $variant->sale_percent = null;
                                }

                                $variant->save();
                            }
                            Log::info("✅ Đã áp dụng giảm giá cho tất cả biến thể.");
                        }
                    } else {
                        // ➕ Áp dụng giảm giá cho biến thể cụ thể
                        $productVariant = ProductVariant::find($data['product_variant_id']);
                        if ($productVariant) {
                            $rollback_sale_value = !empty($productVariant->sale_price) ? $productVariant->sale_price : (!empty($productVariant->sale_percent) ? $productVariant->sale_percent : null);
                            $rollback_sale_type = !empty($productVariant->sale_price) ? 'sale_price' : (!empty($productVariant->sale_percent) ? 'sale_percent' : null);

                            if ($rollback_sale_type && $rollback_sale_value && $productVariant->rollback_sale_value === null) {
                                $productVariant->rollback_sale_value = $rollback_sale_value;
                                $productVariant->rollback_sale_type = $rollback_sale_type;
                            }

                            if ($data['discount_type'] === 'percent') {
                                $productVariant->sale_percent = $data['discount_value'];
                                $productVariant->sale_price = null;
                            } else {
                                $productVariant->sale_price = $data['discount_value'];
                                $productVariant->sale_percent = null;
                            }

                            $productVariant->save();
                            Log::info("✅ Đã áp dụng giảm giá cho biến thể cụ thể.");
                        }
                    }
                }

                Log::info("Thêm sản phẩm vào chương trình sale thành công.");
                return $sale;
            });
        } catch (ModelNotFoundException $e) {
            Log::error("Lỗi: Không tìm thấy sản phẩm hoặc biến thể. " . $e->getMessage());
            throw new \Exception("Sản phẩm hoặc biến thể không tồn tại.");
        } catch (\Exception $e) {
            Log::error("Lỗi khi thêm sản phẩm vào chương trình sale: " . $e->getMessage());
            throw new \Exception($e->getMessage());
        }
    }



    public function updateProductInSale($saleId, $productId, $productVariantId, $data)
    {
        $sale = Sale::find($saleId);
        if (!$sale) {
            return [
                'success' => false,
                'message' => 'Chương trình sale không tồn tại!',
                'status' => 404
            ];
        }

        // 🔹 Tìm sản phẩm trong chương trình sale
        $query = SaleProductVariant::where('sale_id', $saleId)->where('product_id', $productId);
        if ($productVariantId) {
            $query->where('product_variant_id', $productVariantId);
        }

        $existingSaleProduct = $query->first();
        if (!$existingSaleProduct) {
            return [
                'success' => false,
                'message' => 'Sản phẩm này không có trong chương trình giảm giá!',
                'status' => 404
            ];
        }

        // 🔹 Kiểm tra sản phẩm hợp lệ
        if (isset($data['product_id'])) {
            $product = Product::where('id', $data['product_id'])->where('active', 1)->first();
            if (!$product) {
                return [
                    'success' => false,
                    'message' => 'Sản phẩm không hợp lệ hoặc đã bị vô hiệu hóa!',
                    'status' => 400
                ];
            }
        }

        // 🔹 Kiểm tra giá bán hợp lệ
        if (isset($data['sale_price']) && !is_numeric($data['sale_price']) || $data['sale_price'] <= 0) {
            return [
                'success' => false,
                'message' => 'Giá bán không hợp lệ!',
                'status' => 400
            ];
        }

        // 🔹 Xác định giá trị mới của `product_variant_id`
        $newProductVariantId = null;
        if (isset($data['product_variant_id'])) {
            // Nếu có `product_variant_id`, kiểm tra tính hợp lệ
            $productVariant = ProductVariant::where('id', $data['product_variant_id'])
                ->where('product_id', $data['product_id'] ?? $existingSaleProduct->product_id)
                ->where('active', 1)
                ->first();

            if (!$productVariant) {
                return [
                    'success' => false,
                    'message' => 'Biến thể sản phẩm không hợp lệ hoặc đã bị vô hiệu hóa!',
                    'status' => 400
                ];
            }

            $newProductVariantId = $productVariant->id;
        }

        // 🔹 Cập nhật sản phẩm trong chương trình sale
        $existingSaleProduct->update([
            'product_id' => $data['product_id'] ?? $existingSaleProduct->product_id,
            'product_variant_id' => $newProductVariantId, // Đặt thành NULL nếu không có biến thể mới
            'sale_price' => $data['sale_price'] ?? $existingSaleProduct->sale_price
        ]);

        return [
            'success' => true,
            'message' => 'Cập nhật sản phẩm trong chương trình giảm giá thành công!',
            'updated_product' => $existingSaleProduct,
            'status' => 200
        ];
    }



    public function getSaleWithProducts($id)
    {
        // Lấy thông tin sale cùng với:
        // - Các sản phẩm active
        // - Các biến thể sản phẩm active và giá trị thuộc tính của chúng
        $sale = Sale::with([
            'products' => function ($query) {
                $query->where('active', 1); // Chỉ lấy sản phẩm active
            },
            'productVariants' => function ($query) {
                $query->where('active', 1) // Chỉ lấy biến thể active
                    ->with([
                        'attributeValues' => function ($query) {
                            // Chỉ lấy id và name của giá trị thuộc tính
                            $query->select('attribute_values.id', 'attribute_values.name');
                        }
                    ]);
            },
            'productVariants.attributeValues' // Eager load giá trị thuộc tính
        ])->find($id);

        // Nếu không tìm thấy sale, trả về null
        if (!$sale) {
            return null;
        }

        $productsData = []; // Mảng chứa dữ liệu sản phẩm sẽ trả về

        // Lấy tất cả bản ghi từ bảng trung gian sale_product_variant
        $saleProductVariants = DB::table('sale_product_variant')
            ->where('sale_id', $sale->id)
            ->get();

        // Duyệt qua từng bản ghi trong bảng trung gian
        foreach ($saleProductVariants as $spv) {
            // Tìm sản phẩm tương ứng với product_id
            $product = $sale->products->firstWhere('id', $spv->product_id);

            // Nếu không tìm thấy sản phẩm, bỏ qua
            if (!$product) {
                continue;
            }

            $variantData = []; // Mảng chứa dữ liệu biến thể

            // Nếu có product_variant_id (tức là sale áp dụng cho biến thể cụ thể)
            if ($spv->product_variant_id) {
                // Tìm biến thể tương ứng
                $variant = $sale->productVariants->firstWhere('id', $spv->product_variant_id);

                if ($variant) {
                    // Lấy dữ liệu thô của biến thể mà không tính toán
                    $variantData = [
                        [
                            'id' => $variant->id,
                            'product_id' => $variant->product_id,
                            'sku' => $variant->sku,
                            'price' => $variant->price, // Giá gốc của biến thể
                            'sale_price' => $variant->sale_price, // Giá sale từ DB (nếu có)
                            'stock' => $variant->stock, // Số lượng tồn kho
                            'discount_value' => $spv->discount_value, // Giá trị giảm giá
                            'discount_type' => $spv->discount_type, // Loại giảm giá
                            'attributes' => $variant->attributeValues->map(function ($attribute) {
                                // Map giá trị thuộc tính
                                return [
                                    'id' => $attribute->id,
                                    'name' => $attribute->name
                                ];
                            })->toArray() // Chuyển sang mảng
                        ]
                    ];
                }
            }

            // Thêm sản phẩm vào mảng kết quả
            $productsData[] = [
                'id' => $product->id,
                'sku' => $product->sku,
                'name' => $product->name,
                'slug' => $product->slug,
                'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null, // Đường dẫn ảnh đầy đủ
                'price' => $product->price, // Giá sản phẩm gốc
                'sale_price' => $product->sale_price, // Giá sale từ DB (nếu có)
                'type' => $product->type, // Loại sản phẩm (simple, variable...)
                'stock' => $product->stock, // Tồn kho
                'short_description' => $product->short_description, // Mô tả ngắn
                'active' => $product->active, // Trạng thái active
                'discount_value' => $spv->discount_value, // Giá trị giảm giá
                'discount_type' => $spv->discount_type, // Loại giảm giá
                'product_variants' => $variantData // Danh sách biến thể
            ];
        }

        // Trả về dữ liệu sale
        return [
            'id' => $sale->id,
            'name' => $sale->name,
            'description' => $sale->description,
            'start_time' => $sale->start_time, // Thời gian bắt đầu sale
            'end_time' => $sale->end_time, // Thời gian kết thúc sale
            'active' => $sale->active, // Trạng thái sale
            'products' => $productsData // Danh sách sản phẩm
        ];
    }


    // public function getActiveSalesWithDetails()
    // {
    //     $now = Carbon::now();

    //     $sales = Sale::with([
    //         'products' => function ($query) {
    //             $query->where('active', 1)->with('productVariants.attributeValues');
    //         },
    //         'productVariants.attributeValues'
    //     ])
    //         ->where('active', 1)
    //         ->where('start_time', '<=', $now)
    //         ->where('end_time', '>=', $now)
    //         ->get();

    //     $result = [];

    //     foreach ($sales as $sale) {
    //         $productsData = [];

    //         $saleProductVariants = DB::table('sale_product_variant')
    //             ->where('sale_id', $sale->id)
    //             ->get();

    //         foreach ($saleProductVariants as $spv) {
    //             $product = $sale->products->firstWhere('id', $spv->product_id);
    //             if (!$product) continue;

    //             $variants = $product->productVariants;
    //             $variantData = [];

    //             // Tính final_price cho sản phẩm cha
    //             $finalPrice = null;

    //             // Trường hợp 1: SALE áp dụng cho cả PRODUCT (không có product_variant_id cụ thể)
    //             if (is_null($spv->product_variant_id)) {
    //                 if ($variants->isEmpty()) {
    //                     // Nếu không có biến thể, tính final_price dựa trên giá sản phẩm chính
    //                     $originalPrice = $product->price;
    //                     $finalPrice = $this->calculateSalePrice($originalPrice, $spv->discount_type, $spv->discount_value);
    //                 } else {
    //                     // Nếu có biến thể, tính final_price cho từng biến thể
    //                     foreach ($variants as $variant) {
    //                         $originalPrice = $variant->price;
    //                         $finalPriceVariant = $this->calculateSalePrice($originalPrice, $spv->discount_type, $spv->discount_value);

    //                         $salePercent = $spv->discount_type == 'percent' ? $spv->discount_value : null;

    //                         $variantData[] = [
    //                             'id' => $variant->id,
    //                             'product_id' => $variant->product_id,
    //                             'sku' => $variant->sku,
    //                             'price' => $variant->price,
    //                             'sale_price' => $variant->sale_price,
    //                             'final_price' => $finalPriceVariant,
    //                             'sale_percent' => $salePercent,
    //                             'sale_fixed' => $salePercent === null ? $spv->discount_value : null,
    //                             'stock' => $variant->stock,
    //                             'attributes' => $variant->attributeValues->map(fn($attr) => [
    //                                 'id' => $attr->id,
    //                                 'name' => $attr->name
    //                             ])->toArray()
    //                         ];
    //                     }
    //                     // Sản phẩm cha không có final_price nếu có biến thể
    //                     $finalPrice = null;
    //                 }
    //             }
    //             // Trường hợp 2: SALE chỉ áp dụng cho một biến thể cụ thể
    //             else {
    //                 $variant = $variants->firstWhere('id', $spv->product_variant_id);
    //                 if ($variant) {
    //                     $originalPrice = $variant->price;
    //                     $finalPriceVariant = $this->calculateSalePrice($originalPrice, $spv->discount_type, $spv->discount_value);

    //                     $salePercent = $spv->discount_type == 'percent' ? $spv->discount_value : null;

    //                     $variantData[] = [
    //                         'id' => $variant->id,
    //                         'product_id' => $variant->product_id,
    //                         'sku' => $variant->sku,
    //                         'price' => $variant->price,
    //                         'sale_price' => $variant->sale_price,
    //                         'final_price' => $finalPriceVariant,
    //                         'sale_percent' => $salePercent,
    //                         'sale_fixed' => $salePercent === null ? $spv->discount_value : null,
    //                         'stock' => $variant->stock,
    //                         'attributes' => $variant->attributeValues->map(fn($attr) => [
    //                             'id' => $attr->id,
    //                             'name' => $attr->name
    //                         ])->toArray()
    //                     ];
    //                 }
    //                 // Sản phẩm cha không có final_price nếu sale áp dụng cho biến thể
    //                 $finalPrice = null;
    //             }

    //             $productsData[] = [
    //                 'id' => $product->id,
    //                 'sku' => $product->sku,
    //                 'name' => $product->name,
    //                 'slug' => $product->slug,
    //                 'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null,
    //                 'price' => $product->price,
    //                 'sale_price' => $product->sale_price,
    //                 'final_prices' => $finalPrice, // Chỉ có giá trị nếu không có biến thể
    //                 'type' => $product->type,
    //                 'stock' => $product->stock,
    //                 'short_description' => $product->short_description,
    //                 'active' => $product->active,
    //                 'discount_value' => $spv->discount_value,
    //                 'discount_type' => $spv->discount_type,
    //                 'product_variants' => $variantData
    //             ];
    //         }

    //         $result[] = [
    //             'id' => $sale->id,
    //             'name' => $sale->name,
    //             'description' => $sale->description,
    //             'start_time' => $sale->start_time,
    //             'end_time' => $sale->end_time,
    //             'active' => $sale->active,
    //             'products' => $productsData
    //         ];
    //     }

    //     return $result;
    // }

    // private function calculateSalePrice($originalPrice, $discountType, $discountValue)
    // {
    //     if ($discountType === 'percent') {
    //         return $originalPrice - ($originalPrice * ($discountValue / 100));
    //     }

    //     if ($discountType === 'fixed') {
    //         return max(0, $originalPrice - $discountValue); // Bỏ max(0, ...) để giữ giá trị thực tế
    //     }

    //     return $originalPrice;
    // }


    public function rollbackInvalidSales()
    {
        $now = Carbon::now();

        // Lấy các sale cần rollback: bị tắt hoặc hết hạn nhưng đã áp dụng
        $salesToRollback = Sale::where('status_action', 1)
            ->where(function ($query) use ($now) {
                $query->where('active', 0)
                    ->orWhere('end_time', '<', $now);
            })
            ->get();

        foreach ($salesToRollback as $sale) {
            $saleProductVariants = DB::table('sale_product_variant')
                ->where('sale_id', $sale->id)
                ->get();

            foreach ($saleProductVariants as $spv) {
                $product = Product::find($spv->product_id);
                if (!$product)
                    continue;

                if ($product->type === 'simple') {
                    // Sản phẩm đơn giản
                    if ($product->rollback_sale_type && $product->rollback_sale_value !== null) {
                        if ($product->rollback_sale_type === 'sale_price') {
                            $product->sale_price = $product->rollback_sale_value;
                            $product->sale_percent = null;
                        } elseif ($product->rollback_sale_type === 'sale_percent') {
                            $product->sale_percent = $product->rollback_sale_value;
                            $product->sale_price = null;
                        }
                    } else {
                        // fallback nếu không có thông tin rollback
                        $product->sale_price = null;
                        $product->sale_percent = null;
                    }

                    $product->rollback_sale_type = null;
                    $product->rollback_sale_value = null;
                    $product->save();
                } else {
                    // Sản phẩm có biến thể
                    if ($spv->product_variant_id) {
                        // Chỉ rollback biến thể cụ thể
                        $variant = ProductVariant::find($spv->product_variant_id);

                        if ($variant->rollback_sale_type && $variant->rollback_sale_value !== null) {
                            if ($variant->rollback_sale_type === 'sale_price') {
                                $variant->sale_price = $variant->rollback_sale_value;
                                $variant->sale_percent = null;
                            } elseif ($variant->rollback_sale_type === 'sale_percent') {
                                $variant->sale_percent = $variant->rollback_sale_value;
                                $variant->sale_price = null;
                            }
                        } else {
                            $variant->sale_price = null;
                            $variant->sale_percent = null;
                        }

                        $variant->rollback_sale_type = null;
                        $variant->rollback_sale_value = null;
                        $variant->save();
                    } else {
                        // Rollback tất cả biến thể của sản phẩm
                        $variants = ProductVariant::where('product_id', $product->id)->get();

                        foreach ($variants as $variant) {
                            if ($variant->rollback_sale_type && $variant->rollback_sale_value !== null) {
                                if ($variant->rollback_sale_type === 'sale_price') {
                                    $variant->sale_price = $variant->rollback_sale_value;
                                    $variant->sale_percent = null;
                                } elseif ($variant->rollback_sale_type === 'sale_percent') {
                                    $variant->sale_percent = $variant->rollback_sale_value;
                                    $variant->sale_price = null;
                                }
                            } else {
                                $variant->sale_price = null;
                                $variant->sale_percent = null;
                            }

                            $variant->rollback_sale_type = null;
                            $variant->rollback_sale_value = null;
                            $variant->save();
                        }
                    }
                }
            }

            // Đánh dấu đã rollback
            $sale->status_action = 2;
            $sale->save();
        }

        // Trường hợp: Sale đã rollback nhưng vẫn active → tắt
        Sale::where('status_action', 2)
            ->where('active', 1)
            ->update(['active' => 0]);

        // Trường hợp: Sale hết hạn, chưa rollback (status_action = 0) → cập nhật thành 2
        Sale::where('end_time', '<', $now)
            ->where('status_action', 0)
            ->update(['status_action' => 2]);
    }

    public function getActiveSalesWithDetails()
    {

        $this->rollbackInvalidSales();

        $now = Carbon::now();

        $sales = Sale::with([
            'products' => function ($query) {
                $query->where('active', 1)->with('productVariants.attributeValues');
            },
            'productVariants.attributeValues'
        ])
            ->where('active', 1)
            ->where('start_time', '<=', $now)
            ->where('end_time', '>=', $now)
            ->get();

        // return $sales;

        $result = [];

        foreach ($sales as $sale) {
            $productsData = [];

            $saleProductVariants = DB::table('sale_product_variant')
                ->where('sale_id', $sale->id)
                ->get();

            foreach ($saleProductVariants as $spv) {

                $product = $sale->products->firstWhere('id', $spv->product_id);

                if (!$product)
                    continue;

                $variants = $product->productVariants;

                $variantData = [];

                if ($product->type === 'simple') {

                    if ($sale->status_action == 0) {
                        $product = Product::find($spv->product_id);

                        $rollback_sale_value = !empty($product->sale_price) ? $product->sale_price : (!empty($product->sale_percent) ? $product->sale_percent : null);
                        $rollback_sale_type = !empty($product->sale_price) ? 'sale_price' : (!empty($product->sale_percent) ? 'sale_percent' : null);

                        if ($rollback_sale_type && $rollback_sale_value && $product->rollback_sale_value === null) {
                            $product->rollback_sale_value = $rollback_sale_value;
                            $product->rollback_sale_type = $rollback_sale_type;
                        }

                        if ($spv->discount_type == 'percent') {
                            $product->sale_percent = $spv->discount_value;
                            $product->sale_price = null;
                        } else {
                            $product->sale_price = $spv->discount_value;
                            $product->sale_percent = null;
                        }

                        $product->save();
                    }
                } else {
                    // Lấy danh sách biến thể (nếu có)
                    if (!is_null($spv->product_variant_id)) {
                        // Trường hợp sale áp dụng cho một biến thể cụ thể
                        $variant = $variants->firstWhere('id', $spv->product_variant_id);

                        if ($sale->status_action == 0) {

                            $rollback_sale_value_variant = !empty($variant->sale_price) ? $variant->sale_price : (!empty($variant->sale_percent) ? $variant->sale_percent : null);
                            $rollback_sale_type_variant = !empty($variant->sale_price) ? 'sale_price' : (!empty($variant->sale_percent) ? 'sale_percent' : null);

                            if ($rollback_sale_type_variant && $rollback_sale_value_variant && $variant->rollback_sale_value === null) {
                                $variant->rollback_sale_value = $rollback_sale_value_variant;
                                $variant->rollback_sale_type = $rollback_sale_type_variant;
                            }

                            if ($spv->discount_type == 'percent') {
                                $variant->sale_percent = $spv->discount_value;
                                $variant->sale_price = null;
                            } else {
                                $variant->sale_price = $spv->discount_value;
                                $variant->sale_percent = null;
                            }

                            $variant->save();
                        }


                        if ($variant) {
                            $variantData[] = [
                                'id' => $variant->id,
                                'product_id' => $variant->product_id,
                                'sku' => $variant->sku,
                                'price' => $variant->price,
                                'sale_price' => $variant->sale_price,
                                'stock' => $variant->stock,
                                'attributes' => $variant->attributeValues->map(fn($attr) => [
                                    'id' => $attr->id,
                                    'name' => $attr->name
                                ])->toArray()
                            ];
                        }
                    } else {
                        // Trường hợp sale áp dụng cho sản phẩm, lấy tất cả biến thể (nếu có)
                        foreach ($variants as $variant) {

                            if ($sale->status_action == 0) {

                                $rollback_sale_value_variant = !empty($variant->sale_price) ? $variant->sale_price : (!empty($variant->sale_percent) ? $variant->sale_percent : null);
                                $rollback_sale_type_variant = !empty($variant->sale_price) ? 'sale_price' : (!empty($variant->sale_percent) ? 'sale_percent' : null);

                                if ($rollback_sale_type_variant && $rollback_sale_value_variant && $variant->rollback_sale_value === null) {
                                    $variant->rollback_sale_value = $rollback_sale_value_variant;
                                    $variant->rollback_sale_type = $rollback_sale_type_variant;
                                }

                                if ($spv->discount_type == 'percent') {
                                    $variant->sale_percent = $spv->discount_value;
                                    $variant->sale_price = null;
                                } else {
                                    $variant->sale_price = $spv->discount_value;
                                    $variant->sale_percent = null;
                                }

                                $variant->save();
                            }

                            $variantData[] = [
                                'id' => $variant->id,
                                'product_id' => $variant->product_id,
                                'sku' => $variant->sku,
                                'price' => $variant->price,
                                'sale_price' => $variant->sale_price,
                                'stock' => $variant->stock,
                                'attributes' => $variant->attributeValues->map(fn($attr) => [
                                    'id' => $attr->id,
                                    'name' => $attr->name
                                ])->toArray()
                            ];
                        }
                    }
                }

                $productsData[] = [
                    'id' => $product->id,
                    'sku' => $product->sku,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null,
                    'price' => $product->price,
                    'sale_price' => $product->sale_price,
                    'type' => $product->type,
                    'stock' => $product->stock,
                    'short_description' => $product->short_description,
                    'active' => $product->active,
                    'discount_value' => $spv->discount_value,
                    'discount_type' => $spv->discount_type,
                    'product_variants' => $variantData
                ];
            }

            $sale['status_action'] = 1; // Đánh dấu đã xử lý
            $sale->save();

            $result[] = [
                'id' => $sale->id,
                'name' => $sale->name,
                'description' => $sale->description,
                'start_time' => Carbon::parse($sale->start_time)->format('Y-m-d H:i:s'),
                'end_time' => Carbon::parse($sale->end_time)->format('Y-m-d H:i:s'),
                'active' => $sale->active,
                'products' => $productsData
            ];
        }

        return $result;
    }

    public function removeProductFromSale($saleId, $productId, $variantId = null): array
    {
        Log::info("📌 Xóa sản phẩm sale: sale_id={$saleId}, product_id={$productId}, variant_id={$variantId}");

        $query = SaleProductVariant::where('sale_id', $saleId)
            ->where('product_id', $productId);

        $product = Product::find($productId);

        if ($variantId) {
            $query->where('product_variant_id', $variantId);
        }

        $saleProduct = $query->first();

        if (!$saleProduct) {
            Log::error("❌ Không tìm thấy sản phẩm sale!");
            return [
                'success' => false,
                'message' => 'Không tìm thấy sản phẩm trong chương trình giảm giá!',
                'status' => 404
            ];
        }

        try {
            $sale = Sale::find($saleId);

            if ($sale->status_action == 1) {
                if ($product->type === 'simple') {
                    // Rollback nếu có
                    if ($product->rollback_sale_type && $product->rollback_sale_value !== null) {
                        if ($product->rollback_sale_type === 'sale_price') {
                            $product->sale_price = $product->rollback_sale_value;
                            $product->sale_percent = null;
                        } elseif ($product->rollback_sale_type === 'sale_percent') {
                            $product->sale_percent = $product->rollback_sale_value;
                            $product->sale_price = null;
                        }
                    } else {
                        // fallback nếu không có thông tin rollback
                        $product->sale_price = null;
                        $product->sale_percent = null;
                    }

                    $product->rollback_sale_type = null;
                    $product->rollback_sale_value = null;
                    $product->save();
                } else {
                    if ($variantId) {
                        $variant = ProductVariant::find($variantId);
                        if ($variant->rollback_sale_type && $variant->rollback_sale_value !== null) {
                            if ($variant->rollback_sale_type === 'sale_price') {
                                $variant->sale_price = $variant->rollback_sale_value;
                                $variant->sale_percent = null;
                            } elseif ($variant->rollback_sale_type === 'sale_percent') {
                                $variant->sale_percent = $variant->rollback_sale_value;
                                $variant->sale_price = null;
                            }
                        } else {
                            $variant->sale_price = null;
                            $variant->sale_percent = null;
                        }

                        $variant->rollback_sale_type = null;
                        $variant->rollback_sale_value = null;
                        $variant->save();
                    } else {
                        // Xóa toàn bộ sale của product_id nên rollback tất cả biến thể
                        $variants = ProductVariant::where('product_id', $product->id)->get();
                        foreach ($variants as $variant) {
                            if ($variant->rollback_sale_type && $variant->rollback_sale_value !== null) {
                                if ($variant->rollback_sale_type === 'sale_price') {
                                    $variant->sale_price = $variant->rollback_sale_value;
                                    $variant->sale_percent = null;
                                } elseif ($variant->rollback_sale_type === 'sale_percent') {
                                    $variant->sale_percent = $variant->rollback_sale_value;
                                    $variant->sale_price = null;
                                }
                            } else {
                                $variant->sale_price = null;
                                $variant->sale_percent = null;
                            }

                            $variant->rollback_sale_type = null;
                            $variant->rollback_sale_value = null;
                            $variant->save();
                        }
                        Log::info("🔄 Đã rollback toàn bộ biến thể của sản phẩm.");
                    }
                }
            }

            $saleProduct->delete();
            Log::info("✅ Đã xóa sản phẩm khỏi sale!");

            return [
                'success' => true,
                'message' => 'Sản phẩm đã được xóa khỏi chương trình giảm giá và rollback giá gốc (nếu có)!',
                'status' => 200
            ];
        } catch (\Exception $e) {
            Log::error("❌ Lỗi khi xóa: " . $e->getMessage());

            return [
                'success' => false,
                'message' => 'Lỗi hệ thống, không thể xóa!',
                'error' => $e->getMessage(),
                'status' => 500
            ];
        }
    }

    // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteSale($id)
    {
        $sale = Sale::find($id);
        if (!$sale) {
            return false; // Không tìm thấy
        }
        $sale->delete(); // Xóa mềm
        return true;
    }
    // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteSale($id)
    {
        $sale = Sale::withTrashed()->find($id);
        if (!$sale) {
            return false;
        }
        // Xóa ảnh nếu có
        if ($sale->image) {
            Storage::disk('public')->delete($sale->image);
        }
        $sale->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }
    public function forceDeleteSaleByIds(array $ids)
    {
        // Lấy các sale có id trong mảng $ids và đã bị xóa mềm
        $sales = Sale::withTrashed()->whereIn('id', $ids)->get();

        // Nếu không tìm thấy sale nào trong mảng $ids
        if ($sales->isEmpty()) {
            return false;
        }

        // Xóa ảnh của các sale
        foreach ($sales as $sale) {
            if ($sale->image) {
                Storage::disk('public')->delete($sale->image);
            }
        }

        // Xóa vĩnh viễn các sale khỏi database
        return Sale::withTrashed()->whereIn('id', $ids)->forceDelete();
    }
    // Khôi phục
    public function restore($id)
    {
        $sale = Sale::withTrashed()->find($id);
        if (!$sale) {
            return false;
        }
        return $sale->restore(); // Khôi phục dữ liệu
    }
    public function restoreSaleByIds(array $ids)
    {
        return Sale::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }
    public function deleteSaleByIds(array $ids)
    {
        return Sale::whereIn('id', $ids)->delete(); // Xóa mềm
    }
    public function getAllTrash($filters, $perPage)
    {
        $sales = Sale::onlyTrashed();

        if (!empty($filters['name'])) {
            $sales->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['description'])) {
            $sales->where('description', 'like', '%' . $filters['description'] . '%');
        }

        if (!empty($filters['active'])) {
            $sales->where('active', $filters['active']);
        }

        return $sales->paginate($perPage);
    }
}

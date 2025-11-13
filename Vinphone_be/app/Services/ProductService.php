<?php

namespace App\Services;

use App\Models\Album;
use App\Models\Category;
use App\Models\Favorite;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

use function PHPUnit\Framework\isEmpty;

class ProductService
{
    public function getProducts($filters, $sortBy, $perPage)
    {
        // $products = Product::with(['categories', 'brand', 'tags']);

        $products = Product::with([
            'brand:id,name',
            'tags:id,name',
            'categories:id,name,slug', // Chỉ lấy ID và name của categories
            'productVariants' => function ($q) {
                $q->select('id', 'product_id', 'price', 'sale_price', 'stock', 'sale_percent', 'active') // Chỉ lấy các cột cần thiết
                    ->where('active', 1)
                    ->with('attributeValues:id,name'); // Chỉ lấy ID và name của attributeValues
            }
        ])->withAvg('reviews', 'rating');

        if (!empty($filters['name'])) {
            $products->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['sku'])) {
            $products->where('sku', 'like', '%' . $filters['sku'] . '%');
        }

        if (!empty($filters['short_description'])) {
            $products->where('short_description', 'like', '%' . $filters['short_description'] . '%');
        }

        if (isset($filters['active'])) {
            $products->where('active', $filters['active']);
        }

        if (isset($filters['views'])) {
            $products->where('views', $filters['views']);
        }

        if (isset($filters['stock'])) {
            $products->where('stock', $filters['stock']);
        }

        // Lọc theo thương hiệu (brand) - quan hệ 1-n
        if (!empty($filters['brand'])) {
            $products->whereHas('brand', function ($query) use ($filters) {
                $query->where('name', 'like', '%' . $filters['brand'] . '%');
            });
        }

        // Lọc theo danh mục (category) - quan hệ n-n
        if (!empty($filters['categories'])) {
            $products->whereHas('categories', function ($query) use ($filters) {
                $query->where('name', 'like', '%' . $filters['categories'] . '%');
            });
        }

        // Lọc theo thẻ (tag) - quan hệ n-n
        if (!empty($filters['tags'])) {
            $products->whereHas('tags', function ($query) use ($filters) {
                $query->where('name', 'like', '%' . $filters['tags'] . '%');
            });
        }

        // Sắp xếp dữ liệu
        if ($sortBy === 'price_asc') {
            $products->orderByRaw("
        CASE
            WHEN EXISTS (
                SELECT 1 FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            THEN (
                SELECT MIN(
                    CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END
                )
                FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            ELSE
                CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE price
                END
        END ASC
    ");
        } elseif ($sortBy === 'price_desc') {
            $products->orderByRaw("
        CASE
            WHEN EXISTS (
                SELECT 1 FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            THEN (
                SELECT MAX(
                    CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END
                )
                FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            ELSE
                CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE price
                END
        END DESC
    ");
        } elseif ($sortBy === 'views_asc') {
            $products->orderBy('views', 'asc');
        } elseif ($sortBy === 'views_desc') {
            $products->orderBy('views', 'desc');
        }elseif($sortBy === 'created_at_asc') {
            $products->orderBy('created_at', 'asc');
        } elseif ($sortBy === 'created_at_desc') {
            $products->orderBy('created_at', 'desc');
        } 

        $data = $products->paginate($perPage);


        $data->getCollection()->transform(function ($product) {
            $activeVariants = $product->productVariants->where('active', 1);

            if ($activeVariants->isNotEmpty()) {
                $minPrice = $activeVariants->min(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
                $maxPrice = $activeVariants->max(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
            } else {
                $minPrice = getDiscountedPrice($product->price, $product->sale_percent, $product->sale_price);
                $maxPrice = $minPrice;
            }

            $product->min_price = $minPrice;
            $product->max_price = $maxPrice;

            if (!empty($product->min_price) && !empty($product->max_price) && $product->min_price !== $product->max_price) {
                $product->price = $product->min_price . ' - ' . $product->max_price;
            } else {
                $product->price = $product->min_price;
            }

            if ($product->type === 'variable') {
                $product->stock = $product->productVariants->sum('stock');
            }

            unset($product->description);
            $product->img_path = $product->img_path ? asset('storage/' . $product->img_path) : null;

            return $product;
        });

        return [
            'current_page' => $data->currentPage(),
            'per_page' => $data->perPage(),
            'total' => $data->total(),
            'products' => $data->items()
        ];
    }

    public function createProduct(array $data)
    {
        // return $data;
        try {
            return DB::transaction(function () use ($data) {
                $imagePath = null;

                // 1️⃣ Lưu ảnh đại diện sản phẩm (nếu có)
                if (isset($data['img_path']) && $data['img_path'] instanceof UploadedFile) {
                    $imagePath = $data['img_path']->store('products', 'public');
                }

                // 2️⃣ Tạo sản phẩm
                $product = Product::create([
                    'name' => $data['name'],
                    'slug' => Str::slug($data['name']),
                    'description' => $data['description'],
                    'short_description' => $data['short_description'],
                    'price' => !empty($data['price']) ? $data['price'] : null,
                    'sale_price' => !empty($data['sale_price']) ? $data['sale_price'] : null,
                    'sale_percent' => !empty($data['sale_percent']) ? $data['sale_percent'] : null,
                    'stock' => !empty($data['stock']) ? $data['stock'] : null,
                    'sku' => strtoupper($data['sku']),
                    'brand_id' => $data['brand_id'],
                    'active' => $data['active'],
                    'img_path' => $imagePath,
                    'type' => $data['type'],
                ]);

                // 3️⃣ Gán danh mục (categories) nếu có
                if (!empty($data['categorie_ids'])) {
                    $product->categories()->attach($data['categorie_ids']);
                }

                // 4️⃣ Lưu ảnh album (nếu có)
                if (!empty($data['albums']) && is_array($data['albums'])) {
                    foreach ($data['albums'] as $album) {
                        if ($album instanceof UploadedFile) {
                            $albumPath = $album->store('albums/products', 'public');
                            Album::create([
                                'product_id' => $product->id,
                                'product_variant_id' => null,
                                'img_path' => $albumPath,
                            ]);
                        }
                    }
                }

                // 5️⃣ Lưu thông số kỹ thuật (specs)
                if (!empty($data['specs'])) {
                    foreach ($data['specs'] as $spec) {
                        if (!empty($spec['specification_id']) && isset($spec['value'])) {
                            $product->specifications()->attach($spec['specification_id'], ['value' => $spec['value']]);
                        }
                    }
                }

                // // 6️⃣ Gán tags (nếu có)
                // if (!empty($data['tags'])) {
                //     $product->tags()->attach($data['tags']);
                // }

                // if (!empty($data['tagsNew'])) {
                //     foreach ($data['tagsNew'] as $tagName) {
                //         // Kiểm tra xem tag đã tồn tại với type = 'product' chưa
                //         $exists = Tag::where('name', $tagName)
                //             ->where('type', 'product')
                //             ->exists();

                //         // Nếu đã tồn tại thì bỏ qua
                //         if ($exists) {
                //             continue;
                //         }

                //         // Nếu chưa có, tạo mới và gán vào sản phẩm
                //         $tag = Tag::create([
                //             'name' => $tagName,
                //             'slug' => Str::slug($tagName),
                //             'type' => 'product'
                //         ]);

                //         // Gán tag vào sản phẩm
                //         $product->tags()->attach($tag->id);
                //     }
                // }

                // 4️⃣ Cập nhật tags (nếu có)
                if (!empty($data['tags']) || !empty($data['tagsNew'])) {
                    $tagIdsToAttach = [];

                    // Lấy danh sách tag_id hiện tại của sản phẩm một lần
                    $existingTagIds = $product->tags()->pluck('tags.id')->toArray();

                    // Xử lý các tag_id đã có (từ $data['tags'])
                    if (!empty($data['tags']) && is_array($data['tags'])) {
                        // Lọc các tag_id hợp lệ và có type = 'product'
                        $validTagIds = Tag::whereIn('id', array_filter($data['tags'], fn($id) => is_numeric($id) && $id > 0))
                            ->where('type', 'product')
                            ->pluck('id')
                            ->toArray();

                        foreach ($data['tags'] as $tagId) {
                            if (in_array($tagId, $validTagIds) && !in_array($tagId, $existingTagIds)) {
                                $tagIdsToAttach[] = $tagId;
                            }
                        }
                    }

                    // Xử lý các tag mới (từ $data['tagsNew'])
                    if (!empty($data['tagsNew']) && is_array($data['tagsNew'])) {
                        // Loại bỏ trùng lặp và giá trị không hợp lệ
                        $newTags = array_unique(array_filter($data['tagsNew'], fn($tag) => is_string($tag) && !empty($tag)));

                        // Tìm các thẻ đã tồn tại trong một truy vấn
                        $existingTags = Tag::whereIn('name', $newTags)
                            ->where('type', 'product')
                            ->pluck('id', 'name')
                            ->toArray();

                        foreach ($newTags as $tagName) {
                            // Tìm hoặc tạo thẻ
                            if (isset($existingTags[$tagName])) {
                                $tagId = $existingTags[$tagName];
                            } else {
                                $tag = Tag::firstOrCreate(
                                    ['name' => $tagName, 'type' => 'product'],
                                    ['slug' => Str::slug($tagName)]
                                );
                                $tagId = $tag->id;
                            }

                            // Chỉ thêm tag_id nếu sản phẩm chưa có
                            if (!in_array($tagId, $existingTagIds)) {
                                $tagIdsToAttach[] = $tagId;
                            }
                        }
                    }

                    // Gán các tag_id vào sản phẩm
                    if (!empty($tagIdsToAttach)) {
                        $product->tags()->syncWithoutDetaching(array_unique($tagIdsToAttach));
                    }
                }

                // 7️⃣ Lưu biến thể sản phẩm (variants)
                if (!empty($data['variants']) && is_array($data['variants'])) {
                    foreach ($data['variants'] as $variant) {
                        $newVariant = ProductVariant::create([
                            'product_id' => $product->id,
                            'sku' => strtoupper($variant['sku']),
                            'price' => $variant['price'],
                            'stock' => $variant['stock'],
                            'sale_price' => !empty($variant['salePrice']) ? $variant['salePrice'] : null,
                            'sale_percent' => !empty($variant['salePercent']) ? $variant['salePercent'] : null,
                            'active' => $variant['active'],
                        ]);

                        foreach ($variant['attributes'] as $attribute) {
                            if (!empty($attribute['id'])) {
                                $newVariant->attributeValues()->attach($attribute['id']);
                            }
                        }

                        // 8️⃣ Lưu ảnh biến thể (nếu có)
                        if (!empty($variant['albums']) && is_array($variant['albums'])) {
                            foreach ($variant['albums'] as $variantImage) {
                                if ($variantImage instanceof UploadedFile) {
                                    $variantImagePath = $variantImage->store('albums/variants', 'public');
                                    Album::create([
                                        'product_id' => $product->id,
                                        'product_variant_id' => $newVariant->id, // Sửa đúng tên cột
                                        'img_path' => $variantImagePath, // Sửa đúng tên cột
                                    ]);
                                }
                            }
                        }
                    }
                }

                // ✅ Thành công, trả về sản phẩm vừa tạo
                return [
                    'success' => true,
                    'message' => 'Tạo sản phẩm thành công',
                ];
            });
        } catch (\Exception $e) {
            // ❌ Nếu có lỗi, rollback transaction và trả về lỗi
            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    public function updateProduct($id, array $data)
    {
        // return $data;
        return DB::transaction(function () use ($id, $data) {

            $product = Product::findOrFail($id);

            $dataUpdate = [
                'name' => $data['name'],
                'slug' => Str::slug($data['name']),
                'description' => $data['description'],
                'short_description' => $data['short_description'],
                'sku' => strtoupper($data['sku']),
                'brand_id' => $data['brand_id'],
                'active' => $data['active'],
                'type' => $data['type'],
            ];

            // 1️⃣ Cập nhật ảnh đại diện sản phẩm (nếu có)
            if (isset($data['img_path']) && $data['img_path'] instanceof UploadedFile) {
                // Xóa ảnh cũ
                if ($product->img_path) {
                    Storage::disk('public')->delete($product->img_path);
                }

                $dataUpdate['img_path'] = $data['img_path']->store('products', 'public');
            }

            if (!empty($data['delete_albums']) && is_array($data['delete_albums'])) {

                $albums = Album::whereIn('id', $data['delete_albums'])->get();

                foreach ($albums as $album) {
                    if (Storage::disk('public')->exists($album->img_path)) {
                        Storage::disk('public')->delete($album->img_path);
                    }
                }

                Album::whereIn('id', $data['delete_albums'])->delete(); // Xóa nhiều bản ghi cùng lúc
            }

            // 2️⃣ Cập nhật thông số kỹ thuật (specs)
            if (!empty($data['specs'])) {
                $specsToSync = [];

                foreach ($data['specs'] as $spec) {
                    if (!empty($spec['specification_id']) && isset($spec['value'])) {
                        $specsToSync[$spec['specification_id']] = ['value' => $spec['value']];
                    }
                }

                if (!empty($specsToSync)) {
                    $product->specifications()->sync($specsToSync); // ✅ Chỉ gọi sync() một lần
                }
            }

            // 3️⃣ Cập nhật danh mục (categories) nếu có
            if (!empty($data['categorie_ids'])) {
                $product->categories()->sync($data['categorie_ids']);
            }

            // // 4️⃣ Cập nhật tags (nếu có)
            if (!empty($data['tags'])) {
                $product->tags()->sync($data['tags']);
            }

            // if (!empty($data['tagsNew'])) {
            //     foreach ($data['tagsNew'] as $tagName) {
            //         // Kiểm tra xem tag đã tồn tại với type = 'product' chưa
            //         $exists = Tag::where('name', $tagName)
            //             ->where('type', 'product')
            //             ->exists();

            //         // Nếu đã tồn tại thì bỏ qua
            //         if ($exists) {
            //             continue;
            //         }

            //         // Nếu chưa có, tạo mới và gán vào sản phẩm
            //         $tag = Tag::create([
            //             'name' => $tagName,
            //             'slug' => Str::slug($tagName),
            //             'type' => 'product'
            //         ]);

            //         // Gán tag vào sản phẩm
            //         $product->tags()->attach($tag->id);
            //     }
            // }

            // 4️⃣ Cập nhật tags (nếu có)
            if (!empty($data['tags']) || !empty($data['tagsNew'])) {
                $tagIdsToAttach = [];

                // Lấy danh sách tag_id hiện tại của sản phẩm một lần
                $existingTagIds = $product->tags()->pluck('tags.id')->toArray();

                // Xử lý các tag_id đã có (từ $data['tags'])
                if (!empty($data['tags']) && is_array($data['tags'])) {
                    // Lọc các tag_id hợp lệ và có type = 'product'
                    $validTagIds = Tag::whereIn('id', array_filter($data['tags'], fn($id) => is_numeric($id) && $id > 0))
                        ->where('type', 'product')
                        ->pluck('id')
                        ->toArray();

                    foreach ($data['tags'] as $tagId) {
                        if (in_array($tagId, $validTagIds) && !in_array($tagId, $existingTagIds)) {
                            $tagIdsToAttach[] = $tagId;
                        }
                    }
                }

                // Xử lý các tag mới (từ $data['tagsNew'])
                if (!empty($data['tagsNew']) && is_array($data['tagsNew'])) {
                    // Loại bỏ trùng lặp và giá trị không hợp lệ
                    $newTags = array_unique(array_filter($data['tagsNew'], fn($tag) => is_string($tag) && !empty($tag)));

                    // Tìm các thẻ đã tồn tại trong một truy vấn
                    $existingTags = Tag::whereIn('name', $newTags)
                        ->where('type', 'product')
                        ->pluck('id', 'name')
                        ->toArray();

                    foreach ($newTags as $tagName) {
                        // Tìm hoặc tạo thẻ
                        if (isset($existingTags[$tagName])) {
                            $tagId = $existingTags[$tagName];
                        } else {
                            $tag = Tag::firstOrCreate(
                                ['name' => $tagName, 'type' => 'product'],
                                ['slug' => Str::slug($tagName)]
                            );
                            $tagId = $tag->id;
                        }

                        // Chỉ thêm tag_id nếu sản phẩm chưa có
                        if (!in_array($tagId, $existingTagIds)) {
                            $tagIdsToAttach[] = $tagId;
                        }
                    }
                }

                // Gán các tag_id vào sản phẩm
                if (!empty($tagIdsToAttach)) {
                    $product->tags()->syncWithoutDetaching(array_unique($tagIdsToAttach));
                }
            }

            if ($data['type'] === 'simple') {

                $dataUpdate['price'] = $data['price'];
                $dataUpdate['sale_price'] = !empty($data['sale_price']) ? $data['sale_price'] : null;
                $dataUpdate['sale_percent'] = !empty($data['sale_percent']) ? $data['sale_percent'] : null;
                $dataUpdate['stock'] = $data['stock'];

                // 5️⃣ Cập nhật ảnh album (nếu có)
                if (isset($data['albums']) && is_array($data['albums'])) {
                    foreach ($data['albums'] as $album) {
                        if ($album instanceof UploadedFile) {
                            $albumPath = $album->store('albums/products', 'public');
                            Album::create([
                                'product_id' => $product->id,
                                'product_variant_id' => null,
                                'img_path' => $albumPath,
                            ]);
                        }
                    }
                }
            } else {
                if (!empty($data['variants']) && is_array($data['variants'])) {
                    foreach ($data['variants'] as $variant) {
                        if (!empty($variant['id']) && is_numeric($variant['id'])) {
                            // 🔹 Nếu có ID, tìm và cập nhật
                            $newVariant = ProductVariant::find($variant['id']);
                            if ($newVariant) {
                                $newVariant->update([
                                    'sku' => strtoupper($variant['sku']),
                                    'price' => $variant['price'],
                                    'stock' => $variant['stock'],
                                    'sale_price' => !empty($variant['salePrice']) ? $variant['salePrice'] : null,
                                    'sale_percent' => !empty($variant['salePercent']) ? $variant['salePercent'] : null,
                                    'active' => $variant['active'],
                                ]);
                            }
                        } else {
                            // 🔹 Nếu không có ID, tạo mới
                            $newVariant = ProductVariant::create([
                                'product_id' => $product->id,
                                'sku' => strtoupper($variant['sku']),
                                'price' => $variant['price'],
                                'stock' => $variant['stock'],
                                'sale_price' => !empty($variant['salePrice']) ? $variant['salePrice'] : null,
                                'sale_percent' => !empty($variant['salePercent']) ? $variant['salePercent'] : null,
                                'active' => $variant['active'],
                            ]);
                        }

                        if ($newVariant) {
                            // 🔹 Cập nhật attributes
                            $newVariant->attributeValues()->sync(array_column($variant['attributes'], 'id'));

                            // 🔹 Xử lý ảnh (nếu có)
                            if (!empty($variant['albums']) && is_array($variant['albums'])) {
                                foreach ($variant['albums'] as $variantImage) {
                                    if ($variantImage instanceof UploadedFile) {
                                        $variantImagePath = $variantImage->store('albums/variants', 'public');
                                        Album::create([
                                            'product_id' => $product->id,
                                            'product_variant_id' => $newVariant->id,
                                            'img_path' => $variantImagePath,
                                        ]);
                                    }
                                }
                            }
                        }
                    }
                }
            }

            $product->update($dataUpdate);

            return [
                'success' => true,
                'message' => 'Cập nhật sản phẩm thành công',
            ];
        });
    }

    public function updateStatusProduct(int $id, int $status)
    {
        try {
            // $product = Product::findOrFail($id);
            $product = Product::withTrashed()->find($id);

            $product->active = $status;

            $product->save();

            return [
                'success' => true,
                'message' => 'Cập nhật trạng thái sản phẩm thành công',
            ];
        } catch (\Throwable $th) {
            return [
                'success' => false,
                'message' => $th->getMessage(),
            ];
        }
    }

    //  Xóa mềm sản phẩm
    public function softDeleteProduct(int $id)
    {
        try {
            $product = Product::findOrFail($id);
            $product->delete(); // Xóa mềm (Soft Delete)

            return [
                'success' => true,
                'message' => 'Sản phẩm đã được xóa mềm thành công',
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    public function getProductById($id)
    {
        $product = Product::with(['categories', 'brand', 'tags', 'specifications', 'albums', 'productVariants.albums', 'productVariants.attributeValues'])->findOrFail($id);
        // return $product;
        $newProduct = [
            'id' => $product->id,
            'sku' => $product->sku,
            'name' => $product->name,
            'slug' => $product->slug,
            'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null,
            'price' => $product->price,
            'sale_price' => !empty($product->sale_price) ? $product->sale_price : 0,
            'sale_percent' => !empty($product->sale_percent) ? $product->sale_percent : 0,
            'brand' => $product->brand->id ?? null,
            'categories' => $product->categories->pluck('id'),
            'tags' => $product->tags->pluck('id'),
            'description' => $product->description,
            'type' => $product->type,
            'stock' => $product->stock,
            'short_description' => $product->short_description,
            'specifications' => $product->specifications->map(function ($spec) {
                return [
                    'specification_id' => $spec->id,
                    'value' => $spec->pivot->value
                ];
            }),
            'preview_img' => $product->albums->map(fn($album) => [
                'id' => $album->id, // Lấy id của ảnh trong bảng albums
                'url' => asset('storage/' . $album->img_path),
            ]),
            'active' => $product->active,
            'product_variants' => $product->productVariants->map(function ($variant) {
                return [
                    'id' => $variant->id,
                    'sku' => $variant->sku,
                    'price' => $variant->price,
                    'salePrice' => $variant->sale_price,
                    'salePercent' => $variant->sale_percent,
                    'stock' => $variant->stock,
                    'active' => $variant->active,
                    'attributes' => $variant->attributeValues->map(function ($value) {
                        return [
                            'id' => $value->id,
                            'value' => $value->name,
                        ];
                    }),
                    'preview' => $variant->albums->map(fn($album) => [
                        'id' => $album->id, // Lấy id của ảnh trong bảng albums
                        'url' => asset('storage/' . $album->img_path),
                    ]),
                ];
            })
        ];

        return $newProduct;
    }

    //  Khôi phục sản phẩm đã xóa mềm
    public function restoreProduct($id)
    {
        try {
            return DB::transaction(function () use ($id) {
                $product = Product::withTrashed()->findOrFail($id);

                $product->restore(); // Khôi phục sản phẩm

                return [
                    'success' => true,
                    'message' => 'Sản phẩm đã được khôi phục.',
                ];
            });
        } catch (\Exception $e) {

            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    //  Xóa vĩnh viễn sản phẩm
    public function forceDeleteProduct($id)
    {
        try {
            $product = Product::withTrashed()->findOrFail($id);

            if (Storage::disk('public')->exists($product->img_path)) {
                Storage::disk('public')->delete($product->img_path);
            }

            $albums = Album::where('product_id', $id)->get();

            foreach ($albums as $album) {
                if (Storage::disk('public')->exists($album->img_path)) {
                    Storage::disk('public')->delete($album->img_path);
                }
            }

            $product->forceDelete(); // Xóa, các quan hệ sẽ tự động bị xóa nhờ ON DELETE CASCADE

            return [
                'success' => true,
                'message' => 'Sản phẩm đã được xóa vĩnh viễn.',
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    //  Xóa mềm nhiều sản phẩm
    public function softDeleteProductsByIds(array $ids)
    {
        try {
            return DB::transaction((function () use ($ids) {

                Product::whereIn('id', $ids)->delete();

                return [
                    'success' => true,
                    'message' => 'Sản phẩm đã được xóa mềm thành công',
                ];
            }));
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    public function forceDeleteProductsByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Lấy danh sách sản phẩm đã bị soft delete
            $products = Product::withTrashed()->whereIn('id', $ids)->get();

            // Xóa ảnh của từng sản phẩm
            foreach ($products as $product) {
                if ($product->img_path && Storage::disk('public')->exists($product->img_path)) {
                    Storage::disk('public')->delete($product->img_path);
                }

                // Lấy danh sách albums của sản phẩm
                $albums = Album::where('product_id', $product->id)->get();
                foreach ($albums as $album) {
                    if ($album->img_path && Storage::disk('public')->exists($album->img_path)) {
                        Storage::disk('public')->delete($album->img_path);
                    }
                    $album->delete(); // Xóa album khỏi database
                }
            }

            // Xóa vĩnh viễn sản phẩm
            Product::withTrashed()->whereIn('id', $ids)->forceDelete();

            return ['success' => true, 'message' => 'Các sản phẩm đã bị xóa vĩnh viễn'];
        });
    }

    //  Khôi phục nhiều sản phẩm
    public function restoreProductsByIds(array $ids)
    {
        try {
            return DB::transaction(function () use ($ids) {

                Product::withTrashed()->whereIn('id', $ids)->restore();

                return [
                    'success' => true,
                    'message' => 'Sản phẩm đã được khôi phục',
                ];
            });
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    //  Lấy danh sách sản phẩm đã xóa mềm
    public function getAllTrash($filters, $sortBy, $perPage)
    {
        $products = Product::onlyTrashed()->with([
            'brand:id,name',
            'tags:id,name',
            'categories:id,name,slug', // Chỉ lấy ID và name của categories
            'productVariants' => function ($q) {
                $q->select('id', 'product_id', 'price', 'sale_price', 'stock', 'sale_percent', 'active') // Chỉ lấy các cột cần thiết
                    ->where('active', 1)
                    ->with('attributeValues:id,name'); // Chỉ lấy ID và name của attributeValues
            }
        ])->withAvg('reviews', 'rating');

        if (!empty($filters['name'])) {
            $products->where('name', 'like', '%' . $filters['name'] . '%');
        }

        if (!empty($filters['sku'])) {
            $products->where('sku', 'like', '%' . $filters['sku'] . '%');
        }

        if (!empty($filters['short_description'])) {
            $products->where('short_description', 'like', '%' . $filters['short_description'] . '%');
        }

        if (isset($filters['active'])) {
            $products->where('active', $filters['active']);
        }

        if (isset($filters['views'])) {
            $products->where('views', $filters['views']);
        }

        if (isset($filters['stock'])) {
            $products->where('stock', $filters['stock']);
        }

        // Lọc theo thương hiệu (brand) - quan hệ 1-n
        if (!empty($filters['brand'])) {
            $products->whereHas('brand', function ($query) use ($filters) {
                $query->where('name', 'like', '%' . $filters['brand'] . '%');
            });
        }

        // Lọc theo danh mục (category) - quan hệ n-n
        if (!empty($filters['categories'])) {
            $products->whereHas('categories', function ($query) use ($filters) {
                $query->where('name', 'like', '%' . $filters['categories'] . '%');
            });
        }

        // Lọc theo thẻ (tag) - quan hệ n-n
        if (!empty($filters['tags'])) {
            $products->whereHas('tags', function ($query) use ($filters) {
                $query->where('name', 'like', '%' . $filters['tags'] . '%');
            });
        }

        // Sắp xếp dữ liệu
        if ($sortBy === 'price_asc') {
            $products->orderByRaw("
        CASE
            WHEN EXISTS (
                SELECT 1 FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            THEN (
                SELECT MIN(
                    CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END
                )
                FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            ELSE
                CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE price
                END
        END ASC
    ");
        } elseif ($sortBy === 'price_desc') {
            $products->orderByRaw("
        CASE
            WHEN EXISTS (
                SELECT 1 FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            THEN (
                SELECT MAX(
                    CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END
                )
                FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            ELSE
                CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE price
                END
        END DESC
    ");
        } elseif ($sortBy === 'views_asc') {
            $products->orderBy('views', 'asc');
        } elseif ($sortBy === 'views_desc') {
            $products->orderBy('views', 'desc');
        }

        $data = $products->paginate($perPage);


        $data->getCollection()->transform(function ($product) {
            $activeVariants = $product->productVariants->where('active', 1);

            if ($activeVariants->isNotEmpty()) {
                $minPrice = $activeVariants->min(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
                $maxPrice = $activeVariants->max(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
            } else {
                $minPrice = getDiscountedPrice($product->price, $product->sale_percent, $product->sale_price);
                $maxPrice = $minPrice;
            }

            $product->min_price = $minPrice;
            $product->max_price = $maxPrice;

            if (!empty($product->min_price) && !empty($product->max_price) && $product->min_price !== $product->max_price) {
                $product->price = $product->min_price . ' - ' . $product->max_price;
            } else {
                $product->price = $product->min_price;
            }

            if ($product->type === 'variable') {
                $product->stock = $product->productVariants->sum('stock');
            }

            unset($product->description);
            $product->img_path = $product->img_path ? asset('storage/' . $product->img_path) : null;

            return $product;
        });

        return [
            'current_page' => $data->currentPage(),
            'per_page' => $data->perPage(),
            'total' => $data->total(),
            'products' => $data->items()
        ];
    }

    // public function getProductDetails($slug)
    // {
    //     try {
    //         $product = Product::where('slug', $slug)
    //             ->where('active', 1)
    //             ->with([
    //                 'categories:id,name',
    //                 'brand:id,name',
    //                 'albums',
    //                 'specifications:id,name',
    //                 'productVariants' => function ($query) {
    //                     $query->where('active', 1) // Chỉ lấy biến thể active
    //                         ->with(['attributeValues:id,name,attribute_id', 'attributeValues.attribute:id,name,priority', 'albums']) // Lấy thông tin thuộc tính và ảnh của biến thể
    //                         ->orderBy('price', 'asc'); // Sắp xếp giá từ thấp đến cao
    //                 },
    //                 'reviews:id,product_id,rating'
    //             ])
    //             ->withAvg('reviews', 'rating') // Lấy trung bình rating từ reviews
    //             ->withCount('reviews')
    //             ->first();

    //         if (!$product) {
    //             return [];
    //         }

    //         $product->increment('views');

    //         // Lấy tất cả biến thể của sản phẩm
    //         $variants = $product->productVariants ?? collect();

    //         $defaultVariant = null;
    //         $attributeGroups = [];
    //         $relatedVariants = [];

    //         if (!$variants->isEmpty()) {
    //             // Nhóm các giá trị thuộc tính theo thuộc tính
    //             $attributeGroups = $variants->flatMap(function ($variant) {
    //                 return $variant->attributeValues;
    //             })->groupBy('attribute_id')->map(function ($values, $attributeId) {
    //                 // Sắp xếp giá trị theo độ ưu tiên của thuộc tính
    //                 $attribute = $values->first()->attribute ?? null;

    //                 return [
    //                     'attribute' => [
    //                         'id' => $attributeId,
    //                         'name' => $attribute ? $attribute->name : 'Unknown',
    //                         'priority' => $attribute ? $attribute->priority : 0,
    //                     ],
    //                     'values' => $values->unique('id')->sortBy('value')->map(function ($value) {
    //                         return [
    //                             'id' => $value->id,
    //                             'value' => $value->name
    //                         ];
    //                     })->values()
    //                 ];
    //             })->sortBy(fn($group) => $group['attribute']['priority'])->values();

    //             // Lọc các biến thể có giảm giá
    //             $variantsWithSale = $product->productVariants->filter(function ($variant) {
    //                 return !empty($variant->sale_price) || !empty($variant->sale_percent);
    //             });

    //             // Chọn biến thể có giá giảm thấp nhất
    //             $defaultVariant = $variantsWithSale->sortBy(fn($variant) => min(array_filter([
    //                 $variant->sale_price ?? INF,
    //                 $variant->price * (1 - ($variant->sale_percent ?? 0) / 100)
    //             ], fn($price) => $price > 0)))->first() ?? $product->productVariants->sortBy([
    //                 ['price', 'asc'],
    //                 ['stock', 'desc'] // Ưu tiên stock cao nếu giá bằng nhau
    //             ])->first();

    //             // Nếu không có biến thể giảm giá, chọn biến thể có giá thấp nhất
    //             if (!$defaultVariant) {
    //                 $defaultVariant = $product->productVariants->first();
    //             }

    //             // 🔥 **Tìm giá trị priority nhỏ nhất trong biến thể được chọn**
    //             $minPriority = optional($defaultVariant->attributeValues)
    //                 ->min(fn($attr) => $attr->attribute->priority ?? INF);

    //             // 🔥 **Lấy tất cả giá trị thuộc tính có priority bằng giá trị nhỏ nhất**
    //             $highestPriorityAttributes = optional($defaultVariant->attributeValues)
    //                 ->filter(fn($attr) => ($attr->attribute->priority ?? INF) === $minPriority);

    //             // 🔥 **Lọc các biến thể có cùng tất cả giá trị của thuộc tính priority nhỏ nhất**
    //             $relatedVariants = $variants->filter(
    //                 fn($variant) =>
    //                 $highestPriorityAttributes->every(
    //                     fn($attr) =>
    //                     $variant->attributeValues->contains('id', $attr->id)
    //                 )
    //             );
    //         }

    //         $reviewCounts = [
    //             5 => 0,
    //             4 => 0,
    //             3 => 0,
    //             2 => 0,
    //             1 => 0
    //         ];

    //         // Đếm số lượng đánh giá theo từng sao
    //         foreach ($product->reviews as $review) {
    //             $reviewCounts[$review->rating]++;
    //         }

    //         $totalReviews = $product->reviews_count ?: 1; // Tránh chia cho 0
    //         $reviewStats = collect($reviewCounts)->mapWithKeys(fn($count, $stars) => [
    //             $stars => [
    //                 'count' => $count,
    //                 'percent' => round(($count / $totalReviews) * 100, 2)
    //             ]
    //         ]);

    //         return [
    //             'product' =>  [
    //                 'id' => $product->id,
    //                 'name' => $product->name,
    //                 'slug' => $product->slug,
    //                 'description' => $product->description,
    //                 'short_description' => $product->short_description,
    //                 'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null,
    //                 'price' => $product->price,
    //                 'sale_price' => $product->sale_price,
    //                 'sale_percent' => $product->sale_percent,
    //                 'stock' => $product->stock,
    //                 'brand' => $product->brand,
    //                 'categories' => $product->categories,
    //                 'rating' => $product->reviews_avg_rating,
    //                 'reviews_count' => $product->reviews_count,
    //                 'type' => $product->type,
    //                 'specifications' => $product->specifications->map(fn($spec) => [
    //                     'id' => $spec->id,
    //                     'name' => $spec->name,
    //                     'value' => parseSpecifications($spec->pivot->value)
    //                 ]),
    //                 'albums' => $product->type === 'simple' ? $product->albums->pluck('img_path')->map(fn($path) => asset('storage/' . $path))->all() : [],
    //             ],
    //             'defaultVariant' => !empty($defaultVariant) ? $defaultVariant->setRelation('albums', $defaultVariant->albums->map(fn($album) => asset('storage/' . $album->img_path))) : null,
    //             'attributeGroups' => $attributeGroups ?? null,
    //             'relatedVariants' => !empty($relatedVariants) ? $relatedVariants->map(function ($variant) {
    //                 return [
    //                     'id' => $variant->id,
    //                     'sku' => $variant->sku,
    //                     'price' => $variant->price,
    //                     'stock' => $variant->stock,
    //                     'sale_price' => $variant->sale_price,
    //                     'sale_percent' => $variant->sale_percent,
    //                     'albums' => collect($variant->albums)->map(
    //                         fn($album) =>
    //                         is_string($album) ? $album : asset('storage/' . $album->img_path)
    //                     )->all(), // 🔥 Luôn đồng nhất dạng URL
    //                     'attribute_values' => $variant->attributeValues->map(fn($attr) => [
    //                         'id' => $attr->id,
    //                         'name' => $attr->name,
    //                         'attribute_id' => $attr->attribute_id,
    //                         'attribute' => [
    //                             'id' => $attr->attribute->id ?? null,
    //                             'name' => $attr->attribute->name ?? 'Unknown',
    //                             'priority' => $attr->attribute->priority ?? 0
    //                         ]
    //                     ])
    //                 ];
    //             })->values() : null,
    //             'reviewStats' => $reviewStats
    //         ];
    //     } catch (\Throwable $th) {
    //         return [];
    //     }
    // }

    public function getProductDetails($slug)
    {
        try {
            // Kiểm tra slug
            if (empty($slug)) {
                return ['error' => 'Invalid product slug'];
            }

            $product = Product::where('slug', $slug)
                ->where('active', 1)
                ->with([
                    'categories:id,name',
                    'brand:id,name',
                    'albums',
                    'specifications:id,name',
                    'productVariants' => function ($query) {
                        $query->where('active', 1)
                            ->with([
                                'attributeValues:id,name,attribute_id',
                                'attributeValues.attribute:id,name,priority',
                                'albums'
                            ])
                            ->orderBy('price', 'asc');
                    },
                    'reviews:id,product_id,rating'
                ])
                ->withAvg('reviews', 'rating')
                ->withCount('reviews')
                ->first();

            if (!$product) {
                return ['error' => 'Product not found'];
            }

            // return $product;

            $product->increment('views');

            // Lấy tất cả biến thể active của sản phẩm
            $variants = collect($product->productVariants ?? []);

            $defaultVariant = null;
            $attributeGroups = [];
            $relatedVariants = [];

            if (!$variants->isEmpty()) {
                // Nhóm các giá trị thuộc tính theo thuộc tính, chỉ lấy giá trị có biến thể active
                $attributeGroups = $variants->flatMap(fn($variant) => $variant->attributeValues)
                    ->groupBy('attribute_id')
                    ->map(function ($values, $attributeId) use ($variants) {
                        $attribute = $values->first()->attribute ?? null;

                        // Lọc các giá trị thuộc tính có biến thể active
                        $filteredValues = $values->unique('id')->filter(function ($value) use ($variants) {
                            return $variants->contains(function ($variant) use ($value) {
                                return $variant->attributeValues->contains('id', $value->id);
                            });
                        })->sortBy('name')->map(fn($value) => [
                            'id' => $value->id,
                            'value' => $value->name
                        ])->values();

                        if ($filteredValues->isEmpty()) {
                            return null;
                        }

                        return [
                            'attribute' => [
                                'id' => $attributeId,
                                'name' => $attribute ? $attribute->name : 'Unknown',
                                'priority' => $attribute ? $attribute->priority : 0,
                            ],
                            'values' => $filteredValues
                        ];
                    })->filter()
                    ->sortBy(fn($group) => $group['attribute']['priority'])
                    ->values();

                // Chọn defaultVariant
                $variantsWithSale = $variants->filter(fn($variant) => !empty($variant->sale_price) || !empty($variant->sale_percent));
                $defaultVariant = $variantsWithSale->sortBy(fn($variant) => min(array_filter([
                    $variant->sale_price ?? INF,
                    $variant->price * (1 - ($variant->sale_percent ?? 0) / 100)
                ], fn($price) => $price > 0)))->first() ?? $variants->sortBy([
                    ['price', 'asc'],
                    ['stock', 'desc']
                ])->first();

                // Lọc relatedVariants
                if ($defaultVariant) {
                    // Lấy thuộc tính chính (priority thấp nhất, ví dụ: màu sắc)
                    $mainAttribute = $defaultVariant->attributeValues->sortBy(fn($attr) => $attr->attribute->priority ?? INF)->first();
                    $mainAttributeId = $mainAttribute ? $mainAttribute->id : null;

                    // Lọc các biến thể có cùng giá trị thuộc tính chính (như cùng màu "Vàng")
                    $relatedVariants = $variants->filter(function ($variant) use ($mainAttributeId) {
                        return $mainAttributeId && $variant->attributeValues->contains('id', $mainAttributeId);
                    });
                }
            }

            // Phần xử lý reviews
            $reviewCounts = [5 => 0, 4 => 0, 3 => 0, 2 => 0, 1 => 0];
            foreach ($product->reviews as $review) {
                $reviewCounts[$review->rating]++;
            }
            $totalReviews = $product->reviews_count ?: 1;
            $reviewStats = collect($reviewCounts)->mapWithKeys(fn($count, $stars) => [
                $stars => [
                    'count' => $count,
                    'percent' => round(($count / $totalReviews) * 100, 2)
                ]
            ]);

            $relatedVariants = collect($relatedVariants);

            // Trả về kết quả
            return [
                'product' => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'description' => $product->description,
                    'short_description' => $product->short_description,
                    'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null,
                    'price' => $product->price,
                    'sale_price' => $product->sale_price,
                    'sale_percent' => $product->sale_percent,
                    'stock' => $product->stock,
                    'brand' => $product->brand,
                    'categories' => $product->categories,
                    'rating' => $product->reviews_avg_rating,
                    'reviews_count' => $product->reviews_count,
                    'type' => $product->type,
                    'specifications' => $product->specifications->map(fn($spec) => [
                        'id' => $spec->id,
                        'name' => $spec->name,
                        'value' => parseSpecifications($spec->pivot->value)
                    ]),
                    'albums' => $product->type === 'simple' ? $product->albums->pluck('img_path')->map(fn($path) => asset('storage/' . $path))->all() : [],
                ],
                'defaultVariant' => !empty($defaultVariant) ? $defaultVariant->setRelation(
                    'albums',
                    $defaultVariant->albums->map(fn($album) => asset('storage/' . $album->img_path))
                ) : null,
                'attributeGroups' => $attributeGroups,
                'relatedVariants' => $relatedVariants->isEmpty() ? [] : $relatedVariants->map(function ($variant) {
                    return [
                        'id' => $variant->id,
                        'sku' => $variant->sku,
                        'price' => $variant->price,
                        'stock' => $variant->stock,
                        'sale_price' => $variant->sale_price,
                        'sale_percent' => $variant->sale_percent,
                        'albums' => collect($variant->albums)->map(
                            fn($album) =>
                            is_string($album) ? $album : asset('storage/' . $album->img_path)
                        )->all(), // 🔥 Luôn đồng nhất dạng URL
                        'attribute_values' => $variant->attributeValues->map(fn($attr) => [
                            'id' => $attr->id,
                            'name' => $attr->name,
                            'attribute_id' => $attr->attribute_id,
                            'attribute' => [
                                'id' => $attr->attribute->id ?? null,
                                'name' => $attr->attribute->name ?? 'Unknown',
                                'priority' => $attr->attribute->priority ?? 0
                            ]
                        ])
                    ];
                })->values(),
                'reviewStats' => $reviewStats
            ];
        } catch (\Throwable $th) {
            return ['error' => 'An error occurred: ' . $th->getMessage()];
        }
    }

    public function getVariantById($attributeValueId, $productId)
    {
        try {
            // Kiểm tra đầu vào
            if (empty($attributeValueId)) {
                return ['error' => 'Invalid attribute value ID'];
            }
            if (empty($productId)) {
                return ['error' => 'Product ID is required'];
            }

            // Lấy danh sách biến thể thuộc sản phẩm và chứa attribute_value_id
            $variants = ProductVariant::where('product_id', $productId)
                ->whereHas('attributeValues', function ($query) use ($attributeValueId) {
                    $query->where('attribute_value_id', $attributeValueId);
                })
                ->where('active', 1)
                ->with([
                    'attributeValues:id,name,attribute_id',
                    'attributeValues.attribute:id,name,priority',
                    'albums' => fn($q) => $q->select('id', 'product_id', 'product_variant_id', 'img_path', 'created_at', 'updated_at')
                ])
                ->get();

            if ($variants->isEmpty()) {
                return ['error' => 'No variants found for this product'];
            }

            // Chọn biến thể mặc định (giá thấp nhất, ưu tiên sale)
            $defaultVariant = $variants->sortBy([
                fn($variant) => min(array_filter([
                    $variant->sale_price ?? INF,
                    $variant->price * (1 - ($variant->sale_percent ?? 0) / 100),
                    $variant->price
                ], fn($price) => $price > 0)),
                ['stock', 'desc'] // Tiêu chí phụ: ưu tiên stock cao
            ])->first();

            // Lấy thuộc tính chính (priority thấp nhất)
            $mainAttribute = $defaultVariant->attributeValues->sortBy(fn($attr) => $attr->attribute->priority ?? INF)->first();
            $mainAttributeId = $mainAttribute ? $mainAttribute->id : null;

            // Lấy các biến thể liên quan (cùng thuộc tính chính, cùng sản phẩm)
            $relatedVariants = ProductVariant::where('product_id', $productId)
                ->where('active', 1)
                ->whereHas('attributeValues', function ($query) use ($mainAttributeId) {
                    $query->where('attribute_value_id', $mainAttributeId);
                })
                ->with([
                    'attributeValues:id,name,attribute_id',
                    'attributeValues.attribute:id,name,priority',
                    'albums' => fn($q) => $q->select('id', 'product_id', 'product_variant_id', 'img_path', 'created_at', 'updated_at')
                ])
                ->get();

            // Chuẩn bị dữ liệu trả về
            $result = [
                // 'variant' => $variants->map(function ($variant) {
                //     $albums = collect($variant->albums)->isEmpty()
                //         ? []
                //         : $variant->albums->map(fn($album) => asset('storage/' . $album->img_path))->values();

                //     return array_merge($variant->toArray(), ['albums' => $albums]);
                // })->values(),
                'defaultVariant' => array_merge($defaultVariant->toArray(), [
                    'albums' => collect($defaultVariant->albums)->isEmpty()
                        ? []
                        : $defaultVariant->albums->map(fn($album) => asset('storage/' . $album->img_path))->values()
                ]),
                'relatedVariants' => $relatedVariants->map(function ($variant) {
                    $albums = collect($variant->albums)->isEmpty()
                        ? []
                        : $variant->albums->map(fn($album) => asset('storage/' . $album->img_path))->values();

                    return array_merge($variant->toArray(), ['albums' => $albums]);
                })->values()
            ];

            return $result;
        } catch (\Throwable $th) {
            return ['error' => 'An error occurred: ' . $th->getMessage()];
        }
    }

    // public function getVariantById($attributeValueId, $productId)
    // {
    //     try {
    //         // Kiểm tra đầu vào
    //         if (empty($attributeValueId)) {
    //             return ['error' => 'Invalid attribute value ID'];
    //         }
    //         if (empty($productId)) {
    //             return ['error' => 'Product ID is required'];
    //         }

    //         // Lấy danh sách biến thể thuộc sản phẩm và chứa attribute_value_id
    //         $variants = ProductVariant::where('product_id', $productId)
    //             ->whereHas('attributeValues', function ($query) use ($attributeValueId) {
    //                 $query->where('attribute_value_id', $attributeValueId);
    //             })
    //             ->where('active', 1)
    //             ->with([
    //                 'attributeValues:id,name,attribute_id',
    //                 'attributeValues.attribute:id,name,priority',
    //                 'albums'
    //             ])
    //             ->get();

    //         if ($variants->isEmpty()) {
    //             return ['error' => 'No variants found for this product'];
    //         }

    //         // Chọn biến thể mặc định (giá thấp nhất, ưu tiên sale)
    //         $defaultVariant = $variants->sortBy([
    //             fn($variant) => min(array_filter([
    //                 $variant->sale_price ?? INF,
    //                 $variant->price * (1 - ($variant->sale_percent ?? 0) / 100),
    //                 $variant->price
    //             ], fn($price) => $price > 0)),
    //             ['stock', 'desc'] // Tiêu chí phụ: ưu tiên stock cao
    //         ])->first();

    //         // Lấy thuộc tính chính (priority thấp nhất)
    //         $mainAttribute = $defaultVariant->attributeValues->sortBy(fn($attr) => $attr->attribute->priority ?? INF)->first();
    //         $mainAttributeId = $mainAttribute ? $mainAttribute->id : null;

    //         // Lấy các biến thể liên quan (cùng thuộc tính chính, cùng sản phẩm)
    //         $relatedVariants = ProductVariant::where('product_id', $productId)
    //             ->where('active', 1)
    //             ->whereHas('attributeValues', function ($query) use ($mainAttributeId) {
    //                 $query->where('attribute_value_id', $mainAttributeId);
    //             })
    //             ->with([
    //                 'attributeValues:id,name,attribute_id',
    //                 'attributeValues.attribute:id,name,priority',
    //                 'albums' => fn($q) => $q->select('id', 'img_path')
    //             ])
    //             ->get();

    //         // Xử lý albums cho defaultVariant
    //         $defaultVariant = $defaultVariant->setRelation(
    //             'albums',
    //             $defaultVariant->albums->isEmpty() ? [] : $defaultVariant->albums->map(fn($album) => asset('storage/' . $album->img_path))
    //         );

    //         // Trả về kết quả
    //         return [
    //             'variant' => $variants,
    //             'defaultVariant' => $defaultVariant,
    //             'relatedVariants' => $relatedVariants->map(function ($variant) {
    //                 return $variant->setRelation(
    //                     'albums',
    //                     $variant->albums->map(fn($album) => asset('storage/' . $album->img_path))
    //                 );
    //             })->values()
    //         ];
    //     } catch (\Throwable $th) {
    //         return ['error' => 'An error occurred: ' . $th->getMessage()];
    //     }
    // }

    // public function getProductsByfilter($currentPage, $brand, $category, $search, $attributes, $priceRange, $sort)
    // {
    //     // return [
    //     //     "currentPage" => $currentPage,
    //     //     "brand" => $brand,
    //     //     "category" => $category,
    //     //     "search" => $search,
    //     //     "attributes" => $attributes,
    //     //     "priceRange" => $priceRange,
    //     //     "sort" => $sort
    //     // ];

    //     $query = Product::with(['brand', 'categories', 'productVariants.attributeValues'])
    //         ->withAvg('reviews', 'rating'); // 🔹 Tính trung bình rating của sản phẩm

    //     // 🔹 Lọc theo danh mục
    //     if (!empty($category)) {
    //         $query->whereHas('categories', function ($q) use ($category) {
    //             $q->where('slug', $category);
    //         });
    //     }

    //     // 🔹 Lọc theo thương hiệu
    //     if (!empty($brand)) {
    //         $query->whereHas('brand', function ($q) use ($brand) {
    //             $q->where('name', $brand);
    //         });
    //     }

    //     // return $query->get();

    //     // 🔹 Lọc theo từ khóa tìm kiếm
    //     if (!empty($search)) {
    //         $query->where(function ($q) use ($search) {
    //             $q->where('name', 'LIKE', "%$search%")
    //                 ->orWhere('description', 'LIKE', "%$search%");
    //         });
    //     }

    //     // // 🔹 Lọc theo khoảng giá
    //     // if (!empty($priceRange) && count($priceRange) === 2) {
    //     //     $minPrice = (float) $priceRange[0];
    //     //     $maxPrice = (float) $priceRange[1];

    //     //     $query->where(function ($q) use ($minPrice, $maxPrice) {
    //     //         $q->where(function ($q1) use ($minPrice, $maxPrice) {
    //     //             $q1->whereDoesntHave('productVariants')
    //     //                 ->whereBetween('price', [$minPrice, $maxPrice]);
    //     //         })->orWhereHas('productVariants', function ($q2) use ($minPrice, $maxPrice) {
    //     //             $q2->whereBetween('price', [$minPrice, $maxPrice]);
    //     //         });
    //     //     });
    //     // }

    //     // 🔹 Lọc theo khoảng giá (dùng giá sau giảm)
    //     if (!empty($priceRange) && count($priceRange) === 2) {
    //         $minPrice = (float) $priceRange[0];
    //         $maxPrice = (float) $priceRange[1];

    //         $query->where(function ($q) use ($minPrice, $maxPrice) {
    //             // Lọc sản phẩm KHÔNG có biến thể
    //             $q->where(function ($q1) use ($minPrice, $maxPrice) {
    //                 $q1->whereDoesntHave('productVariants')
    //                     ->whereRaw("(CASE
    //                 WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
    //                 WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
    //                 ELSE price
    //             END) BETWEEN ? AND ?", [$minPrice, $maxPrice]);
    //             })
    //                 // Lọc sản phẩm có biến thể
    //                 ->orWhereHas('productVariants', function ($q2) use ($minPrice, $maxPrice) {
    //                     $q2->whereRaw("(CASE
    //             WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
    //             WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
    //             ELSE price
    //         END) BETWEEN ? AND ?", [$minPrice, $maxPrice]);
    //                 });
    //         });
    //     }

    //     // 🔹 Lọc theo thuộc tính
    //     if (!empty($attributes)) {
    //         foreach ($attributes as $attrName => $attrValues) {
    //             $query->whereHas('productVariants.attributeValues', function ($q) use ($attrName, $attrValues) {
    //                 $q->whereHas('attribute', function ($q1) use ($attrName) {
    //                     $q1->where('name', $attrName);
    //                 })->whereIn('name', $attrValues);
    //             });
    //         }
    //     }

    //     // return $query->get();

    //     // 🔹 Sắp xếp dữ liệu
    //     if ($sort === 'price_asc') {
    //         $query->orderByRaw("
    //     CASE
    //         WHEN EXISTS (SELECT 1 FROM product_variants WHERE product_variants.product_id = products.id)
    //         THEN (SELECT MIN(
    //             CASE
    //                 WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
    //                 WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
    //                 ELSE price
    //             END
    //         ) FROM product_variants WHERE product_variants.product_id = products.id)
    //         ELSE
    //             CASE
    //                 WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
    //                 WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
    //                 ELSE price
    //             END
    //     END ASC
    // ");
    //     } elseif ($sort === 'price_desc') {
    //         $query->orderByRaw("
    //     CASE
    //         WHEN EXISTS (SELECT 1 FROM product_variants WHERE product_variants.product_id = products.id)
    //         THEN (SELECT MAX(
    //             CASE
    //                 WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
    //                 WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
    //                 ELSE price
    //             END
    //         ) FROM product_variants WHERE product_variants.product_id = products.id)
    //         ELSE
    //             CASE
    //                 WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
    //                 WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
    //                 ELSE price
    //             END
    //     END DESC
    // ");
    //     } else {
    //         // 🔹 Mặc định sắp xếp theo đánh giá trung bình giảm dần
    //         $query->orderByDesc('reviews_avg_rating');
    //     }


    //     // 🔹 Phân trang
    //     $products = $query->paginate(10, ['*'], 'page', $currentPage);

    //     // 🔹 Xử lý dữ liệu trước khi trả về
    //     $products->getCollection()->transform(function ($product) {
    //         if ($product->productVariants->isNotEmpty()) {
    //             // Tính min_price và max_price từ biến thể
    //             $minPrice = $product->productVariants->min(function ($variant) {
    //                 return getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price);
    //             });

    //             $maxPrice = $product->productVariants->max(function ($variant) {
    //                 return getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price);
    //             });

    //             unset($product->price);
    //             $product->min_price = $minPrice;
    //             $product->max_price = $maxPrice;
    //         } else {
    //             // Nếu không có biến thể, giữ nguyên giá nhưng tính giá sau giảm
    //             $product->price = getDiscountedPrice($product->price, $product->sale_percent, $product->sale_price);
    //         }

    //         return $product;
    //     });

    //     return $products;
    // }

    public function getProductsByFilter($pageSize, $brand, $category, $search, $attributes, $priceRange, $sort, $user)
    {

        // return [
        //     "currentPage" => $currentPage,
        //     "brand" => $brand,
        //     "category" => $category,
        //     "search" => $search,
        //     "attributes" => $attributes,
        //     "priceRange" => $priceRange,
        //     "sort" => $sort
        // ];

        // $query = Product::with([
        //     'brand',
        //     'categories',
        //     'productVariants' => function ($q) {
        //         $q->where('active', 1)->with('attributeValues');
        //     }
        // ])
        //     ->withAvg('reviews', 'rating')
        //     ->where('active', 1); // Chỉ lấy sản phẩm active

        $query = Product::with([
            'brand:id,name',
            'categories:id,name,slug', // Chỉ lấy ID và name của categories
            'productVariants' => function ($q) {
                $q->select('id', 'product_id', 'price', 'sale_price', 'sale_percent', 'active') // Chỉ lấy các cột cần thiết
                    ->where('active', 1)
                    ->with('attributeValues:id,name'); // Chỉ lấy ID và name của attributeValues
            }
        ])
            ->withAvg('reviews', 'rating') // Lấy trung bình rating từ reviews
            ->where('active', 1); // Chỉ lấy sản phẩm active
        // Lọc theo danh mục
        if (!empty($category)) {
            $query->whereHas('categories', function ($q) use ($category) {
                $q->where('slug', $category);
            });
        }

        // Lọc theo thương hiệu
        if (!empty($brand)) {
            $query->whereHas('brand', function ($q) use ($brand) {
                $q->where('name', $brand);
            });
        }

        // Lọc theo từ khóa tìm kiếm
        // if (!empty($search)) {
        //     $query->where(function ($q) use ($search) {
        //         $q->where('name', 'LIKE', "%$search%")
        //             ->orWhere('description', 'LIKE', "%$search%");
        //     });
        // }

        if (!empty($search)) {
            $query->where('name', 'LIKE', "%$search%");
        }

        // Lọc theo khoảng giá
        if (!empty($priceRange) && count($priceRange) === 2) {
            $minPrice = (float) $priceRange[0];
            $maxPrice = (float) $priceRange[1];

            $query->where(function ($q) use ($minPrice, $maxPrice) {
                $q->where(function ($q1) use ($minPrice, $maxPrice) {
                    $q1->whereDoesntHave('productVariants')
                        ->whereRaw("(CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END) BETWEEN ? AND ?", [$minPrice, $maxPrice]);
                })
                    ->orWhereHas('productVariants', function ($q2) use ($minPrice, $maxPrice) {
                        $q2->whereRaw("(CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE price
                END) BETWEEN ? AND ?", [$minPrice, $maxPrice]);
                    });
            });
        }

        // Lọc theo thuộc tính
        if (!empty($attributes)) {
            foreach ($attributes as $attrName => $attrValues) {
                $query->whereHas('productVariants.attributeValues', function ($q) use ($attrName, $attrValues) {
                    $q->whereHas('attribute', function ($q1) use ($attrName) {
                        $q1->where('name', $attrName);
                    })->whereIn('name', $attrValues);
                });
            }
        }

        // Sắp xếp dữ liệu
        if ($sort === 'price_asc') {
            $query->orderByRaw("
        CASE
            WHEN EXISTS (
                SELECT 1 FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            THEN (
                SELECT MIN(
                    CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END
                )
                FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            ELSE
                CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE price
                END
        END ASC
    ");
        } elseif ($sort === 'price_desc') {
            $query->orderByRaw("
        CASE
            WHEN EXISTS (
                SELECT 1 FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            THEN (
                SELECT MAX(
                    CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END
                )
                FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
            )
            ELSE
                CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE price
                END
        END DESC
    ");
        } elseif ($sort === 'latest') {
            $query->orderBy('created_at', 'desc'); // Sắp xếp theo ngày tạo mới nhất
        } elseif ($sort === 'oldest') {
            $query->orderBy('created_at', 'asc'); // Sắp xếp theo ngày tạo cuối
        } elseif ($sort === 'views_desc') {
            $query->orderBy('views', 'desc'); // Sắp xếp theo lượt xem giảm dần
        } else {
            // Mặc định sắp xếp theo đánh giá trung bình giảm dần
            $query->orderByDesc('reviews_avg_rating');
        }

        $favoriteProductIds = [];

        if ($user) {
            $favoriteProductIds = Favorite::where('user_id', $user->id)
                ->where('favoriteable_type', Product::class)
                ->pluck('favoriteable_id')
                ->toArray();
        }


        // Phân trang
        $products = $query->paginate($pageSize);

        // Xử lý dữ liệu trước khi trả về
        $products->getCollection()->transform(function ($product) use ($favoriteProductIds) {
            $activeVariants = $product->productVariants->where('active', 1);

            if ($activeVariants->isNotEmpty()) {
                $minPrice = $activeVariants->min(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
                $maxPrice = $activeVariants->max(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
            } else {
                $minPrice = getDiscountedPrice($product->price, $product->sale_percent, $product->sale_price);
                $maxPrice = $minPrice;
            }

            $product->min_price = $minPrice;
            $product->max_price = $maxPrice;

            $product->img_path = $product->img_path ? asset('storage/' . $product->img_path) : null;

            $product->is_favorite = in_array($product->id, $favoriteProductIds);

            unset($product->description);

            return $product;
        });

        $categoryName = null;

        if (!empty($category)) {
            $categoryData = Category::where('slug', $category)->first();
            if ($categoryData) {
                $categoryName = $categoryData->name;
            }
        }

        return [
            'current_page' => $products->currentPage(),
            'per_page' => $products->perPage(),
            'total' => $products->total(),
            'products' => $products->items(),
            'category' => $categoryName,
        ];
    }

    public function getSaleProductsByCategoryAscPrice($categorySlug = null, $pageSize = 12, $user = null)
    {

        $query = Product::with([
            'brand:id,name',
            'categories:id,name,slug',
            'productVariants' => function ($q) {
                $q->select('id', 'product_id', 'price', 'sale_price', 'sale_percent', 'active')
                    ->where('active', 1)
                    ->with('attributeValues:id,name');
            }
        ])
            ->withAvg('reviews', 'rating')
            ->where('active', 1);

        // Lọc theo danh mục nếu có
        if (!empty($categorySlug)) {
            $query->whereHas('categories', function ($q) use ($categorySlug) {
                $q->where('slug', $categorySlug);
            });
        }

        // Lọc sản phẩm có sale
        $query->where(function ($q) {
            $q->where(function ($q1) {
                $q1->whereNotNull('sale_price')->where('sale_price', '>', 0)
                    ->orWhere(function ($s) {
                        $s->whereNotNull('sale_percent')->where('sale_percent', '>', 0);
                    });
            })
                ->orWhereHas('productVariants', function ($q2) {
                    $q2->where(function ($sub) {
                        $sub->whereNotNull('sale_price')->where('sale_price', '>', 0)
                            ->orWhere(function ($s) {
                                $s->whereNotNull('sale_percent')->where('sale_percent', '>', 0);
                            });
                    });
                });
        });

        // Sắp xếp theo giá sau giảm tăng dần
        $query->orderByRaw("
        CASE
            WHEN EXISTS (
                SELECT 1 FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
                AND (sale_price > 0 OR sale_percent > 0)
            )
            THEN (
                SELECT MIN(
                    CASE
                        WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                        WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                        ELSE price
                    END
                )
                FROM product_variants
                WHERE product_variants.product_id = products.id
                AND product_variants.active = 1
                AND (sale_price > 0 OR sale_percent > 0)
            )
            ELSE
                CASE
                    WHEN sale_price IS NOT NULL AND sale_price > 0 THEN sale_price
                    WHEN sale_percent IS NOT NULL AND sale_percent > 0 THEN price - (price * sale_percent / 100)
                    ELSE NULL
                END
        END ASC
    ");

        // Lấy sản phẩm yêu thích
        $favoriteProductIds = [];
        if ($user) {
            $favoriteProductIds = Favorite::where('user_id', $user->id)
                ->where('favoriteable_type', Product::class)
                ->pluck('favoriteable_id')
                ->toArray();
        }

        $products = $query->paginate($pageSize);

        $products->getCollection()->transform(function ($product) use ($favoriteProductIds) {
            $activeVariants = $product->productVariants->where('active', 1);

            if ($activeVariants->isNotEmpty()) {
                $minPrice = $activeVariants->min(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
                $maxPrice = $activeVariants->max(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
            } else {
                $minPrice = getDiscountedPrice($product->price, $product->sale_percent, $product->sale_price);
                $maxPrice = $minPrice;
            }

            $product->min_price = $minPrice;
            $product->max_price = $maxPrice;
            $product->img_path = $product->img_path ? asset('storage/' . $product->img_path) : null;
            $product->is_favorite = in_array($product->id, $favoriteProductIds);
            unset($product->description);
            return $product;
        });

        $categoryName = null;
        if (!empty($categorySlug)) {
            $category = Category::where('slug', $categorySlug)->first();
            if ($category) {
                $categoryName = $category->name;
            }
        }

        return [
            'current_page' => $products->currentPage(),
            'per_page' => $products->perPage(),
            'total' => $products->total(),
            'products' => $products->items(),
            'category' => $categoryName,
        ];
    }

    public function getBestSellingProductsInLast30Days($categorySlug = null, $pageSize = 12, $user = null)
    {
        $query = Product::with([
            'brand:id,name',
            'categories:id,name,slug',
            'productVariants' => function ($q) {
                $q->select('id', 'product_id', 'price', 'sale_price', 'sale_percent', 'active')
                    ->where('active', 1)
                    ->with('attributeValues:id,name');
            }
        ])
            ->withAvg('reviews', 'rating')
            ->where('active', 1)
            // ->select('products.*');
            ->selectRaw('
            COALESCE((
                SELECT SUM(od.quantity)
                FROM order_details od
                JOIN orders o ON od.order_id = o.id
                JOIN (
                    SELECT order_id, status_id
                    FROM order_status
                    WHERE (order_id, created_at) IN (
                        SELECT order_id, MAX(created_at)
                        FROM order_status
                        GROUP BY order_id
                    )
                ) AS latest_status ON o.id = latest_status.order_id
                WHERE od.product_id = products.id
                AND latest_status.status_id IN (4, 6)  -- Trạng thái cuối cùng là hoàn thành hoặc giao hàng
                AND o.created_at >= NOW() - INTERVAL 30 DAY  -- Trong 30 ngày qua
            ), 0) AS total_sold
        ');

        // Lọc theo danh mục nếu có
        if (!empty($categorySlug)) {
            $query->whereHas('categories', function ($q) use ($categorySlug) {
                $q->where('slug', $categorySlug);
            });
        }

        // Lọc sản phẩm chỉ nếu có tổng số lượng bán trong 30 ngày > 0 (tức là có đơn hàng bán)
        $query->havingRaw('total_sold > 0');

        // Sắp xếp theo số lượng bán giảm dần
        $query->orderByDesc('total_sold');

        // Lấy sản phẩm yêu thích của user nếu có
        $favoriteProductIds = [];
        if ($user) {
            $favoriteProductIds = Favorite::where('user_id', $user->id)
                ->where('favoriteable_type', Product::class)
                ->pluck('favoriteable_id')
                ->toArray();
        }

        $products = $query->paginate($pageSize);

        // Format lại sản phẩm
        $products->getCollection()->transform(function ($product) use ($favoriteProductIds) {
            $activeVariants = $product->productVariants->where('active', 1);

            if ($activeVariants->isNotEmpty()) {
                $minPrice = $activeVariants->min(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
                $maxPrice = $activeVariants->max(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
            } else {
                $minPrice = getDiscountedPrice($product->price, $product->sale_percent, $product->sale_price);
                $maxPrice = $minPrice;
            }

            unset($product->description);

            $product->min_price = $minPrice;
            $product->max_price = $maxPrice;
            $product->img_path = $product->img_path ? asset('storage/' . $product->img_path) : null;
            $product->is_favorite = in_array($product->id, $favoriteProductIds);

            return $product;
        });

        // Tên danh mục (nếu có)
        $categoryName = null;
        if (!empty($categorySlug)) {
            $category = Category::where('slug', $categorySlug)->first();
            if ($category) {
                $categoryName = $category->name;
            }
        }

        return [
            'current_page' => $products->currentPage(),
            'per_page' => $products->perPage(),
            'total' => $products->total(),
            'products' => $products->items(),
            'category' => $categoryName,
        ];
    }

    public function getUserFavoriteProducts($user, $priceRange = [])
    {
        $query = Product::whereHas('favorites', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->with('productVariants');

        // 🔹 Nếu có lọc theo khoảng giá
        if (!empty($priceRange) && count($priceRange) === 2) {
            $minPrice = (float) $priceRange[0];
            $maxPrice = (float) $priceRange[1];

            $query->where(function ($q) use ($minPrice, $maxPrice) {
                // 🔸 Lọc sản phẩm KHÔNG có biến thể
                $q->whereDoesntHave('productVariants')
                    ->where(function ($q1) use ($minPrice, $maxPrice) {
                        $q1->whereRaw("
                            (CASE
                                WHEN sale_price > 0 THEN sale_price
                                WHEN sale_percent > 0 THEN price - (price * sale_percent / 100)
                                ELSE price
                            END) BETWEEN ? AND ?", [$minPrice, $maxPrice]);
                    });

                // 🔸 Lọc sản phẩm CÓ biến thể
                $q->orWhereHas('productVariants', function ($q2) use ($minPrice, $maxPrice) {
                    $q2->whereRaw("
                        (CASE
                            WHEN sale_price > 0 THEN sale_price
                            WHEN sale_percent > 0 THEN price - (price * sale_percent / 100)
                            ELSE price
                        END) BETWEEN ? AND ?", [$minPrice, $maxPrice]);
                });
            });
        }

        // 🔹 Lấy danh sách sản phẩm với phân trang
        $products = $query->paginate(10);

        // 🔹 Xử lý dữ liệu trước khi trả về
        $products->getCollection()->transform(function ($product) {
            $activeVariants = $product->productVariants->where('active', 1);

            if ($activeVariants->isNotEmpty()) {
                $minPrice = $activeVariants->min(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
                $maxPrice = $activeVariants->max(fn($variant) => getDiscountedPrice($variant->price, $variant->sale_percent, $variant->sale_price));
            } else {
                $minPrice = getDiscountedPrice($product->price, $product->sale_percent, $product->sale_price);
                $maxPrice = $minPrice;
            }

            $product->min_price = $minPrice;
            $product->max_price = $maxPrice;
            $product->img_path = $product->img_path ? asset('storage/' . $product->img_path) : null;
            // ✅ Thêm trạng thái yêu thích
            $product->is_favorite = $product->favorites()->where('user_id', auth()->user()->id)->exists();

            return $product;
        });

        return $products;
    }

    public function getProductsWithReviews($filters)
    {
        // Khởi tạo query lấy danh sách sản phẩm với số lượng review & rating trung bình
        $query = Product::select('id', 'name', 'img_path', 'created_at')
            ->withCount('reviews')
            ->withAvg('reviews', 'rating');

        // 🔹 Lọc theo ID sản phẩm (nếu có)
        if (!empty($filters['id'])) {
            $query->where('id', $filters['id']);
        }

        // 🔹 Lọc theo tên sản phẩm (tìm kiếm theo từ khóa)
        if (!empty($filters['name'])) {
            $query->where('name', 'LIKE', '%' . $filters['name'] . '%');
        }

        // 🔹 Lọc theo số sao tối đa (nếu có)
        if (!empty($filters['max_rating'])) {
            $query->havingRaw('COALESCE(reviews_avg_rating, 0) <= ?', [$filters['max_rating']]);
        }

        // 🔹 Lọc theo khoảng thời gian (start_date và end_date)
        if (!empty($filters['start_date']) && !empty($filters['end_date'])) {
            \Log::info('Applying date filter:', [
                'start_date' => $filters['start_date'],
                'end_date' => $filters['end_date']
            ]);
            $query->whereBetween('created_at', [
                $filters['start_date'] . ' 00:00:00',
                $filters['end_date'] . ' 23:59:59'
            ]);
        }

        // Sắp xếp theo số sao giảm dần (từ cao -> thấp)
        $query->orderByDesc('reviews_avg_rating');

        // Lấy danh sách sản phẩm từ database
        $products = $query->get()->map(function ($product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null,
                'reviews_count' => $product->reviews_count,
                'reviews_avg_rating' => round($product->reviews_avg_rating ?? 0, 1), // Tránh lỗi NULL
                'created_at' => $product->created_at->format('Y-m-d H:i:s')
            ];
        });

        \Log::info('Products retrieved:', ['count' => $products->count()]);

        return $products;
    }

    // Lấy danh sách review của một sản phẩm
    public function getProductReviewsDetail($productId)
    {
        // Lấy sản phẩm + số review + rating trung bình
        $product = Product::select('id', 'name', 'img_path')
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->where('id', $productId)
            ->first();

        if (!$product) {
            return null;
        }

        // Lấy danh sách review (chỉ lấy review cha, không lấy phản hồi)
        $reviews = $product->reviews()
            ->whereNull('parent_id') // Chỉ lấy review chính, không lấy phản hồi
            ->select('id', 'user_id', 'rating', 'comment', 'created_at')
            ->with([
                'user:id,name,avatar',
                'replies' => function ($query) {
                    $query->select('id', 'user_id', 'comment', 'created_at', 'parent_id')
                        ->with('user:id,name,avatar') // Lấy tên user của phản hồi
                        ->orderBy('created_at', 'asc'); // Phản hồi sắp xếp từ cũ -> mới
                }
            ])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($review) {
                // Chuyển đổi dữ liệu Review
                return [
                    'id' => $review->id,
                    'user' => [
                        'id' => $review->user->id,
                        'name' => $review->user->name ?? 'Ẩn danh',
                        'avatar' => $review->user->avatar ? asset('storage/' . $review->user->avatar) : asset('images/default-avatar.png'), // Sử dụng ảnh mặc định nếu không có avatar
                    ],
                    'rating' => $review->rating,
                    'comment' => $review->comment,
                    'created_at' => $review->created_at->format('Y-m-d H:i:s'),
                    'replies' => $review->replies->map(function ($reply) {
                        // Chuyển đổi dữ liệu Reply
                        return [
                            'id' => $reply->id,
                            'user' => [
                                'id' => $reply->user->id,
                                'name' => $reply->user->name ?? 'Ẩn danh',
                                'avatar' => $reply->user->avatar ? asset('storage/' . $reply->user->avatar) : asset('images/default-avatar.png'), // Sử dụng ảnh mặc định nếu không có avatar
                            ],
                            'comment' => $reply->comment,
                            'created_at' => $reply->created_at->format('Y-m-d H:i:s')
                        ];
                    })
                ];
            });

        return response()->json([
            'id' => $product->id,
            'name' => $product->name,
            'img_path' => asset('storage/' . $product->img_path), // Chuyển đổi đường dẫn ảnh sản phẩm
            'reviews_count' => $product->reviews_count,
            'reviews_avg_rating' => round($product->reviews_avg_rating ?? 0, 1),
            'reviews' => $reviews
        ]);
    }

    public function searchByCategories(array $categoryIds): array
    {
        // Kiểm tra nếu danh sách danh mục trống
        if (empty($categoryIds)) {
            return [];
        }

        // Lấy danh sách sản phẩm theo danh mục
        $products = Product::with([

            'categories',
            'brand',
            'tags',
            'specifications',
            'albums',
            'productVariants.albums',
            'productVariants.attributeValues'
        ])->whereHas('categories', function ($query) use ($categoryIds) {
            $query->whereIn('categories.id', $categoryIds);
        })->get();

        // Định dạng dữ liệu trước khi trả về
        return $products->map(function ($product) {
            return [
                'id' => $product->id,
                'sku' => $product->sku,
                'name' => $product->name,
                'slug' => $product->slug,
                'img_path' => $product->img_path ? asset('storage/' . $product->img_path) : null,
                'price' => $product->price,
                'sale_price' => $product->sale_price ?? 0,
                'sale_percent' => $product->sale_percent ?? 0,
                'brand' => $product->brand->id ?? null,
                'categories' => $product->categories->pluck('id'),
                // 'tags' => $product->tags->pluck('id'),
                'type' => $product->type,
                // 'stock' => $product->stock,
                'specifications' => $product->specifications->map(function ($spec) {
                    return [
                        'specification_id' => $spec->id,
                        'name' => $spec->name,
                        'value' => $spec->pivot->value
                    ];
                }),
                'active' => $product->active,
                'product_variants' => $product->productVariants->map(function ($variant) {
                    return [
                        'id' => $variant->id,
                        'sku' => $variant->sku,
                        'price' => $variant->price,
                        'salePrice' => $variant->sale_price,
                        'salePercent' => $variant->sale_percent,
                        'stock' => $variant->stock,
                        'active' => $variant->active,
                        'attributes' => $variant->attributeValues->map(function ($value) {
                            return [
                                'id' => $value->id,
                                'value' => $value->name,
                            ];
                        }),
                        // 'preview' => $variant->albums->map(fn($album) => [
                        //     'id' => $album->id, // Lấy id của ảnh trong bảng albums
                        //     'url' => asset('storage/' . $album->img_path),
                        // ]),
                    ];
                })
            ];
        })->toArray();
    }


    public function getVariantsByProductId($productId)
    {
        $product = Product::with('productVariants',  'productVariants.attributeValues')->find($productId);

        if (!$product) {
            return null;
        }

        return [
            'product' => $product->name,
            'variants' => $product->productVariants->map(function ($variant) {
                return [
                    'id' => $variant->id,
                    'sku' => $variant->sku,
                    'price' => $variant->price,
                    'stock' => $variant->stock,
                    'sale_price' => $variant->sale_price,
                    'sale_percent' => $variant->sale_percent,
                    'attributes' => $variant->attributeValues->map(function ($value) {
                        return [
                            'id' => $value->id,
                            'name' => $value->name,
                        ];
                    }),
                ];
            }),
        ];
    }
}
function getDiscountedPrice($price, $salePercent, $salePrice)
{
    $discountedPrice = $price;

    if (!is_null($salePercent) && $salePercent > 0) {
        $discountedPrice = $price - ($price * $salePercent / 100);
    }

    if (!is_null($salePrice) && $salePrice > 0) {
        $discountedPrice = min($discountedPrice, $salePrice);
    }

    return $discountedPrice;
}

function parseSpecifications($input)
{
    if (strpos($input, ':') === false) {
        return trim($input); // Nếu không chứa dấu ":", trả về nguyên chuỗi
    }

    $specs = explode('|', $input); // Tách theo dấu "|"
    $result = [];

    foreach ($specs as $spec) {
        $parts = explode(':', $spec, 2); // Tách theo dấu ":" nhưng chỉ chia làm 2 phần
        if (count($parts) == 2) {
            $key = trim($parts[0]); // Xóa khoảng trắng thừa
            $value = trim($parts[1]);
            $result[$key] = $value;
        }
    }

    return !empty($result) ? $result : trim($input); // Nếu không tách được, trả về chuỗi gốc
}

<?php

namespace App\Services;

use App\Models\Album;
use App\Models\Attribute;
use App\Models\AttributeValue;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductVariantService
{
    /**
     * Lấy danh sách Attributes (có thể lọc & phân trang)
     */
    public function deleteSoftProductVariantById($id)
    {
        return DB::transaction(function () use ($id) {
            $productVariant = ProductVariant::find($id);
            $productVariant->delete();

            return [
                'success' => true,
                'message' => 'Xóa thành công'
            ];
        });
    }

    public function deleteProductVariantsById($id)
    {
        return DB::transaction(function () use ($id) {

            $productVariant = ProductVariant::withTrashed()->find($id);

            $albums = Album::where('product_variant_id', $id)->get();

            foreach ($albums as $album) {
                if (Storage::disk('public')->exists($album->img_path)) {
                    Storage::disk('public')->delete($album->img_path);
                }
            }

            if (!$productVariant) {
                return ['success' => false, 'message' => 'Không tìm thấy attribute'];
            }

            $productVariant->forceDelete();

            return [
                'success' => true,
                'message' => 'Xóa vĩnh viễn thành công'
            ];
        });
    }

    public function destroyProductVariantsByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            // Lấy danh sách biến thể cần xóa
            $productVariants = ProductVariant::withTrashed()->whereIn('id', $ids)->get();

            foreach ($productVariants as $variant) {
                // Lấy danh sách album của biến thể
                $albums = Album::where('product_variant_id', $variant->id)->get();

                // Xóa ảnh trong storage
                foreach ($albums as $album) {
                    if (Storage::disk('public')->exists($album->img_path)) {
                        Storage::disk('public')->delete($album->img_path);
                    }
                    $album->delete(); // Xóa bản ghi album
                }

                // Xóa biến thể
                $variant->forceDelete();
            }

            return [
                'success' => true,
                'message' => 'Xóa vĩnh viễn thành công'
            ];
        });
    }


    public function restoreProductVariant($id)
    {
        return DB::transaction(function () use ($id) {
            $productVariant = ProductVariant::withTrashed()->find($id);

            $productVariant->restore();

            return [
                'success' => true,
                'message' => 'Khôi phục thành công'
            ];
        });
    }

    public function restoreProductVariantsByIds(array $ids)
    {
        return DB::transaction(function () use ($ids) {
            ProductVariant::withTrashed()->whereIn('id', $ids)->restore();

            return [
                'success' => true,
                'message' => 'Khôi phục thành công'
            ];
        });
    }

    public function getTrashProductVariants()
    {
        return ProductVariant::onlyTrashed()->get();
    }
}

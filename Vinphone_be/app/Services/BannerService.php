<?php

// namespace App\Services;

// use App\Models\Banner;
// use Carbon\Carbon;
// use Illuminate\Http\UploadedFile;
// use Illuminate\Support\Facades\Storage;

// class BannerService
// {
//     public function getBanners($filters, $perPage)
//     {
//         $now = Carbon::now();

//         // 1️⃣ Tự động cập nhật active = 0 nếu banner hết hạn (chỉ áp dụng với banner có ngày hết hạn)
//         Banner::whereNotNull('end_date')
//             ->where('end_date', '<', $now)
//             ->where('active', 1)
//             ->update(['active' => 0]);

//         // 2️⃣ Truy vấn danh sách banner
//         $banners = Banner::query()
//             ->orderBy('priority', 'asc')
//             ->orderBy('created_at', 'desc');

//         // 3️⃣ Lọc theo link (nếu có)
//         if (!empty($filters['link'])) {
//             $banners->where('link', 'like', '%' . $filters['link'] . '%');
//         }

//         // 4️⃣ Lọc theo position (nếu có)
//         if (!empty($filters['position'])) {
//             $banners->where('position', $filters['position']);
//         }

//         // 5️⃣ (Tuỳ chọn) Lọc theo trạng thái active nếu bạn muốn
//         if (isset($filters['active'])) {
//             $banners->where('active', $filters['active']);
//         }

//         return $banners->paginate($perPage);
//     }


//     public function createBanners(array $data)
//     {
//         // Kiểm tra ngày bắt đầu không được nhỏ hơn hiện tại
//         if (!empty($data['start_date']) && Carbon::parse($data['start_date'])->lt(Carbon::now())) {
//             throw new \Exception("Ngày và giờ bắt đầu không được nhỏ hơn hiện tại.");
//         }

//         // Nếu có ngày kết thúc thì kiểm tra điều kiện
//         if (!empty($data['end_date'])) {
//             // Kiểm tra ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu
//             if (!empty($data['start_date']) && Carbon::parse($data['end_date'])->lt(Carbon::parse($data['start_date']))) {
//                 throw new \Exception("Ngày và giờ kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");
//             }

//             // Nếu banner active, kiểm tra ngày hết hạn phải từ hiện tại trở đi
//             if (!empty($data['active']) && Carbon::parse($data['end_date'])->lt(Carbon::now())) {
//                 throw new \Exception("Ngày và giờ hết hạn phải lớn hơn hoặc bằng hiện tại khi kích hoạt banner.");
//             }
//         }

//         // Xử lý lưu ảnh nếu có
//         if (!empty($data['image']) && $data['image'] instanceof UploadedFile) {
//             $path = $data['image']->store('images', 'public');
//             $data['image'] = $path;  // Lưu đường dẫn vào DB
//         }

//         // Tạo banner và trả về kết quả
//         return Banner::create($data);
//     }






//     public function updateBanners(Banner $banner, array $data)
//     {
//         $now = Carbon::now();
//         $isActive = $banner->active == 1;

//         // Nếu chỉ cập nhật active
//         if (isset($data['active']) && count($data) === 1) {
//             if ($data['active'] == 1 && $banner->end_date && Carbon::parse($banner->end_date)->lt($now)) {
//                 throw new \Exception("Không thể kích hoạt banner vì ngày và giờ kết thúc đã qua.");
//             }
//             $banner->update($data);
//             return $banner;
//         }

//         // Xử lý ngày bắt đầu
//         $start_date = isset($data['start_date']) && !empty($data['start_date'])
//             ? Carbon::parse($data['start_date'])
//             : Carbon::parse($banner->start_date ?? $now);

//         // Xử lý ngày kết thúc (có thể là null)
//         $end_date = isset($data['end_date']) && !empty($data['end_date'])
//             ? Carbon::parse($data['end_date'])
//             : null;

//         // Cho phép xóa end_date bằng cách set null nếu gửi lên rỗng
//         if (array_key_exists('end_date', $data) && empty($data['end_date'])) {
//             $data['end_date'] = null;
//         }

//         // Kiểm tra ngày bắt đầu không được ở quá khứ
//         if ($start_date->lt($now)) {
//             throw new \Exception("Ngày và giờ bắt đầu không được nhỏ hơn hiện tại.");
//         }

//         // Nếu có end_date thì kiểm tra logic hợp lệ
//         if ($end_date) {
//             if ($end_date->lt($start_date)) {
//                 throw new \Exception("Ngày và giờ kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");
//             }

//             if (($isActive || (isset($data['active']) && $data['active'] == 1)) && $end_date->lt($now)) {
//                 throw new \Exception("Ngày và giờ kết thúc phải lớn hơn hoặc bằng hiện tại khi kích hoạt banner.");
//             }
//         }

//         // Xử lý ảnh nếu có
//         if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
//             if ($banner->image) {
//                 Storage::disk('public')->delete($banner->image);
//             }
//             $data['image'] = $data['image']->store('images', 'public');
//         }

//         // Cập nhật ngày nếu cần
//         $data['start_date'] = $start_date->toDateTimeString();
//         if ($end_date) {
//             $data['end_date'] = $end_date->toDateTimeString();
//         }

//         $banner->update($data);

//         return $banner;
//     }







//     // // Xóa mềm (Cập nhật `deleted_at`)
//     public function softDeleteBanners($id)
//     {
//         $brand = Banner::find($id);

//         if (!$brand) {
//             return false; // Không tìm thấy
//         }

//         $brand->delete(); // Xóa mềm
//         return true;
//     }

//     // // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
//     public function forceDeleteBanners($id)
//     {
//         $banner = Banner::withTrashed()->find($id);

//         if (!$banner) {
//             return false;
//         }

//         // Xóa ảnh nếu có
//         if ($banner->image) {
//             Storage::disk('public')->delete($banner->image);
//         }

//         $banner->forceDelete(); // Xóa vĩnh viễn khỏi database
//         return true;
//     }

//     public function forceDeleteBannerByIds(array $ids)
//     {
//         $banners = Banner::withTrashed()->whereIn('id', $ids)->get();
//         if ($banners->isEmpty()) {
//             return false;
//         }
//         foreach ($banners as $banner) {
//             if ($banner->image) {
//                 Storage::disk('public')->delete($banner->image);
//             }
//         }
//         return Banner::withTrashed()->whereIn('id', $ids)->forceDelete();
//     }

//     // // Khôi phục thương hiệu
//     public function restore($id)
//     {
//         $banner = Banner::withTrashed()->find($id);

//         if (!$banner) {
//             return false;
//         }

//         return $banner->restore(); // Khôi phục dữ liệu
//     }

//     public function restoreBannerByIds(array $ids)
//     {
//         return Banner::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
//     }

//     public function deleteBannerByIds(array $ids)
//     {
//         return Banner::whereIn('id', $ids)->delete(); // Xóa mềm
//     }

//     public function getAllTrash($filters, $perPage)
//     {
//         $banners = Banner::onlyTrashed();

//         if (!empty($filters['link'])) {
//             $banners->where('link', 'like', '%' . $filters['link'] . '%');
//         }

//         return $banners->paginate($perPage);
//     }


namespace App\Services;

use App\Models\Banner;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class BannerService
{
    public function getBanners($filters, $perPage)
    {
        $now = Carbon::now();

        // 1️⃣ Tự động cập nhật active = 0 nếu banner hết hạn (chỉ áp dụng với banner có ngày hết hạn)
        Banner::whereNotNull('end_date')
            ->where('end_date', '<', $now)
            ->where('active', 1)
            ->update(['active' => 0]);

        // 2️⃣ Truy vấn danh sách banner
        $banners = Banner::query()
            ->orderBy('priority', 'asc')
            ->orderBy('created_at', 'desc');

        // 3️⃣ Lọc theo link (nếu có)
        if (!empty($filters['link'])) {
            $banners->where('link', 'like', '%' . $filters['link'] . '%');
        }

        // 4️⃣ Lọc theo position (nếu có)
        if (!empty($filters['position'])) {
            $banners->where('position', $filters['position']);
        }

        // 5️⃣ (Tuỳ chọn) Lọc theo trạng thái active nếu bạn muốn
        if (isset($filters['active'])) {
            $banners->where('active', $filters['active']);
        }

        return $banners->paginate($perPage);
    }


    public function createBanners(array $data)
    {
        // Kiểm tra ngày bắt đầu không được nhỏ hơn hôm nay
        if (!empty($data['start_date']) && Carbon::parse($data['start_date'])->lt(today())) {
            throw new \Exception("Ngày bắt đầu không được nhỏ hơn hôm nay.");
        }

        // Nếu có ngày kết thúc thì kiểm tra điều kiện
        if (!empty($data['end_date'])) {
            // Kiểm tra ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu
            if (!empty($data['start_date']) && Carbon::parse($data['end_date'])->lt(Carbon::parse($data['start_date']))) {
                throw new \Exception("Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.");
            }

            // Nếu banner active, kiểm tra ngày hết hạn phải từ hôm nay trở đi
            if (!empty($data['active']) && Carbon::parse($data['end_date'])->lt(today())) {
                throw new \Exception("Ngày hết hạn phải lớn hơn hoặc bằng ngày hiện tại khi kích hoạt banner.");
            }
        }

        // Xử lý lưu ảnh nếu có
        if (!empty($data['image']) && $data['image'] instanceof UploadedFile) {
            $path = $data['image']->store('images', 'public');
            $data['image'] = $path;  // Lưu đường dẫn vào DB
        }

        // Tạo banner và trả về kết quả
        return Banner::create($data);
    }



    // public function updateBanners(Banner $banner, array $data)
    // {
    //     $now = Carbon::today()->toDateString(); // Ngày hiện tại
    //     $isActive = $banner->active == 1; // Kiểm tra trạng thái hiện tại

    //     // Kiểm tra nếu start_date và end_date lớn hơn ngày hiện tại
    //     $isFutureBanner = $banner->start_date > $now && $banner->end_date > $now;

    //     // Kiểm tra nếu start_date nhỏ hơn hoặc bằng ngày hiện tại
    //     $isPastStartDate = $banner->start_date <= $now;

    //     // Nếu chỉ cập nhật active, không thay đổi start_date và end_date
    //     if (isset($data['active']) && count($data) === 1) {
    //         $banner->update($data);
    //         return $banner;
    //     }

    //     // Nếu banner đang bật (active = 1) và có start_date nhỏ hơn hoặc bằng ngày hiện tại
    //     if ($isActive && $isPastStartDate) {
    //         // Giữ nguyên start_date
    //         // if (isset($data['start_date'])) {
    //         //     unset($data['start_date']);
    //         // }

    //         // Cho phép sửa end_date, nhưng phải kiểm tra điều kiện
    //         if (isset($data['end_date'])) {
    //             // Kiểm tra end_date phải lớn hơn hoặc bằng ngày hiện tại
    //             if ($data['end_date'] < $now) {
    //                 throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày hiện tại.');
    //             }

    //             // Kiểm tra end_date phải lớn hơn start_date
    //             if ($data['end_date'] <= $banner->start_date) {
    //                 throw new \Exception('Ngày kết thúc phải lớn hơn ngày bắt đầu.');
    //             }
    //         }

    //     }

    //     // Nếu banner đang bật (active = 1) và có start_date, end_date lớn hơn ngày hiện tại, cho phép sửa
    //     if ($isActive && $isFutureBanner) {
    //         // Kiểm tra start_date và end_date nếu được cung cấp
    //         if (isset($data['start_date'])) {
    //             // Kiểm tra start_date phải lớn hơn hoặc bằng ngày hiện tại
    //             if ($data['start_date'] < $now) {
    //                 throw new \Exception('Ngày bắt đầu phải lớn hơn hoặc bằng ngày hiện tại.');
    //             }

    //             // Nếu không nhập end_date, giữ nguyên giá trị hiện tại
    //             if (!isset($data['end_date']) || empty($data['end_date'])) {
    //                 $data['end_date'] = $banner->end_date;
    //             }

    //             // Kiểm tra end_date phải lớn hơn hoặc bằng start_date
    //             if ($data['end_date'] < $data['start_date']) {
    //                 throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
    //             }
    //         }

    //         // Nếu chỉ cập nhật end_date, kiểm tra nó phải lớn hơn hoặc bằng start_date
    //         if (isset($data['end_date']) && !isset($data['start_date'])) {
    //             if ($data['end_date'] < $banner->start_date) {
    //                 throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
    //             }
    //         }
    //     }

    //     // Nếu banner đang bật (active = 1) và có start_date lớn hơn ngày hiện tại (banner tương lai)
    //     if ($isActive && !$isPastStartDate) {
    //         // Kiểm tra start_date và end_date nếu được cung cấp
    //         if (isset($data['start_date'])) {
    //             // Kiểm tra start_date phải lớn hơn hoặc bằng ngày hiện tại
    //             if ($data['start_date'] < $now) {
    //                 throw new \Exception('Ngày bắt đầu phải lớn hơn hoặc bằng ngày hiện tại.');
    //             }

    //             // Nếu không nhập end_date, giữ nguyên giá trị hiện tại
    //             if (!isset($data['end_date']) || empty($data['end_date'])) {
    //                 $data['end_date'] = $banner->end_date;
    //             }

    //             // Kiểm tra end_date phải lớn hơn hoặc bằng start_date
    //             if ($data['end_date'] < $data['start_date']) {
    //                 throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
    //             }
    //         }

    //         // Nếu chỉ cập nhật end_date, kiểm tra nó phải lớn hơn hoặc bằng start_date
    //         if (isset($data['end_date']) && !isset($data['start_date'])) {
    //             if ($data['end_date'] < $banner->start_date) {
    //                 throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
    //             }
    //         }
    //     }

    //     // Nếu banner đang tắt (active = 0), kiểm tra start_date và end_date
    //     if (!$isActive) {
    //         // Nếu không nhập start_date, giữ nguyên giá trị hiện tại
    //         if (!isset($data['start_date']) || empty($data['start_date'])) {
    //             $data['start_date'] = $banner->start_date;
    //         }

    //         // Kiểm tra start_date phải lớn hơn hoặc bằng ngày hiện tại
    //         if ($data['start_date'] < $now) {
    //             throw new \Exception('Ngày bắt đầu phải lớn hơn hoặc bằng ngày hiện tại.');
    //         }

    //         // Nếu không nhập end_date, giữ nguyên giá trị hiện tại
    //         if (!isset($data['end_date']) || empty($data['end_date'])) {
    //             $data['end_date'] = $banner->end_date;
    //         }

    //         // Kiểm tra end_date phải lớn hơn hoặc bằng start_date
    //         if ($data['end_date'] < $data['start_date']) {
    //             throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
    //         }
    //     }

    //     // Xử lý lưu ảnh nếu có
    //     if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
    //         if ($banner->image) {
    //             Storage::disk('public')->delete($banner->image); // Xóa ảnh cũ nếu có
    //         }
    //         $data['image'] = $data['image']->store('images', 'public');
    //     }

    //     // Cập nhật banner
    //     $banner->update($data);

    //     return $banner;
    // }


    public function updateBanners(Banner $banner, array $data)
    {
        $now = Carbon::today()->toDateString(); // Ngày hiện tại
        $isActive = $banner->active == 1; // Kiểm tra trạng thái hiện tại

        // Kiểm tra nếu start_date và end_date lớn hơn ngày hiện tại
        $isFutureBanner = $banner->start_date > $now && ($banner->end_date ? $banner->end_date > $now : true);

        // Kiểm tra nếu start_date nhỏ hơn hoặc bằng ngày hiện tại
        $isPastStartDate = $banner->start_date <= $now;

        // Nếu chỉ cập nhật active, không thay đổi start_date và end_date
        if (isset($data['active']) && count($data) === 1) {
            $banner->update($data);
            return $banner;
        }

        // Nếu banner đang bật (active = 1) và có start_date nhỏ hơn hoặc bằng ngày hiện tại
        if ($isActive && $isPastStartDate) {
            // Cho phép sửa end_date, nhưng không bắt buộc
            if (isset($data['end_date']) && !empty($data['end_date'])) {
                // Kiểm tra end_date phải lớn hơn hoặc bằng ngày hiện tại
                if ($data['end_date'] < $now) {
                    throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày hiện tại.');
                }

                // Kiểm tra end_date phải lớn hơn start_date
                if ($data['end_date'] <= $banner->start_date) {
                    throw new \Exception('Ngày kết thúc phải lớn hơn ngày bắt đầu.');
                }
            } else {
                // Nếu không nhập end_date, giữ nguyên giá trị hiện tại
                unset($data['end_date']);
            }
        }

        // Nếu banner đang bật (active = 1) và có start_date, end_date lớn hơn ngày hiện tại
        if ($isActive && $isFutureBanner) {
            // Kiểm tra start_date nếu được cung cấp
            if (isset($data['start_date']) && !empty($data['start_date'])) {
                // Kiểm tra start_date phải lớn hơn hoặc bằng ngày hiện tại
                if ($data['start_date'] < $now) {
                    throw new \Exception('Ngày bắt đầu phải lớn hơn hoặc bằng ngày hiện tại.');
                }

                // Nếu có end_date, kiểm tra điều kiện
                if (isset($data['end_date']) && !empty($data['end_date'])) {
                    // Kiểm tra end_date phải lớn hơn hoặc bằng start_date
                    if ($data['end_date'] < $data['start_date']) {
                        throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
                    }
                }
            }

            // Nếu chỉ cập nhật end_date, kiểm tra điều kiện
            if (isset($data['end_date']) && !empty($data['end_date']) && !isset($data['start_date'])) {
                if ($data['end_date'] < $banner->start_date) {
                    throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
                }
            }
        }

        // Nếu banner đang bật (active = 1) và có start_date lớn hơn ngày hiện tại (banner tương lai)
        if ($isActive && !$isPastStartDate) {
            // Kiểm tra start_date nếu được cung cấp
            if (isset($data['start_date']) && !empty($data['start_date'])) {
                // Kiểm tra start_date phải lớn hơn hoặc bằng ngày hiện tại
                if ($data['start_date'] < $now) {
                    throw new \Exception('Ngày bắt đầu phải lớn hơn hoặc bằng ngày hiện tại.');
                }

                // Nếu có end_date, kiểm tra điều kiện
                if (isset($data['end_date']) && !empty($data['end_date'])) {
                    // Kiểm tra end_date phải lớn hơn hoặc bằng start_date
                    if ($data['end_date'] < $data['start_date']) {
                        throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
                    }
                }
            }

            // Nếu chỉ cập nhật end_date, kiểm tra điều kiện
            if (isset($data['end_date']) && !empty($data['end_date']) && !isset($data['start_date'])) {
                if ($data['end_date'] < $banner->start_date) {
                    throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
                }
            }
        }

        // Nếu banner đang tắt (active = 0)
        if (!$isActive) {
            // Nếu không nhập start_date, giữ nguyên giá trị hiện tại
            if (!isset($data['start_date']) || empty($data['start_date'])) {
                $data['start_date'] = $banner->start_date;
            }

            // Kiểm tra start_date phải lớn hơn hoặc bằng ngày hiện tại
            if ($data['start_date'] < $now) {
                throw new \Exception('Ngày bắt đầu phải lớn hơn hoặc bằng ngày hiện tại.');
            }

            // Nếu có end_date, kiểm tra điều kiện
            if (isset($data['end_date']) && !empty($data['end_date'])) {
                // Kiểm tra end_date phải lớn hơn hoặc bằng start_date
                if ($data['end_date'] < $data['start_date']) {
                    throw new \Exception('Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.');
                }
            } else {
                // Nếu không nhập end_date, giữ nguyên giá trị hiện tại hoặc để null
                unset($data['end_date']);
            }
        }

        // Xử lý lưu ảnh nếu có
        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            if ($banner->image) {
                Storage::disk('public')->delete($banner->image); // Xóa ảnh cũ nếu có
            }
            $data['image'] = $data['image']->store('images', 'public');
        }

        // Cập nhật banner
        $banner->update($data);

        return $banner;
    }


    // // Xóa mềm (Cập nhật `deleted_at`)
    public function softDeleteBanners($id)
    {
        $brand = Banner::find($id);

        if (!$brand) {
            return false; // Không tìm thấy
        }

        $brand->delete(); // Xóa mềm
        return true;
    }

    // // Xóa vĩnh viễn (Xóa khỏi database và xóa ảnh)
    public function forceDeleteBanners($id)
    {
        $banner = Banner::withTrashed()->find($id);

        if (!$banner) {
            return false;
        }

        // Xóa ảnh nếu có
        if ($banner->image) {
            Storage::disk('public')->delete($banner->image);
        }

        $banner->forceDelete(); // Xóa vĩnh viễn khỏi database
        return true;
    }

    public function forceDeleteBannerByIds(array $ids)
    {
        $banners = Banner::withTrashed()->whereIn('id', $ids)->get();
        if ($banners->isEmpty()) {
            return false;
        }
        foreach ($banners as $banner) {
            if ($banner->image) {
                Storage::disk('public')->delete($banner->image);
            }
        }
        return Banner::withTrashed()->whereIn('id', $ids)->forceDelete();
    }

    // // Khôi phục thương hiệu
    public function restore($id)
    {
        $banner = Banner::withTrashed()->find($id);

        if (!$banner) {
            return false;
        }

        return $banner->restore(); // Khôi phục dữ liệu
    }

    public function restoreBannerByIds(array $ids)
    {
        return Banner::whereIn('id', $ids)->restore(); // Khôi phục dữ liệu
    }

    public function deleteBannerByIds(array $ids)
    {
        return Banner::whereIn('id', $ids)->delete(); // Xóa mềm
    }

    public function getAllTrash($filters, $perPage)
    {
        $banners = Banner::onlyTrashed();

        if (!empty($filters['link'])) {
            $banners->where('link', 'like', '%' . $filters['link'] . '%');
        }

        return $banners->paginate($perPage);
    }
}


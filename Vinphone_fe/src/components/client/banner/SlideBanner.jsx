import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination, Autoplay } from "swiper/modules";

const SlideBanner = ({ banners }) => {
  if (!banners || banners.length === 0) return null; // Không có banner thì không hiển thị gì

  return (
    <div className="w-full h-full">
      {banners.length === 1 ? (
        // Nếu chỉ có 1 banner, hiển thị ảnh bình thường
        <a href={banners[0].link} target="_blank" rel="noopener noreferrer">
          <img src={banners[0].image_url} alt={`Banner ${banners[0].id}`} className="w-full h-full object-cover" />
        </a>
      ) : (
        // Nếu có từ 2 banner trở lên, hiển thị dạng slider
        <Swiper
          modules={[Pagination, Autoplay]}
          pagination={{ clickable: true }}
          autoplay={{ delay: 3000 }}
          loop={true}
          className="w-full h-full"
        >
          {banners.map((banner) => (
            <SwiperSlide key={banner.id}>
              <a href={banner.link} target="_blank" rel="noopener noreferrer">
                <img src={banner.image_url} alt={`Banner ${banner.id}`} className="w-full h-full object-cover" />
              </a>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
};

export default SlideBanner;

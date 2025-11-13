import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';

// import required modules
import { Autoplay, Navigation, Pagination } from 'swiper/modules';

function BannerHeader({ banners }) {

    return (
        <>
            <Swiper
                navigation={true}
                modules={[Autoplay, Navigation, Pagination]}
                className="max-w-[1200px] w-full h-full object-cover mx-auto"
                autoplay={{
                    delay: 2500,
                    disableOnInteraction: false,
                }}
            >
                {banners.map((banner, index) => (
                    <SwiperSlide key={index}>
                        <a href={banner.link} target="_blank" rel="noopener noreferrer">
                            <img src={banner.image_url} alt="" className='w-full h-full object-cover'/>
                        </a>
                    </SwiperSlide>
                ))}
            </Swiper>
        </>
    );
}

export default BannerHeader

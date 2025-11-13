import { Button } from 'antd';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation } from 'swiper/modules';

function CategorySwiper({ category, categoryActive, setCategoryActive }) {
    return (
        <div className="w-1/2"> {/* Độ rộng có thể điều chỉnh */}
            <Swiper
                modules={[Navigation]}
                spaceBetween={10}
                slidesPerView={4}
                navigation
                breakpoints={{
                    640: { slidesPerView: 3 },
                    768: { slidesPerView: 4 },
                    1024: { slidesPerView: 5 },
                }}
            >
                {category.map((item) => (
                    <SwiperSlide key={item.id}>
                        <Button
                            className={`w-full px-4 py-2 rounded-full font-medium transition-all duration-200 ${item.id === categoryActive.id
                                ? 'bg-yellow-400 text-black shadow-md'
                                : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                                }`}
                            onClick={() => {
                                setCategoryActive(item.id === categoryActive.id ? {} : item);
                            }}
                        >
                            {item.name}
                        </Button>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
}

export default CategorySwiper;
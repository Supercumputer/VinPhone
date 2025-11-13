import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/grid"; // Import CSS cho Grid

import { Pagination, Navigation, Grid } from 'swiper/modules'; // Import Grid module
import ProductItem from './ProductItem';
import ProductItemSale from './ProducItemSale';

function ProductSwiper({ products, grid = 1, priview = 4, isSale = false }) {

    return (

        <Swiper
            slidesPerView={priview} // Số cột trên mỗi hàng
            grid={{
                rows: grid, // Số hàng
                fill: "row" // Lấp đầy theo hàng (mặc định)
            }}
            spaceBetween={15}
            pagination={{
                clickable: true,
            }}
            navigation={true}
            modules={[Pagination, Navigation, Grid]} // Thêm Grid vào modules
            className=""
        >
            {products.length > 0 ? (
                products.map((product, index) =>
                    isSale ? (
                        <SwiperSlide key={index}>
                            <ProductItemSale product={product} />
                        </SwiperSlide>
                    ) : (
                        <SwiperSlide key={index}>
                            <ProductItem product={product} />
                        </SwiperSlide>
                    )
                )
            ) : (
                <div className="text-center py-4">Không có sản phẩm để hiển thị.</div>
            )}
        </Swiper>
    )
}

export default ProductSwiper;

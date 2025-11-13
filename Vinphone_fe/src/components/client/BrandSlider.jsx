import { useEffect, useRef, useState } from "react";
import { Carousel, Image, message } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons"; // Import icons from Ant Design
import brandApi from "../../api/brandApi";
import { noImageAvif } from "../../assets/images";
// const brands = [
//   {
//     id: 1,
//     name: "Brand 1",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 2,
//     name: "Brand 2",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 3,
//     name: "Brand 3",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 4,
//     name: "Brand 4",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 5,
//     name: "Brand 5",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 6,
//     name: "Brand 6",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 7,
//     name: "Brand 7",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 8,
//     name: "Brand 8",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
//   {
//     id: 9,
//     name: "Brand 9",
//     logo: "https://cdn.tgdd.vn/Products/Images/42/329143/iphone-16-pro-titan-tu-nhien.png",
//   },
// ];

const BrandSlider = () => {
  const carouselRef = useRef(null);
  const [brands, setBrands] = useState([]);
  const handlePrev = () => {
    carouselRef.current.prev();
  };

  const handleNext = () => {
    carouselRef.current.next();
  };

  useEffect(() => {
    (async () => {
      try {
        let res = await brandApi.getbrandActive();

        if (res && res.success) {
          setBrands(res.data);
        }

      } catch (error) {
        message.error("Lỗi tải dữ liệu");
      }
    })()
  }, [])

  return (
    <div className="w-full px-6 relative mb-4">
      <Carousel
        autoplay
        dots={false}
        slidesToShow={6}
        infinite
        ref={carouselRef}
      >
        {brands?.map((brand) => (
          <div key={brand?.id}>
            <div className="!flex items-center gap-2 p-2 bg-white !mr-2 rounded-md">
              <Image
                src={brand?.image}
                alt={brand?.name}
                width={50}
                preview={false}
                fallback={noImageAvif}
                className="h-12 w-auto rounded-sm object-contain transition-transform duration-300 hover:scale-110"
              />
              <p className="text-base font-normal">{brand?.name}</p>
            </div>
          </div>
        ))}
      </Carousel>
      <button
        className="absolute top-1/2 left-0 transform -translate-y-1/2 bg-white p-2 rounded-full shadow hover:bg-gray-200 focus:outline-none"
        onClick={handlePrev}
      >
        <LeftOutlined />
      </button>
      <button
        className="absolute top-1/2 right-0 transform -translate-y-1/2 bg-white p-2 rounded-full shadow hover:bg-gray-200 focus:outline-none"
        onClick={handleNext}
      >
        <RightOutlined />
      </button>
    </div>
  );
};

export default BrandSlider;

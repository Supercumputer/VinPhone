import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { Navigation, Thumbs } from "swiper/modules";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import { noImage } from "../../assets/images";
const SlideDetail = ({ data, defaultProduct }) => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  const [images, setImages] = useState([]);

  useEffect(() => {
    let listImages = (data?.type === "simple" ? data?.albums : defaultProduct?.albums) || [];

    if (listImages?.length === 0) {
      listImages = [data?.img_path]
    }

    setImages(listImages)
  }, [defaultProduct, data])

  console.log("images", images);

  return (
    <div className="w-full">
      {/* Ảnh chính */}
      <Swiper
        style={{
          "--swiper-navigation-color": "#000000",
          "--swiper-pagination-color": "#000000",
        }}
        spaceBetween={10}
        navigation
        modules={[Navigation, Thumbs]}
        thumbs={{ swiper: thumbsSwiper }}
        onSlideChange={(swiper) => setIndex(swiper.activeIndex)}
        className="cursor-pointer"
       
      >
        {images?.map((img, idx) => (
          <SwiperSlide key={idx}>
            <div
              className="flex justify-center"
              onClick={() => {
                setIndex(idx);
                setOpen(true);
              }}
            >
              <img
                src={img || noImage}
                alt={""}
                className="w-auto h-[400px] rounded-lg cursor-pointer object-cover"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Ảnh con dạng slide */}
      <Swiper
        onSwiper={setThumbsSwiper}
        spaceBetween={10}
        slidesPerView={5}
        watchSlidesProgress
        modules={[Thumbs]}
        className="mt-3"
        slideToClickedSlide
      >
        {images?.map((img, idx) => (
          <SwiperSlide key={idx} onClick={() => setIndex(idx)}>
            <div className="flex justify-center">
              <img
                src={img || noImage}
                alt={''}
                className={`h-[80px] w-[80px] rounded-md cursor-pointer  transition 
            ${index === idx ? "border-2 border-red-500 p-1" : ""}`}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Hiển thị toàn màn hình */}
      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={images.map((src) => ({ src }))}
        plugins={[Fullscreen, Zoom]}
        zoom={{
          maxZoomPixelRatio: 4, // Tăng mức zoom tối đa (cho phép zoom nhiều lần)
          scrollToZoom: true,
          wheelZoomRatio: 0.5, // Tăng mức zoom mỗi lần cuộn chuột
          pinchZoomRatio: 0.5, // Tăng mức zoom mỗi lần chụm/giãn trên màn hình cảm ứng
        }}
        toolbar={{ buttons: ["zoom", "fullscreen", "close"] }}
        styles={{
          container: { backgroundColor: "rgba(0, 0, 0, 0.5)" }, 
          // Hoặc trong suốt hoàn toàn:
          // container: { backgroundColor: "transparent" }
        }}
      />
    </div>
  );
};

export default SlideDetail;

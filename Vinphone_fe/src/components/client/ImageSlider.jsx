import { Carousel } from "antd";

const ImageSlider = ({ images }) => {
  return (
    <div className="w-full mx-auto">
      {/* Slider với arrows và infinite = false */}
      <Carousel arrows infinite={false}>
        {images.map((image, index) => (
          <div key={index}>
            <img
              src={image}
              alt={`Slide ${index + 1}`}
              className="h-auto w-full object-cover rounded-lg shadow-lg"
            />
          </div>
        ))}
      </Carousel>

      <br />
    </div>
  );
};

export default ImageSlider;

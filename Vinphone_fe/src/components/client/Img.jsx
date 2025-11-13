import { useState, useEffect } from "react";
import { noImageError } from "../../assets/images"; // Đảm bảo noImageError là một đường dẫn hợp lệ

function Img({ src, alt, ...props }) {
  const [image, setImage] = useState(src);

  const handlerError = () => {
    setImage(noImageError);
  };

  useEffect(() => {
    setImage(src);
  }, [src]);

  return <img src={image} alt={alt} onError={handlerError} {...props} />;
}

export default Img;

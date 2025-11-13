import { Image } from 'antd';
import { noImage } from '../../assets/images'; // Đường dẫn tới thư mục images
const ImageWithFallback = ({ src, alt, fallback, ...props }) => {
    return (
        <Image
            src={src}
            alt={alt}
            fallback={noImage || fallback} // Ant Design hỗ trợ fallback mặc định
            {...props}
        />
    );
};

export default ImageWithFallback;

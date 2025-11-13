import { useEffect, useState, useRef, memo } from 'react';
import { FireOutlined } from '@ant-design/icons';
import ProductSwiper from './ProductSwiper'; // Đảm bảo file này export đúng component
import saleApi from '../../api/saleApi';
import { message } from 'antd';

// Custom hook cho logic đếm ngược
const useCountdown = (startTime, endTime, productSpecial) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    status: 'Chưa bắt đầu',
  });

  useEffect(() => {
    if (!productSpecial || !startTime || !endTime) return;

    const calculateTimeLeft = () => {
      const now = new Date();
      const start = new Date(startTime);
      const end = new Date(endTime);
      const diff = end - now;

      if (now < start) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, status: 'Chưa bắt đầu' });
        return;
      }

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, status: 'Đã kết thúc' });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, status: 'Đang chạy' });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [productSpecial, startTime, endTime]);

  return timeLeft;
};

// Component FlipNumber được memo hóa
const FlipNumber = memo(({ value, prevValue, label }) => {
  const shouldFlip = prevValue !== undefined && prevValue !== value;
  const formattedValue = value.toString().padStart(2, '0');
  const formattedPrevValue = prevValue?.toString().padStart(2, '0') || formattedValue;

  return (
    <div className="flip-container text-center">
      <div className={`flip-card ${shouldFlip ? 'flip' : ''}`}>
        <div className="flip-front">{formattedPrevValue}</div>
        <div className="flip-back">{formattedValue}</div>
      </div>
      <span className="block text-xs text-white mt-1">{label}</span>
    </div>
  );
});

// Component chính
const GroupHotSale = ({ productSpecial, grid, priview }) => {
  const [products, setProducts] = useState([]);
  const [fullData, setFullData] = useState({});
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const timeLeft = useCountdown(startTime, endTime, productSpecial);
  const prevTimeLeftRef = useRef(timeLeft);

  // Lấy dữ liệu từ API
  const fetchProducts = async () => {
    try {
      const res = await saleApi.getListSaleDetail();
      if (res && res.success && res.data && res.data.length > 0) {
        const saleData = res.data[0];
        setFullData(saleData);
        setProducts(saleData.products || []);
        setStartTime(saleData.start_time);
        setEndTime(saleData.end_time);
      }
    } catch (error) {
      console.error(error);
      message.error('Đã xảy ra lỗi khi tải dữ liệu.');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Gọi lại API khi trạng thái timeLeft thay đổi
  useEffect(() => {
    console.log('Time left status:', timeLeft.status, timeLeft.status === 'Đã kết thúc');
    if (timeLeft.status === 'Đã kết thúc') {
      fetchProducts();
    }
  }, [timeLeft.status]);

  // Cập nhật prevTimeLeftRef mỗi khi timeLeft thay đổi
  useEffect(() => {
    prevTimeLeftRef.current = timeLeft;
  }, [timeLeft]);

  if (products.length === 0 || timeLeft.status === 'Đã kết thúc') return null; // Nếu không có sản phẩm đặc biệt, không render gì cả

  return (
    <div className="p-6 rounded-xl shadow-lg mb-6 transition-all duration-300 bg-gradient-to-r from-red-600 to-orange-500">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h1
            className="text-3xl md:text-4xl font-extrabold text-white animate-pulse"
            style={{ textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)' }}
          >
            <FireOutlined className="mr-2" /> {fullData?.name || 'HOT SALE CUỐI TUẦN'}
          </h1>
          {timeLeft.status === 'Đang chạy' ? (
            <div className="flex items-center gap-2 text-yellow-200 font-semibold text-lg">
              <span>Kết thúc sau:</span>
              <div className="flex gap-1">
                <FlipNumber
                  value={timeLeft.days}
                  prevValue={prevTimeLeftRef.current.days}
                  label="Ngày"
                />
                <span className="self-center text-white font-bold text-xl">:</span>
                <FlipNumber
                  value={timeLeft.hours}
                  prevValue={prevTimeLeftRef.current.hours}
                  label="Giờ"
                />
                <span className="self-center text-white font-bold text-xl">:</span>
                <FlipNumber
                  value={timeLeft.minutes}
                  prevValue={prevTimeLeftRef.current.minutes}
                  label="Phút"
                />
                <span className="self-center text-white font-bold text-xl">:</span>
                <FlipNumber
                  value={timeLeft.seconds}
                  prevValue={prevTimeLeftRef.current.seconds}
                  label="Giây"
                />
              </div>
            </div>
          ) : (
            <p className="text-lg text-yellow-200 font-semibold">{timeLeft.status}</p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <ProductSwiper products={products} grid={grid} priview={priview} isSale={true} />
      </div>
    </div>
  );
};

// Export component với memo
export default memo(GroupHotSale);
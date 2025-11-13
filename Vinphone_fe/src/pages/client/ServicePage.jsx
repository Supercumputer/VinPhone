const services = [
  {
    title: "Tư vấn chuyên nghiệp",
    description:
      "Chúng tôi cung cấp dịch vụ tư vấn chuyên nghiệp giúp bạn lựa chọn sản phẩm phù hợp nhất cho nhu cầu sử dụng. Đội ngũ chuyên gia của chúng tôi luôn sẵn sàng lắng nghe và tư vấn về các giải pháp hiệu quả.",
    image: "https://interdist.com.vn/wp-content/uploads/2024/07/3.png",
  },
  {
    title: "Giao hàng tận nơi",
    description:
      "Dịch vụ lắp đặt tận nhà bởi đội ngũ kỹ thuật viên chuyên nghiệp, nhanh chóng và an toàn. Chúng tôi cam kết lắp đặt đúng cách, giúp sản phẩm hoạt động hiệu quả ngay từ lần sử dụng đầu tiên.",
    image:
      "https://lh4.googleusercontent.com/f-Rp8JI5fssmU2xVtABxx1J1HXY4m-trHZlstpIZUSJuH4ir7GM5PhXrgtzyryKkARpna5_HUY0rDFJ8TgEk4-HlxCEgJcEduGYeOy1-HGWcLGK4LU8I_5MaSShXUT1NyNmASHIZ",
  },
  {
    title: "Bảo hành và sửa chữa",
    description:
      "Chúng tôi hỗ trợ bảo trì định kỳ và sửa chữa các sản phẩm khi cần thiết, đảm bảo hiệu suất lâu dài và giảm thiểu sự cố. Dịch vụ của chúng tôi luôn kịp thời và đáp ứng nhu cầu của khách hàng.",
    image:
      "https://image.dienthoaivui.com.vn/x,webp,q90/https://dashboard.dienthoaivui.com.vn/uploads/wp-content/uploads/2021/06/kinh-nghiem-sua-chua-dien-thoai-1.jpg",
  },
];
const services02 = [
  {
    title: "Thu cũ - Đổi mới",
    description:
      "Nâng cấp thiết bị dễ dàng với chương trình thu cũ đổi mới. Định giá nhanh chóng, trợ giá cao, giúp bạn sở hữu sản phẩm công nghệ mới nhất với chi phí tiết kiệm.",
    image: "https://dienthoaigiakho.vn/_next/image?url=https%3A%2F%2Fcdn.dienthoaigiakho.vn%2Fphotos%2F1728980519200-trade-in-thumbail.jpg&w=3840&q=75",
  },
  {
    title: "Dịch vụ tài chính & mua sắm",
    description:
      "Mua sắm tiện lợi với nhiều hình thức thanh toán linh hoạt: trả góp 0%, thanh toán qua ví điện tử, thẻ tín dụng hoặc COD. Hỗ trợ xét duyệt nhanh chóng, giúp bạn sở hữu sản phẩm yêu thích ngay lập tức.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTddKuCOb4osHR4QfEr8yyoSBpsx-zeWj38Bg&s",
  },
  {
    title: "Khuyến mãi & ưu đãi thành viên",
    description:
      "Tận hưởng những ưu đãi hấp dẫn khi đăng ký thành viên. Nhận ngay khuyến mãi đặc biệt, tích điểm đổi quà, và nhiều chương trình giảm giá độc quyền dành riêng cho khách hàng thân thiết.",
    image:
      "https://fujimart.vn/wp-content/uploads/2022/10/banner-bai-viet.jpg",
  },
];
const ServicePage = () => {
  return (
    <div className="w-full h-full bg-gray-100">
      <div className="max-w-[1200px] container mx-auto p-6 bg-white">
        {/* Tiêu đề */}
        <h1 className="text-2xl font-bold text-left my-6">
          Dịch Vụ Của Chúng Tôi
        </h1>
        <div className="max-h-[300px] overflow-hidden grid grid-cols-2 gap-4">
          <div className="relative w-full h-full overflow-hidden">
            <img
              src="https://pos365.vn/storage/app/media/2023/2/quan-ly-cua-hang-dien-thoai/quan-ly-nhan-vien-cua-hang-dien-thoai.jpg"
              alt=""
              className="w-full h-full object-cover transform transition-transform duration-300 ease-in-out hover:scale-105 rounded-md"
            />
          </div>
          <div className="relative w-full h-full overflow-hidden">
            <img
              src="https://nqs.1cdn.vn/2024/08/09/min20240809145637.jpg"
              alt=""
              className="w-full h-full object-cover transform transition-transform duration-300 ease-in-out hover:scale-105 rounded-md"
            />
          </div>
        </div>
        <p className="text-center text-gray-600 text-base my-2">
          Chúng tôi cung cấp các dịch vụ chất lượng cao giúp bạn trải nghiệm sản
          phẩm tốt nhất.
        </p>
        {/* Danh sách dịch vụ */}
        <h2 className="text-2xl font-bold my-6">
          Dịch Vụ hỗ trợ Của Chúng Tôi
        </h2>
        <div className="grid md:grid-cols-3 gap-6 my-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-lg border-2 transition duration-300 ease-in-out"
            >
              <img
                src={service.image}
                alt={service.title}
                className="w-full h-48 object-cover rounded-md mb-4"
              />
              <h2 className="text-lg font-semibold mb-2">{service.title}</h2>
              <p className="text-gray-600 text-base text-justify">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        {/* Form liên hệ */}
        <div className="mt-12 border-2 p-6 rounded-lg text-center">
          <h2 className="text-2xl font-semibold mb-4">Liên Hệ Với Chúng Tôi</h2>
          <p className="text-gray-600 mb-4">
            Để nhận tư vấn chi tiết, vui lòng nhập email liên hệ của bạn. Chúng
            tôi sẽ phản hồi nhanh chóng và cung cấp thông tin cần thiết.
          </p>

          {/* Thêm thông tin nhập liệu như tên, email, và yêu cầu */}
          <input
            type="text"
            placeholder="Nhập email của bạn"
            className="p-2 border rounded-md w-full max-w-md mb-4"
          />
          <button className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700">
            Gửi Ngay
          </button>
        </div>

        <h2 className="text-2xl font-bold my-6">
          Các dịch vụ khác của chúng tôi
        </h2>
        <div className="grid md:grid-cols-3 gap-6 my-8">
          {services02.map((service, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-lg border-2 transition duration-300 ease-in-out"
            >
              <img
                src={service.image}
                alt={service.title}
                className="w-full h-48 object-cover rounded-md mb-4"
              />
              <h2 className="text-lg font-semibold mb-2">{service.title}</h2>
              <p className="text-gray-600 text-base text-justify">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServicePage;

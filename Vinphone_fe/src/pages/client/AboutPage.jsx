const AboutPage = () => {
  return (
    <div className="w-full h-full bg-gray-100">
      <div className="max-w-[1200px] mx-auto bg-white px-4">
        <h1 className="text-2xl font-semibold py-8">Giới thiệu về Vinphone</h1>
        <div className="w-full h-[400px] grid grid-cols-2 gap-4 overflow-hidden">
          {/* Ảnh lớn bên trái */}
          <div className="h-full overflow-hidden rounded-lg shadow-lg">
            <img
              src="https://standboothvietnam.com/wp-content/uploads/2023/08/dt4.jpg"
              alt="Ảnh lớn"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Hai ảnh nhỏ bên phải */}
          <div className="flex flex-col gap-4 h-full">
            <div className="flex-1 overflow-hidden rounded-lg shadow-lg max-h-[200px]">
              <img
                src="https://noithatqg.com/wp-content/uploads/2021/01/thiet-ke-shop-dien-thoai.gif"
                alt="Ảnh nhỏ 1"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="flex-1 overflow-hidden rounded-lg shadow-lg max-h-[200px]">
              <img
                src="https://www.deco-crystal.com/wp-content/uploads/2023/06/image11.jpg"
                alt="Ảnh nhỏ 2"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col text-base font-normal gap-4 mt-6 text-justify">
          <p>
            Vinphone là chuỗi chuyên bán lẻ các sản phẩm kỹ thuật số di động bao
            gồm điện thoại di động, máy tính bảng, laptop, phụ kiện và dịch vụ
            công nghệ… cùng các mặt hàng gia dụng, điện máy chính hãng, chất
            lượng cao đến từ các thương hiệu lớn, với mẫu mã đa dạng và mức giá
            tối ưu nhất cho khách hàng.
          </p>
          <p>
            Vinphone là hệ thống bán lẻ đầu tiên ở Việt Nam được cấp chứng chỉ
            ISO 9001:2000 về quản lý chất lượng theo tiêu chuẩn quốc tế. Hiện
            nay, Vinphone là chuỗi bán lẻ lớn thứ 2 trên thị trường bán lẻ hàng
            công nghệ.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16 items-center">
          {/* Ảnh bên trái */}
          <div className="flex justify-center">
            <img
              src="https://acabiz.vn/backend/images/blog_images/1799989833.png"
              alt="Sứ mệnh"
              className="w-full max-w-md h-[300px] object-cover rounded-lg shadow-lg"
            />
          </div>

          {/* Nội dung bên phải */}
          <div className="px-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Sứ mệnh</h1>
            <p className="text-gray-600 leading-relaxed text-base text-justify">
              Hệ thống Vinphone kỳ vọng mang đến cho khách hàng những trải
              nghiệm mua sắm tốt nhất thông qua việc cung cấp các sản phẩm chính
              hãng, dịch vụ chuyên nghiệp cùng chính sách hậu mãi chu đáo. FPT
              Shop không ngừng cải tiến và phát triển, hướng tới việc trở thành
              nhà bán lẻ công nghệ hàng đầu Việt Nam, đồng thời mang lại giá trị
              thiết thực cho cộng đồng.
            </p>
          </div>
        </div>
        <h1 className="text-2xl font-semibold text-center mt-16">
          Giá trị cốt lõi
        </h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
          <div className="overflow-hidden rounded-lg shadow-md">
            <img
              src="https://vinaaquachem.com.vn/upload/news/uy-tin-chat-luong-7079.png"
              alt=""
              className="w-full h-[200px] object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-lg shadow-md">
            <img
              src="https://kosoom.vn/wp-content/uploads/2021/09/khach-hang-la-trong-tam-1.jpg"
              alt=""
              className="w-full h-[200px] object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-lg shadow-md">
            <img
              src="https://rosysoft.vn/fileman/Uploads/doi-moi-sang-tao-trong-doanh-nghiep-2.jpg"
              alt=""
              className="w-full h-[200px] object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-lg shadow-md">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOjjvOiKZbLM7eJMBUh_PiopvYGqkxw_xXuw&s"
              alt=""
              className="w-full h-[200px] object-cover"
            />
          </div>
        </div>
        <div className="flex flex-col text-base font-normal gap-4 mt-12 text-justify">
          <p>
          Chất lượng và Uy tín: Vinphone cam kết cung cấp các sản phẩm chính hãng, chất lượng cao với chính sách bảo hành uy tín và dịch vụ chăm sóc khách hàng chu đáo, nhằm đem đến cho khách hàng sự an tâm tuyệt đối khi mua sắm các sản phẩm công nghệ, điện máy - gia dụng.
          </p>
          <p>
          Khách hàng là trọng tâm: Phục vụ khách hàng luôn là ưu tiên số 1. Vinphone luôn chú trọng hoàn thiện chất lượng dịch vụ, bồi dưỡng đội ngũ nhân viên nhiệt tình, trung thực, chân thành, mang lại lợi ích và sự hài lòng tối đa cho khách hàng.
          </p>
          <p>
          Đổi mới và phát triển: Vinphone luôn cập nhật và đổi mới sản phẩm, công nghệ cũng như dịch vụ để đáp ứng nhu cầu thay đổi liên tục của thị trường và khách hàng. 
          </p>
          <p>Đồng hành cùng cộng đồng: Vinphone không chỉ tập trung vào phát triển kinh doanh mà còn chú trọng đến các hoạt động xã hội, đóng góp tích cực cho sự phát triển của cộng đồng và xã hội.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16 items-center pb-8">
          {/* Ảnh bên trái */}
          <div className="px-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Định hướng phát triển</h1>
            <p className="text-gray-600 leading-relaxed text-base text-justify">
            Với mục tiêu “Tạo trải nghiệm xuất sắc cho khách hàng”, Vinphone tiếp tục đẩy mạnh chuyển đổi số để ứng dụng vào công tác bán hàng, quản lý và đào tạo nhân sự... theo chiến lược tận tâm phục vụ nhằm gia tăng trải nghiệm khách hàng. Đầu tư mạnh mẽ kinh doanh trực tuyến đa nền tảng, khai thác và ứng dụng công nghệ để thấu hiểu và tiếp cận khách hàng một cách linh hoạt và hiệu quả nhất, không ngừng khẳng định vị thế là một trong những thương hiệu bán lẻ uy tín tại Việt Nam.
            </p>
          </div>
          

          {/* Nội dung bên phải */}
          <div className="flex justify-center">
            <img
              src="https://mcic-vietnam.com.vn/wp-content/uploads/2019/03/mcic-phat-trien-kinh-doanh.jpg"
              alt="Định hướng"
              className="w-full max-w-md h-[300px] object-cover rounded-lg shadow-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;

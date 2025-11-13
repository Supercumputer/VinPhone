import React from "react";
import { Header } from "../../components/client";

const hotTopics = [
  {
    title: "Tin mới",
    count: 2,
    icon: "https://img.icons8.com/ios/50/news.png",
  },
  {
    title: "24h Công nghệ",
    count: 7,
    icon: "https://img.icons8.com/ios/50/news.png",
  },
  {
    title: "Sự kiện",
    count: 1,
    icon: "https://img.icons8.com/ios/50/news.png",
  },
  {
    title: "Thủ thuật hay",
    count: 1,
    icon: "https://img.icons8.com/ios/50/news.png",
  },
  {
    title: "Review sản phẩm",
    count: 4,
    icon: "https://img.icons8.com/ios/50/news.png",
  },
];

const articles = [
  {
    title:
      "Vivo S18 chính thức được xác nhận thời gian ra mắt, tiết lộ thiết kế cực bắt mắt",
    img: "https://file.hstatic.net/200000823693/article/a10_dd70de078db744cda751f38d904b3b4f_grande.jpg",
    date: "03/02/2025",
  },
  {
    title:
      "Trên tay Huawei MatePad Pro 11 2024: Thiết kế mỏng gọn, màn hình 2K, phần mềm được tối ưu...",
    img: "https://file.hstatic.net/200000823693/article/a10_dd70de078db744cda751f38d904b3b4f_grande.jpg",
    date: "03/02/2025",
  },
  {
    title: "Mong chờ gì từ tai nghe AirPods Max 2 ra mắt vào năm sau?",
    img: "https://file.hstatic.net/200000823693/article/a10_dd70de078db744cda751f38d904b3b4f_grande.jpg",
    date: "03/02/2025",
  },
];

function News() {
  return (
    <div className="">
      <div className="rounded-lg max-w-[1200px] mx-auto p-4 mt-2 bg-[#F5F7FD]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {/* Main article */}
          <div className="col-span-1">
            <img
              className="rounded w-full h-[400px] object-cover"
              src="https://file.hstatic.net/200000823693/article/a14_19a8aabcfeea4657aac86f0e4485d9cc.jpg"
              alt="Main article"
            />
            <a href="#">
              <h1 className="text-md font-bold mt-6">
                Đánh giá nhanh JBL Authentics 500: Chiếc loa mang âm hưởng cổ
                điển với tính năng thông minh trong thời hiện đại!
              </h1>
              <p className="text-[#424242]">
                Thiết kế vừa hòa hợp giữa cổ điển và hiện đại. Nằm trong gia
                đình Authentics Series mới của nhà JBL.
              </p>
            </a>
          </div>

          {/* Other articles */}
          <div className="col-span-1">
            <div className="flex mb-4">
              <img
                className="w-[150px] h-[150px]  rounded"
                src="https://file.hstatic.net/200000823693/article/a13_f160749fb0294be1878685b11f07de57_medium.jpg"
                alt="Article"
              />
              <div className="ml-4 w-full">
                <a href="#">
                  <h2 className="text-md font-bold line-clamp-1">
                    Đánh giá nhanh JBL Authentics 500: Chiếc loa mang âm hưởng
                    cổ điển với tính năng thông minh trong thời hiện đại!
                  </h2>
                  <p className="text-[#424242]">
                    Thiết kế vừa hòa hợp giữa cổ điển và hiện đại. Nằm trong gia
                    đình Authentics Series mới của nhà JBL.
                  </p>
                </a>
              </div>
            </div>

            {/* Additional articles */}
            {[...Array(3)].map((_, index) => (
              <div className="flex mb-4" key={index}>
                <img
                  className="w-[150px] h-[150px]  rounded"
                  src="https://file.hstatic.net/200000823693/article/a13_f160749fb0294be1878685b11f07de57_medium.jpg"
                  alt="Article"
                />
                <div className="ml-4 w-full">
                  <a href="#">
                    <h2 className="text-md font-bold line-clamp-1">
                      Đánh giá nhanh JBL Authentics 500: Chiếc loa mang âm hưởng
                      cổ điển với tính năng thông minh trong thời hiện đại!
                    </h2>
                    <p className="text-[#424242]">
                      Thiết kế vừa hòa hợp giữa cổ điển và hiện đại. Nằm trong
                      gia đình Authentics Series mới của nhà JBL.
                    </p>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-lg max-w-[1200px] mx-auto p-4 mt-2 bg-[#F5F7FD]">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <img
            src="https://img.icons8.com/emoji/48/fire.png"
            alt="Hot"
            className="w-6 h-6"
          />
          Chủ đề Hot
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mt-4">
          {hotTopics.map((topic, index) => (
            <div
              key={index}
              className="flex items-center space-x-3 bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition"
            >
              <img src={topic.icon} alt={topic.title} className="w-10 h-10" />
              <div>
                <h3 className="text-md font-semibold">{topic.title}</h3>
                <p className="text-gray-500">{topic.count} bài viết</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-lg max-w-[1200px] mx-auto p-4 mt-2 bg-[#F5F7FD]">
      <h3 className="text-red-600 font-bold text-lg mb-2">24h Công nghệ</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
            <img src={article.img} alt={article.title} className="w-full h-[200px]" />
            <div className="p-4">
              <span className="text-red-600 font-bold text-sm">{article.date}</span>
              <h3 className="text-md font-bold mt-2">{article.title}</h3>
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

export default News;

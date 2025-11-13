import { Card } from "antd";
import {
    EyeOutlined,
  } from "@ant-design/icons";
const CompareProducts = () => {
    const currentProduct = {
        name: "Samsung Galaxy S23",
        image:
          "https://cdn2.fptshop.com.vn/unsafe/384x0/filters:quality(100)/xiaomi_14t_pro_black_1_6d563df835.png",
        price: "22.990.000₫",
        specs: [
          "Màn hình: 6.1 inch AMOLED",
          "Chip: Snapdragon 8 Gen 2",
          "RAM: 8GB",
          "Bộ nhớ: 256GB",
          "Pin: 3900mAh, sạc nhanh 25W",
        ],
      };
    
      const randomProducts = [
        {
          name: "iPhone 14",
          image:
            "https://cdn2.fptshop.com.vn/unsafe/384x0/filters:quality(100)/xiaomi_14t_pro_black_1_6d563df835.png",
          price: "20.990.000₫",
          specs: [
            "Màn hình: 6.1 inch OLED",
            "Chip: Apple A15 Bionic",
            "RAM: 6GB",
            "Bộ nhớ: 128GB",
            "Pin: 3279mAh, sạc nhanh 20W",
          ],
        },
        {
          name: "Xiaomi 13 Pro",
          image:
            "https://cdn2.fptshop.com.vn/unsafe/384x0/filters:quality(100)/xiaomi_14t_pro_black_1_6d563df835.png",
          price: "19.990.000₫",
          specs: [
            "Màn hình: 6.73 inch AMOLED",
            "Chip: Snapdragon 8 Gen 2",
            "RAM: 12GB",
            "Bộ nhớ: 256GB",
            "Pin: 4820mAh, sạc nhanh 120W",
          ],
        },
      ];
    
  return (
    <div className="bg-[#F3F4F6] py-4">
    <div className="max-w-[1200px] mx-auto rounded-lg bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[28px] font-semibold">
          So sánh sản phẩm tương tự
        </h2>
        <p className="text-base font-medium text-blue-600">
          Tìm các sản phẩm khác để so sánh
        </p>
      </div>
      <div className="container mx-auto p-4">
        <div className="grid grid-cols-3 gap-4">
          {/* Sản phẩm đang xem */}
          <Card>
            <img
              alt={currentProduct.name}
              src={currentProduct.image}
              className="max-h-[80px] w-auto object-cover"
            />
            <h3 className="text-base my-2">{currentProduct.name}</h3>
            <p className="font-semibold text-xl pb-2">
              {currentProduct.price}
            </p>
            {currentProduct.specs.map((spec, index) => (
              <p className="mt-2 text-base text-gray-600 border-b pb-2" key={index}>
                {spec}
              </p>
            ))}
            <button className="flex justify-center gap-1 items-center bg-orange-600 text-white p-1 rounded-xl mt-4">
              <EyeOutlined className="text-base" />
              <p className="text-xs">Đang xem</p>
            </button>
          </Card>

          {/* Các sản phẩm ngẫu nhiên */}
          {randomProducts.map((product, index) => (
            <Card key={index}>
              <img
                alt={product.name}
                src={product.image}
                className="max-h-[80px] w-auto object-cover"
              />
              <h3 className="text-base my-2">{product.name}</h3>
              <p className="font-semibold text-xl pb-2">{product.price}</p>
              {product.specs.map((spec, idx) => (
                <p className="mt-2 text-base text-gray-600 border-b pb-2" key={idx}>
                  {spec}
                </p>
              ))}
              <button className="flex justify-center gap-1 items-center bg-red-600 hover:bg-red-700 text-white p-2 rounded-xl mt-4">
                <p className="text-ms font-medium">So sánh chi tiết</p>
              </button>
            </Card>
          ))}
        </div>
      </div>
    </div>

  </div>
  )
}

export default CompareProducts

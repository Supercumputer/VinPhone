import { Button, InputNumber, message, notification } from "antd";
import { useEffect, useState } from "react";
import {
  CheckOutlined,
  GiftOutlined,
  PhoneOutlined,
  StarFilled,
  WarningOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import productApi from "../../api/productApi";
import BtnAddToCart from "./BtnAddToCart";
import { disCountPrice, formatCurrency } from "../../utils/formatCurency";
import { useSelector } from "react-redux";

const ProductBuy = ({
  data,
  defaultProduct,
  setDefaultProduct,
  relatedVariants,
  setRelatedVariants,
  listVariant,
}) => {

  const [releateds, setRelateds] = useState(relatedVariants);

  const { settings } = useSelector((state) => state.setting);

  // Cập nhật releateds mỗi khi relatedVariants thay đổi

  useEffect(() => {
    setRelateds(relatedVariants);
  }, [relatedVariants]);

  const changeVariant = async (id) => {
    try {
      const res = await productApi.getVariantById(id, data.id);

      // console.log("res", res.data);

      if (res && res.success) {
        setDefaultProduct(res.data.defaultVariant);
        setRelatedVariants(res.data.relatedVariants);
      }
    } catch (error) {
      message.error(error.message);
    }
  };

  const handlerChangeVariant = (index, selectedValue, attributeName) => {
    if (index === 0) {
      // Khi chọn biến thể đầu tiên, gọi API để lấy dữ liệu mới
      changeVariant(selectedValue.id);
    } else {
      // Xử lý các biến thể ở giữa hoặc cuối
      const updatedAttributes = defaultProduct.attribute_values.map((item) => ({
        ...item,
        id: item.attribute.name === attributeName ? selectedValue.id : item.id,
        name: item.attribute.name === attributeName ? selectedValue.value : item.name,
      }));

      // Tìm biến thể khớp với các thuộc tính đã chọn
      const matchedVariant = relatedVariants.find((variant) => {
        const variantIds = variant.attribute_values.map((attr) => attr.id);
        const updatedIds = updatedAttributes.map((attr) => attr.id);
        return (
          updatedIds.length === variantIds.length &&
          updatedIds.every((id) => variantIds.includes(id))
        );
      });

      if (matchedVariant) {
        setDefaultProduct(matchedVariant);
      } else {
        // Lọc các biến thể phù hợp dựa trên các thuộc tính đã chọn trước đó
        const prioritizedAttributes = listVariant
          .slice(0, index)
          .map((variant) => {
            const activeAttr = defaultProduct.attribute_values.find(
              (attr) => attr.attribute.name === variant.attribute.name
            );
            return activeAttr ? activeAttr.id : null;
          })
          .filter((id) => id !== null);

        prioritizedAttributes.push(selectedValue.id);

        const matchedVariants = relatedVariants.filter((variant) => {
          const variantIds = variant.attribute_values.map((attr) => attr.id);
          return prioritizedAttributes.every((id) => variantIds.includes(id));
        });

        if (matchedVariants.length > 0) {
          const bestVariant = matchedVariants.reduce((min, current) =>
            parseFloat(current.price) < parseFloat(min.price) ? current : min
          );
          setDefaultProduct(bestVariant);
          setRelateds(matchedVariants); // Cập nhật danh sách biến thể khả dụng
        }
      }
    }
  };

  // Hàm kiểm tra tính khả dụng của một giá trị biến thể
  const isValueAvailable = (index, valueId) => {
    if (index === 0) {
      // Biến thể đầu tiên luôn khả dụng vì nó gọi API
      return true;
    }

    // Lấy các thuộc tính đã chọn trước index hiện tại
    const priorAttributes = listVariant
      .slice(0, index)
      .map((variant) => {
        const activeAttr = defaultProduct.attribute_values.find(
          (attr) => attr.attribute.name === variant.attribute.name
        );
        return activeAttr ? activeAttr.id : null;
      })
      .filter((id) => id !== null);

    // Kiểm tra xem valueId có tồn tại trong các biến thể liên quan không
    return relatedVariants.some((variant) => {
      const variantIds = variant.attribute_values.map((attr) => attr.id);
      return (
        variantIds.includes(valueId) &&
        priorAttributes.every((id) => variantIds.includes(id))
      );
    });
  };

  let priceData = data.type === "simple" ? data : defaultProduct;

  return (
    <div className="container ml-8 col-span-3 mb-5">
      <p className="bg-red-600 text-white w-[180px] rounded-lg text-center text-sm py-1">
        Độc quyền tại Vinphone
      </p>
      <h1 className="text-[28px] font-semibold mt-2">{data?.name}</h1>
      <div className="flex gap-2 mt-1 text-sm text-blue-600">
        <div className="text-black">
          <StarFilled style={{ fontSize: "16px", color: "#fadb14" }} />{" "}
          {Number(data?.rating || 0).toFixed(1)}
        </div> |
        <p>{data?.reviews_count || 0} Đánh giá</p>
        {/* <p>Lượt bán</p> */}
      </div>

      {listVariant?.length > 0 && data?.type === "variable" && defaultProduct
        ? listVariant.map((item, index) => (
          <div
            key={item.attribute.id}
            className="flex gap-2 p-4"
          >
            <p className="text-base font-semibold min-w-32">
              {item.attribute.name}
            </p>
            <div className="flex gap-2 flex-wrap">
              {item.values.map((gb) => {
                const isActive = defaultProduct.attribute_values.some(
                  (attr) => attr.id === gb.id
                );
                const isDisabled = !isValueAvailable(index, gb.id);

                return (
                  <Button
                    key={gb.id}
                    onClick={() =>
                      handlerChangeVariant(index, gb, item.attribute.name)
                    }
                    disabled={isDisabled}
                    className={`relative px-6 py-3 rounded-md border text-md font-medium transition duration-300 overflow-hidden
                      ${isActive
                        ? "border-red-500 text-black font-semibold replaceHover"
                        : "border-gray-300 text-black replaceHover"
                      } 
                      ${!isActive ? "hover:border-gray-500" : ""} 
                      ${isDisabled
                        ? "opacity-50 cursor-not-allowed replaceHoverDisable"
                        : "cursor-pointer"
                      }`}
                  >
                    {isActive && (
                      <span className="absolute top-0 right-0 text-white text-xs border-l-[15px] border-l-transparent border-t-[15px] border-t-red-500"></span>
                    )}
                    {gb.value}
                  </Button>
                );
              })}
            </div>
          </div>
        ))
        : ""}

      <div className="p-4 my-4 border border-yellow-50 rounded-md bg-gradient-to-t from-white to-yellow-100">
        <div className="flex items-center gap-4 text-gray-400 my-4 mx-4">
          <h3 className="text-3xl font-medium text-red-500 leading-none">
            {formatCurrency(
              disCountPrice(
                priceData?.price,
                priceData?.sale_price,
                priceData?.sale_percent
              ) || 0
            )}
          </h3>
          {priceData?.sale_percent ? (
            <div className="flex items-center gap-2">
              <p className="line-through text-xl">
                {formatCurrency(priceData?.price?.toLocaleString())}
              </p>
              <p className="text-red-500 text-sm font-medium">
                -{priceData?.sale_percent}%
              </p>
            </div>
          ) : priceData?.sale_price ? (
            <div className="flex items-center gap-2">
              <p className="line-through text-xl">
                {formatCurrency(priceData?.price?.toLocaleString())}
              </p>
            </div>
          ) : (
            ""
          )}
        </div>
      </div>

      <div className="border border-[#F3F4F6] rounded-lg">
        <h5 className="text-base font-semibold w-full bg-[#F3F4F6] p-4">
          Quà tặng và ưu đãi khác
        </h5>
        <div className="text-sm text p-4">
          <div className="flex gap-2 border-b pb-2">
            <GiftOutlined style={{ fontSize: "24px" }} />
            <p>Tặng phiếu mua hàng khi đăng lý tài khoản</p>
            <Link className="text-blue-600" to="">
              Đăng ký
            </Link>
          </div>
          <div className="flex gap-2 mt-2">
            <CheckOutlined />
            <p>Bảo hàng 24 tháng</p>
          </div>
          <div className="flex gap-2 mt-2">
            <CheckOutlined />
            <p>
              Trả góp 0% lãi suất, MIỄN PHÍ chuyển đổi kỳ hạn 3 - 6 tháng qua
              thẻ tín dụng{" "}
            </p>
          </div>
          <div className="flex gap-2 mt-2">
            <CheckOutlined />
            <p>
              Tặng mã ưu đãi giảm ngay 3% khi mua Máy tính bảng, Đồng hồ thông
              minh, Điện máy{" "}
            </p>
          </div>
          <div className="flex gap-2 mt-2">
            <CheckOutlined />
            <p>
              Tặng thêm quà từ thương hiệu Vinphone cho hóa đơn trên 1 triệu
            </p>
          </div>
        </div>
      </div>
      {(data.type === "variable" && relatedVariants.length <= 0) ? (<div className="p-3 text-yellow-500 text-xl font-medium bg-[#F3F4F6] mt-5"><WarningOutlined /> Sản phẩm đang được cập nhật.</div>) :
        (<div className="grid grid-cols-2 gap-4 mt-8">
          <BtnAddToCart product={data} variant={defaultProduct} />
          <BtnAddToCart product={data} variant={defaultProduct} isByNow={true} />
        </div>)}


      <div className="text-base font-medium flex items-center justify-center gap-2 mt-3">
        <PhoneOutlined className="text-xl text-red-600" />{" "}
        <p>
          Gọi <span className="text-red-600">{settings.phone_store}</span> để được tư vấn mua
          hàng (Miễn phí)
        </p>
      </div>
    </div>
  );
};

export default ProductBuy;
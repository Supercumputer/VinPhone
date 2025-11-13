import {
  HeartOutlined,
  HeartFilled,
  ShoppingCartOutlined,
  EyeOutlined,
} from "@ant-design/icons";

import { gitCompareOutline } from "ionicons/icons";
import { IonIcon } from "@ionic/react";
import { Button, Rate } from "antd";
import { formatCurrency } from "../../utils/formatCurency";
import { Link } from "react-router-dom";
import FavoriteProduct from "./FavoriteProduct";
import Rating from "react-star-ratings";

function ProductItem({ product }) {
  const isNewProduct = (() => {
    const createdDate = new Date(product.created_at);
    const currentDate = new Date();
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(currentDate.getMonth() - 1);
    return createdDate >= threeMonthsAgo;
  })();

  const salePercent = product.sale_percent;
  const hasVariants = product?.product_variants?.length > 0;

  return (
    <div className="relative border rounded-lg p-4 bg-white shadow-md">
      {/* {product.sale_percent && (
        <p className="bg-[#FF6D00] z-10 absolute top-2 -left-2 px-3 py-1 rounded-e text-[#fff] text-[12px] font-semibold before:absolute before:-bottom-[7px] before:left-0 before:content-[''] before:border-l-[7px] before:border-t-[7px] before:border-l-transparent before:border-t-[#212120] ">
          -{product.sale_percent}%
        </p>
      )} */}
      {product?.created_at && isNewProduct ? (
        <p className="bg-[#E01020] w-[50px] z-10 absolute text-center top-0 right-2 px-2 py-2 text-[#fff] text-[12px] font-semibold before:absolute before:-bottom-2 before:left-0 before:right-0 before:content-[''] before:border-l-[25px] before:border-r-[25px] before:border-t-8 before:border-l-transparent before:border-r-transparent before:border-t-[#E01020]">
          Mới
        </p>
      ) : null}
      <Link to={`/product/${product.slug}`}>
        <div className="relative h-52 overflow-hidden">
          <img
            src={product.img_path}
            alt={product.name}
            className="h-full mx-auto object-cover rounded-md transition-transform duration-300 ease-in-out hover:scale-110"
          />
        </div>
      </Link>

      <Link to={`/product/${product.slug}`} className="block my-2">
        <h3
          className="text-base font-medium text-gray-700 line-clamp-2 overflow-hidden text-ellipsis hover:font-semibold transition-colors"
          style={{ minHeight: "3rem" }} // Đặt chiều cao tối thiểu tương ứng 2 dòng
        >
          {product.name}
        </h3>
      </Link>

      {hasVariants ? (
        <div className="flex items-center gap-1 text-red-500 font-semibold text-base mt-auto">
          <span>{formatCurrency(product.min_price)}</span>
          {product.max_price && product.min_price !== product.max_price && (
            <>
              <span>-</span>
              <span>{formatCurrency(product.max_price)}</span>
            </>
          )}
        </div>
      ) : product.type === "simple" && product.price != null ? (
        <div className="flex gap-2 items-center mt-auto">
          {product.sale_price || product.sale_percent ? (
            <>
              <span className="text-red-500 font-semibold text-base">
                {formatCurrency(
                  product.sale_price
                    ? product.sale_price
                    : product.price * (1 - salePercent / 100)
                )}
              </span>
              <span className="text-gray-400 line-through text-sm">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-red-500 font-semibold text-base">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
      ) : null}

      <div className="flex items-center justify-between my-3">
        <div className="flex items-center gap-2">
          <Rating
            rating={parseFloat(
              (Number(product?.reviews_avg_rating) || 0).toFixed(1)
            )}
            starRatedColor="#FADB14"
            starHoverColor="#FADB14"
            starDimension="18px"
            starSpacing="2px"
            numberOfStars={5}
            name="rating"
          />
          <span className="text-sm text-gray-600">
            (
            {parseFloat(
              (Number(product?.reviews_avg_rating) || 0).toFixed(1)
            ) || 0}
            )
          </span>
        </div>
        <div className="flex items-center gap-1 text-gray-600">
          <EyeOutlined className="text-base" />
          <span className="text-sm">{product?.views || 0}</span>
        </div>
      </div>

      <p className="text-xs font-normal text-gray-400 line-clamp-4 transition-colors my-2 text-justify px-1 border rounded-md">
        {product.short_description}
      </p>

      <div className="flex justify-end items-center gap-2 mt-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Yêu thích</span>
          <FavoriteProduct
            productId={product?.id ?? null}
            isFavoriteInit={product?.is_favorite || false}
          />
        </div>
      </div>
    </div>
  );
}

export default ProductItem;

import { Image } from "antd";
import React from "react";
import { data, Link } from "react-router-dom";
import { disCountPrice, formatCurrency } from "../../utils/formatCurency";
const SearchItem = ({ item }) => {

    return (
        <Link to={`/product/${item.slug}`} className="block">
            <div className="flex items-center border-b py-3 cursor-pointer">
                <Image
                    src={item?.img_path}
                    preview={false}
                    alt=""
                    width={60}
                    height={60}
                    className="object-cover rounded-md hover:scale-105 transition-transform duration-300" />

                {/* Thông tin sản phẩm */}
                <div className="ml-4 flex flex-col">
                    <h2 className="text-sm font-semibold">{item?.name}</h2>
                    {
                        item?.type === "simple" ?
                            <div>
                                {
                                    item.sale_price || item.sale_percent ?
                                        <div className="flex items-center">
                                            <span className="text-red-600 text-md font-bold line-clamp-2">{formatCurrency(disCountPrice(item?.price, item.sale_price, item.sale_percent))}</span>
                                            <span className="text-gray-500 line-through text-sm ml-2">{formatCurrency(item?.price)}</span>
                                        </div> :
                                        <span className="text-red-600 text-md font-bold">{formatCurrency(item?.price)}</span> // <span className="text-red-600 text-md font-bold">{item?.price}</span>
                                }
                            </div> :
                            <div>
                                {
                                    item?.min_price == item?.max_price ? <span className="text-red-600 text-md font-bold">{formatCurrency(item?.min_price)}</span> : <span className="text-red-600 text-md font-bold">{formatCurrency(item?.min_price)} - {formatCurrency(item?.max_price)}</span>
                                }

                            </div>
                    }
                </div>
            </div>
        </Link>
    );
};

export default SearchItem;

import { disCountPrice, formatCurrency } from "../../utils/formatCurency";
import { Link } from "react-router-dom";

function ProductItemSale({ product }) {

    let sale_price = product.discount_type === "fixed" ? product.discount_value : null;
    let sale_percent = product.discount_type === "percent" ? product.discount_value : null;

    let minProduct = (product.product_variants && product.product_variants.length > 0) ? product.product_variants.reduce((minItem, currentItem) => {
        const minPrice = parseFloat(minItem.price);
        const currentPrice = parseFloat(currentItem.price);
        return currentPrice < minPrice ? currentItem : minItem;
    }, product.product_variants[0]) : product;

    let newPrice = disCountPrice(minProduct?.price, sale_price, sale_percent)

    return (
        <div className="relative border rounded-lg p-4 bg-white shadow-md">
            {/* {product.sale_percent && (
        <p className="bg-[#FF6D00] z-10 absolute top-2 -left-2 px-3 py-1 rounded-e text-[#fff] text-[12px] font-semibold before:absolute before:-bottom-[7px] before:left-0 before:content-[''] before:border-l-[7px] before:border-t-[7px] before:border-l-transparent before:border-t-[#212120] ">
          -{product.sale_percent}%
        </p>
      )} */}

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

            <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 line-through">
                        {formatCurrency(minProduct?.price)}
                    </span>
                    <span className="text-md font-semibold text-red-600">
                        {formatCurrency(newPrice)}
                    </span>
                </div>
            </div>

            {(product.product_variants && product.product_variants.length > 0) && (
                <div className="flex flex-wrap gap-1 mt-2">
                    {minProduct.attributes.map((attr, index) => (
                        <span
                            key={index}
                            className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-sm"
                        >
                            {attr.name}
                        </span>
                    ))}
                </div>
            )}

        </div>
    );
}

export default ProductItemSale;

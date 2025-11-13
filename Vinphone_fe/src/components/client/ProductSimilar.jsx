import { useEffect, useState } from "react";
import productApi from "../../api/productApi";
import ProductSwiper from "./ProductSwiper"

const ProductSimilar = ({ brand, id }) => {

    const [products, setProducts] = useState([]);

    const fetchProducts = async (filterValues) => {

        try {

            let res = await productApi.getProductFilter({ params: filterValues });

            if (res && res.success) {

                let newList = res.data.products.filter((item) => {
                    return item.id !== id
                })

                setProducts(newList);
            }

        } catch (error) {
            message.error("Đã xảy ra lỗi, vui lòng thử lại sau");
        }
    };

    useEffect(() => {
        fetchProducts({ brand: brand, pageSize: 30, page: 1 });
    }, [brand])


    return (
        <div className="max-w-[1200px] mx-auto pb-4">
            <h2 className="text-2xl font-semibold py-4">Sản phẩm cùng hãng</h2>
            <ProductSwiper products={products} />
        </div>
    )
}

export default ProductSimilar

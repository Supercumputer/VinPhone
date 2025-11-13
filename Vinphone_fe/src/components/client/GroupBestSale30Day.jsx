import { useEffect, useState } from 'react';
import { Button } from 'antd';
import { FireOutlined } from '@ant-design/icons';
import ProductSwiper from './ProductSwiper';
import categoryApi from '../../api/categoryApi';
import productApi from '../../api/productApi';
import CategorySwiper from './CategorySwiper'; // Import component mới
function GroupBestSale30Day({ productSpecial, grid, priview, title }) {

    let [category, setCategory] = useState([])
    let [categoryActive, setCategoryActive] = useState({})
    const [products, setProducts] = useState([]);

    useEffect(() => {
        (async () => {
            let res = await categoryApi.getParentCategories()

            if (res) {
                setCategory(res.data)
            }

        })()
    }, [])

    const fetchProducts = async (filterValues) => {

        try {

            let res = await productApi.productSaleIn30Days({ params: filterValues });

            if (res && res.success) {
                console.log("res", res);

                setProducts(res.data.products);
            }

        } catch (error) {
            message.error("Đã xảy ra lỗi, vui lòng thử lại sau");
        }
    };

    useEffect(() => {
        fetchProducts({ page: 1, pageSize: 8, category: categoryActive.slug || "" });
    }, [categoryActive])

    console.log("Products", products);

    return (
        <div className={`p-4 rounded-md shadow-md mb-4 ${productSpecial ? 'bg-red-500' : 'bg-white'}`}>
            <div className={`rounded-md flex items-center justify-between ${productSpecial ? 'text-white py-4' : 'text-black py-2'}`}>
                {
                    productSpecial ? (<><h1 className="text-4xl font-bold"><FireOutlined /> HOT SALE CUỐI TUẦN</h1>
                        <p>Kết thúc sau: <span className="font-semibold">01 : 01 : 21 : 48</span></p> </>) : (<h1 className="text-2xl font-bold">{title}</h1>)
                }

                <CategorySwiper
                    category={category}
                    categoryActive={categoryActive}
                    setCategoryActive={setCategoryActive}
                />
            </div>

            <div className="mt-6 gap-4">
                <ProductSwiper products={products} grid={grid} priview={priview} />
            </div>
        </div>
    );
}

export default GroupBestSale30Day;

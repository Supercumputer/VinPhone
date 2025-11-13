import React, { useState } from 'react'
import { LoadingOutlined, ShoppingCartOutlined } from '@ant-design/icons'
import { Button, message, Spin } from 'antd';
import cartApi from '../../api/cartApi';
import { useDispatch, useSelector } from 'react-redux';
import { setCartsByNow, setIsChangCart } from '../../redux/carts';
import { useNavigate } from 'react-router-dom';
function BtnAddToCart({ product, variant, isByNow = false }) {

    const { isAuthenticated, account } = useSelector(state => state.auth);

    const [loading, setLoading] = useState(false);

    const disPatch = useDispatch();

    const navigate = useNavigate();

    const addToCartBackEnd = async () => {
        try {

            let res = await cartApi.addToCart({
                product_id: product?.id,
                product_variant_id: variant?.id,
                user_id: account?.user?.id,
            });

            if (res && !res.success) {
                message.success('Thêm vào giỏ hàng thất bại!');
            } else {
                disPatch(setIsChangCart());
            }

        } catch (error) {
            message.error('Có lỗi xảy ra, vui lòng thử lại sau!');
        }
    }

    const handleAddToCart = async () => {

        if(loading) return;

        let isSimple = product.type === 'simple' ? product.stock === 0 : variant.stock === 0;

        if (isSimple) {
            message.error('Sản phẩm đã hết hàng!');
            return;
        }

        if (isAuthenticated) {

            addToCartBackEnd()

        } else {

            let isSimple = product.type === 'simple';

            let variantId = isSimple ? null : variant.id;

            if (isSimple && product.stock === 0 || !isSimple && variant.stock === 0) {
                return
            }

            let carts = JSON.parse(localStorage.getItem('carts')) || [];

            let existIndex = carts.findIndex(item => item.product_id === product.id && item.product_variant_id === variantId);

            if (existIndex !== -1) {

                carts[existIndex].quantity += 1;

            } else {

                carts.push({
                    product_id: product.id,
                    quantity: 1,
                    product_variant_id: variantId
                });

            }

            localStorage.setItem('carts', JSON.stringify(carts));

            disPatch(setIsChangCart());
        }

        if (isByNow) {
            setLoading(true);
            disPatch(setCartsByNow({
                product_id: product.id,
                product_variant_id: variant?.id || null,
            }))

            setTimeout(() => {
                setLoading(false);
                navigate('/cart');
            }, 2000)

        }else{
            message.success('Thêm vào giỏ hàng thành công!');
        }
    }

    return (
        <>
            {isByNow ? <button
                onClick={handleAddToCart}
                className="bg-red-600 rounded-md text-white hover:bg-red-700"
            >
                {loading && <Spin indicator={<LoadingOutlined spin style={{ fontSize: 25, color: 'white' }} />} />}
                <p className="text- font-semibold px-6">Mua ngay</p>
            </button> :
                <button
                    onClick={handleAddToCart}
                    className="relative overflow-hidden rounded-md border-2 border-[#E70505] group cursor-pointer transition-all duration-500 flex items-center justify-center gap-2 px-5 py-3"
                >
                    {/* Background trượt */}
                    <span className="absolute inset-0 bg-[#E70505] w-0 group-hover:w-full transition-all duration-500 ease-in-out z-0"></span>

                    {/* Nội dung nút */}
                    <div className="flex flex-col items-center gap-2 text-[#000] group-hover:text-white z-10 transition-colors duration-500 ease-in-out">
                        <ShoppingCartOutlined className="text-xl" />
                        <p className="text-base font-medium">Thêm vào giỏ hàng</p>
                    </div>

                </button>
            }
        </>
    )
}

export default BtnAddToCart;

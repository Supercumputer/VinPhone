import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Confetti from 'react-confetti';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingSpiner } from '../../components/shared';
import cartsApi from '../../api/cartApi';
import orderApi from '../../api/orderApi';
import { setcarts, setcartsSelect, setIsChangCart } from '../../redux/carts';

function ThankYou() {

    const user = JSON.parse(localStorage.getItem("user")) || null;

    // const { isAuthenticated, account } = useSelector((state) => state.auth);

    const { cartsSelect } = useSelector((state) => state.carts);

    console.log("cartsSelect", cartsSelect);

    let newCarts = cartsSelect.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        product_variant_id: item.product_variant_id
    }))

    const [searchParams] = useSearchParams();
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const orderId = searchParams.get("orderId");
    const status = searchParams.get("paymentStatus");
    const type = searchParams.get("type");
    const [emailSent, setEmailSent] = useState(false);

    const isSuccess = status === '00';

    useEffect(() => {

        setLoading(true);

        if (isSuccess) {

            (async () => {

                if (user && user?.id) {

                    await cartsApi.clearAllCartSelect({
                        user_id: user?.id,
                        products: cartsSelect
                    });

                } else {

                    let carts = JSON.parse(localStorage.getItem("carts")) || [];

                    const cartNews = carts.filter(cart => {
                        return !cartsSelect.some(product => {
                            // Nếu product_variant_id là null thì chỉ so sánh product_id
                            if (product.product_variant_id === null) {
                                return product.product_id === cart.product_id;
                            }
                            // Ngược lại so sánh cả product_id và product_variant_id
                            return product.product_id === cart.product_id && product.product_variant_id === cart.product_variant_id;
                        });
                    });

                    localStorage.setItem("carts", JSON.stringify(cartNews));

                    if (orderId) {
                        await orderApi.sendOrderEmail(orderId);
                        console.log('Đã gửi email xác nhận đơn hàng');
                    }

                }

                dispatch(setcartsSelect([]))

                dispatch(setIsChangCart());

                setLoading(false);

            })()

        } else {

            if (cartsSelect.length > 0) {
                (async () => {
                    await cartsApi.updateIncreaseStockProduct(newCarts);
                })()

                dispatch(setcartsSelect([]))
            }

            setLoading(false);

        }

    }, []);

    return (
        <div className="bg-gray-50 min-h-screen">
            {loading ? <div className="h-screen w-screen flex justify-center items-center">
                <LoadingSpiner aria-label="Center-aligned spinner example" size="xl" />
            </div> :
                <div>
                    {isSuccess && <Confetti />}
                    <div className="flex items-center justify-center min-h-screen bg-gray-100">
                        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
                            <div className={`text-6xl mb-4 ${isSuccess ? 'text-green-500' : 'text-red-500'}`}>
                                {isSuccess ?
                                    <i className="fa-solid fa-circle-check"></i>
                                    :
                                    <i className="fa-solid fa-circle-xmark"></i>
                                }
                            </div>

                            <h1 className={`text-3xl font-bold mb-4 ${isSuccess ? 'text-gray-800' : 'text-red-600'}`}>
                                {type === 'COD' ? (isSuccess ? 'Đặt hàng thành công' : 'Đặt hàng thất bại') : (isSuccess ? 'Thanh toán thành công!' : 'Thanh toán thất bại!')}
                            </h1>

                            <p className="text-lg mb-4 text-gray-700">
                                Mã đơn hàng của bạn là: <span className="font-bold text-gray-900">{orderId}</span>
                            </p>

                            <p className={`text-md mb-6 ${isSuccess ? 'text-gray-600' : 'text-red-500'}`}>

                                {isSuccess ? (user && user?.user?.id ? 'Thông tin chi tiết về đơn hàng của bạn sẽ được gửi về email của bạn.' : 'Vui lòng kiểm tra email và bấm xác nhận đơn hàng của bạn')
                                    :
                                    'Vui lòng kiểm tra lại thông tin thanh toán của bạn hoặc thử lại sau.'
                                }

                            </p>

                            <p className={`text-lg mb-8 ${isSuccess ? 'text-gray-600' : 'text-red-600'}`}>
                                {isSuccess ? 'Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi.' : 'Chúng tôi rất tiếc về sự bất tiện này.'}
                            </p>

                            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                                <Link
                                    className={`px-4 py-2 ${isSuccess ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white font-semibold rounded-lg transition duration-300`}
                                    to={'/search-order?tracking_number=' + orderId}
                                >
                                    {isSuccess ? 'Tra cứu đơn hàng' : 'Quay lại trang chủ'}
                                </Link>
                                {isSuccess && (
                                    <Link
                                        className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition duration-300"
                                        to="/"
                                    >
                                        Quay lại trang chủ
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            }
        </div>
    );
}

export default ThankYou;

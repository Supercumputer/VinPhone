import { Button, message } from "antd";
import { useState, useEffect } from "react";
import cartApi from "../../api/cartApi";
import { useDebounce } from "../../hooks/shared";
import { useDispatch, useSelector } from "react-redux";
import { setIsChangCart } from "../../redux/carts";

function BtnQuantity({ item, onQuantityChange }) {

    const stock = item.productVariant ? item.productVariant.stock : item.product.stock;

    const { isAuthenticated, account } = useSelector((state) => state.auth);

    const [quantity, setQuantity] = useState(item.quantity);

    const dispatch = useDispatch();

    useEffect(() => {
        setQuantity(item.quantity);
    }, [item.quantity]);

    // 🕰️ Sử dụng debounce để tránh gọi API liên tục
    const debouncedQuantity = useDebounce(quantity, 300);

    // 🆙 Cập nhật số lượng sau khi debounce xong
    useEffect(() => {
        if (debouncedQuantity !== item.quantity) {
            if (isAuthenticated) {
                updateQuantityOnServer(debouncedQuantity);
            } else {
                updateQuantityOnLocalStorage(debouncedQuantity);
            }
            onQuantityChange(item, debouncedQuantity);
        }

    }, [debouncedQuantity]);

    // 🔄 Hàm cập nhật số lượng lên server
    const updateQuantityOnServer = async (newQuantity) => {
        try {
            let res = await cartApi.updateQuantity({
                product_id: item.product?.id,
                product_variant_id: item.productVariant?.id,
                user_id: account?.user?.id,
                quantity: newQuantity
            });

            if (res && !res.success) {
                message.error("Cập nhật số lượng thất bại!");
            } else {
                dispatch(setIsChangCart());
            }
        } catch (error) {
            message.error("Có lỗi xảy ra, vui lòng thử lại sau!");
        }
    };

    // 🗄️ Hàm cập nhật số lượng trên Local Storage
    const updateQuantityOnLocalStorage = (newQuantity) => {
        let carts = JSON.parse(localStorage.getItem("carts")) || [];

        let existIndex = carts.findIndex(cart =>
            cart.product_id == item.product_id
            && cart.product_variant_id == item.product_variant_id
        );

        console.log(existIndex, "existIndex", item);

        if (existIndex !== -1) {
            carts[existIndex].quantity = newQuantity;
            localStorage.setItem("carts", JSON.stringify(carts));
        }

        dispatch(setIsChangCart());

    };

    // 🔼🔽 Xử lý tăng/giảm số lượng
    const handleQuantityChange = (type) => {

        if(quantity === stock && type === "increase") return;
        
        setQuantity((prevQuantity) => {
            if (type === "increase") return prevQuantity + 1;
            if (type === "decrease" && prevQuantity > 1) return prevQuantity - 1;
            return prevQuantity;
        });
    };

    return (
        <div className="flex items-center gap-2">
            <Button size="small" onClick={() => handleQuantityChange("decrease")}>-</Button>
            <span>{quantity}</span>
            <Button size="small" onClick={() => handleQuantityChange("increase")}>+</Button>
        </div>
    );
}

export default BtnQuantity;

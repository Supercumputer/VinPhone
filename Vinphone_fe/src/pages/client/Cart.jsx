import { useEffect, useState, useMemo } from "react";
import { Input, Button, Divider, Image, message, Empty } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { setcarts, setCartsByNow } from "../../redux/carts";
import { disCountPrice, formatCurrency } from "../../utils/formatCurency";
import { BtnQuantity } from "../../components/client";
import { setIsChangCart, setcartsSelect } from "../../redux/carts";
import cartApi from "../../api/cartApi";
import { Link, useNavigate } from "react-router-dom";
import orderApi from "../../api/orderApi";

export const Cart = () => {
  const { carts, cartsSelect, cartsByNow } = useSelector((state) => state.carts);

  const { isAuthenticated, account } = useSelector((state) => state.auth);

  const dispatch = useDispatch();

  const navigate = useNavigate();

  const [selectedProducts, setSelectedProducts] = useState([]);

  // 🛒 Tính tổng tiền trước giảm giá (useMemo để tối ưu performance)
  const totalBeforeDiscount = useMemo(() => {
    return cartsSelect.reduce((total, item) => {
      const price = item.product.type === "simple"
        ? disCountPrice(item.product.price, item.product.sale_price, item.product.sale_percent)
        : disCountPrice(item.productVariant.price, item.productVariant.sale_price, item.productVariant.sale_percent);

      return total + price * item.quantity;
    }, 0);
  }, [cartsSelect]);

  const handlerDeleteCartBack = async (body) => {
    try {
      let res = await cartApi.removeFromCart(body);

      if (res && !res.success) {
        message.success("Xóa sản phẩm thất bại!");
      }
    } catch (error) {
      message.error("Có lỗi xảy ra, vui lòng thử lại sau!");
    }
  }

  useEffect(() => {
    if (cartsByNow && Object.keys(cartsByNow).length > 0) {

      const newCart = carts.filter(cart => {
        if (cartsByNow.product_variant_id === null) {
          return cart.product_id == cartsByNow.product_id;
        }
        return (cart.product_id === cartsByNow.product_id && cart.product_variant_id === cartsByNow.product_variant_id);
      });

      setSelectedProducts(newCart);

      dispatch(setCartsByNow({}))

    }
  }, [cartsByNow])

  const handleQuantityChange = (item, newQuantity) => {
    setSelectedProducts((prevSelected) => {
      return prevSelected.map((product) => {
        if (
          product.product_id === item.product.id &&
          product.product_variant_id === (item.productVariant?.id ?? null)
        ) {
          return { ...product, quantity: newQuantity };
        }
        return product;
      });
    });
  };

  const handlerDeleteCartSelectBack = async (body) => {
    try {

      let res = await cartApi.clearAllCartSelect(body);

      if (res && !res.success) {
        message.success("Xóa sản phẩm thất bại!");
      }

    } catch (error) {
      message.error("Có lỗi xảy ra, vui lòng thử lại sau!");
    }
  }

  // ❌ Xóa sản phẩm
  const handleDelete = async (item) => {

    if (isAuthenticated) {

      await handlerDeleteCartBack({
        product_id: item.product_id,
        product_variant_id: item.product_variant_id,
        user_id: account?.user?.id
      })

    } else {

      const cartLocal = JSON.parse(localStorage.getItem("carts")) || [];

      // Nếu product_variant_id là null, chỉ so sánh product_id
      const newCart = cartLocal.filter(cart => {
        if (item.product_variant_id === null) {
          return cart.product_id !== item.product_id;
        }
        return !(cart.product_id === item.product_id && cart.product_variant_id === item.product_variant_id);
      });

      localStorage.setItem("carts", JSON.stringify(newCart));

    }

    setSelectedProducts((prevSelected) =>
      prevSelected.filter(
        (product) =>
          !(
            product.product_id === item.product_id &&
            product.product_variant_id === item.product_variant_id
          )
      )
    );

    dispatch(setIsChangCart());

  };

  useEffect(() => {
    dispatch(setcartsSelect(selectedProducts));
  }, [selectedProducts]);

  // 🗑️ Xóa tất cả sản phẩm đã chọn
  const handleDeleteSelected = async () => {

    if (isAuthenticated) {

      await handlerDeleteCartSelectBack({
        user_id: account?.user?.id,
        products: [
          ...selectedProducts
        ]
      })

    } else {
      let carts = JSON.parse(localStorage.getItem("carts")) || [];

      const newCart = carts.filter(cart => {
        return !selectedProducts.some(product => {
          // Nếu product_variant_id là null thì chỉ so sánh product_id
          if (product.product_variant_id === null) {
            return product.product_id === cart.product_id;
          }
          // Ngược lại so sánh cả product_id và product_variant_id
          return product.product_id === cart.product_id && product.product_variant_id === cart.product_variant_id;
        });
      });

      localStorage.setItem("carts", JSON.stringify(newCart));

    }

    setSelectedProducts([]);

    dispatch(setIsChangCart());

  };

  // ✅ Chọn/bỏ chọn sản phẩm
  const handleSelectProduct = (item) => {
    setSelectedProducts((prevSelected) => {
      const isSelected = prevSelected.some(
        (product) => product.product_id === item.product.id && product.product_variant_id === (item.productVariant?.id ?? null)
      );

      if (isSelected) {
        return prevSelected.filter(
          (product) => product.product_id !== item.product.id || product.product_variant_id !== (item.productVariant?.id ?? null)
        );
      } else {
        // return [...prevSelected, {
        //   product_id: item.product.id,
        //   product_variant_id: item.productVariant?.id ?? null
        // }];
        return [...prevSelected, item];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === carts.length) {
      setSelectedProducts([]);
    } else {
      // setSelectedProducts(
      //   carts.map((item) => ({
      //     product_id: item.product.id,
      //     product_variant_id: item.productVariant?.id ?? null
      //   }))
      // );
      setSelectedProducts(carts);
    }
  };

  const handlerRedirectCheckout = async () => {

    console.log("CartsSelect", cartsSelect);

    if (cartsSelect.length === 0) return message.error("Vui lòng chọn sản phẩm!");

    let check = cartsSelect.some(item => item.quantity === 0);

    if (check) {
      message.error("Số lượng sản phẩm phải lớn hơn 0!");
      return;
    }

    let res = await cartApi.checkCart(cartsSelect)

    if (!res.success) {
      setcartsSelect([]);
      dispatch(setcartsSelect([]));
      dispatch(setIsChangCart());
      message.error(res.message);
      return;
    }

    navigate("/checkout");

  }

  useEffect(() => {
    dispatch(setIsChangCart());
  }, []);

  return (
    <div className="w-full h-full bg-gray-100">
      <div className="max-w-[1200px] mx-auto grid grid-cols-6 my-6 gap-6">
        <div className="col-span-4">
          {/* 🏷️ Chọn tất cả */}
          <div className="flex items-center justify-between px-4 bg-white mb-4 py-4 rounded-lg">
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={selectedProducts.length === carts.length} onChange={handleSelectAll} />
              <p className="text-sm font-medium">Chọn tất cả</p>
            </div>
            <button type="danger" onClick={handleDeleteSelected}>
              <DeleteOutlined className="text-xl font-semibold text-gray-500" />
            </button>
          </div>

          {/* 🛒 Danh sách sản phẩm */}
          <div className="bg-white py-4 rounded-lg">
            <table className="w-full table-auto border-collapse">
              <thead className="border-b">
                <tr>
                  <th className="px-4 py-2"></th>
                  <th className="px-4 py-2">Ảnh</th>
                  <th className="px-4 py-2">Sản phẩm</th>
                  <th className="px-4 py-2">Giá</th>
                  <th className="px-4 py-2">Số lượng</th>
                  <th className="px-4 py-2">Tổng</th>
                  <th className="px-4 py-2">Xóa</th>
                </tr>
              </thead>
              <tbody>
                {carts && carts.length > 0 ? carts?.map((item, index) => {
                  const price = item.product.type === "simple"
                    ? disCountPrice(item.product.price, item.product.sale_price, item.product.sale_percent)
                    : disCountPrice(item.productVariant.price, item.productVariant.sale_price, item.productVariant.sale_percent);

                  const isOutOfStock =
                    item.product.type === "simple"
                      ? item.product.stock <= 0
                      : item.productVariant.stock <= 0;

                  return (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2">
                        <input
                          type="checkbox"
                          checked={selectedProducts.some(
                            (product) => product.product_id === item.product.id && product.product_variant_id === (item.productVariant?.id ?? null)
                          )}
                          onChange={() => handleSelectProduct(item)}
                        />

                      </td>
                      <td className="px-4 py-2">
                        <Image src={item.product.img_path} width={50} height={50} alt="Product" className="object-cover" />
                      </td>
                      <td className="px-4 text-base font-medium">
                        <Link to={`/product/${item.product.slug}`} className="text-sm font-medium">{item.product.name}</Link>
                        {item.product.type === "variable" && (
                          <p className="text-sm font-medium text-gray-500 mt-2">
                            {item.productVariant.attribute_values.map((attr) => attr.name).join(", ")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-2 text-sm font-medium text-red-600">{formatCurrency(price)}</td>
                      <td className="px-4 py-2">
                        {isOutOfStock ? <span className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-tr-lg rounded-bl-lg">Hết hàng</span> : <BtnQuantity item={item} onQuantityChange={handleQuantityChange} />}

                      </td>
                      <td className="px-4 py-2 text-sm font-medium text-red-600">{formatCurrency(price * item.quantity)}</td>
                      <td className="px-4 py-2 text-right">
                        <Button type="danger" size="small" onClick={() => handleDelete(item)}>
                          <DeleteOutlined className="text-xl font-semibold text-gray-500" />
                        </Button>
                      </td>
                    </tr>
                  );
                }) : <td colSpan={7} className="p-5"><Empty /></td>}
              </tbody>
            </table>
          </div>
        </div>

        {/* 💰 Thông tin thanh toán */}
        <div className="col-span-2 bg-white p-4 rounded-lg">

          <div className="flex-1 border p-3 rounded-md mt-3">
            <h1 className="py-3 border-b text-xl font-medium">Thông tin đơn hàng</h1>

            <div className="flex justify-between py-5 items-center border-b">
              <span className="font-semibold">Tổng tiền:</span>
              <span className="font-semibold text-red-500 text-2xl">{formatCurrency(totalBeforeDiscount)}</span>
            </div>

            <ul className="list-disc px-4 py-5">
              <li>Phí vận chuyển sẽ được tính ở trang thanh toán.</li>
              <li>Bạn cũng có thể nhập mã giảm giá ở trang thanh toán.</li>
            </ul>

          </div>

          <button className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg" onClick={handlerRedirectCheckout}>Thanh toán</button>
        </div>
      </div>
    </div>
  );
};


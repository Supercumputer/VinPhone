import {
    Form,
    Input,
    Select,
    Button,
    Radio,
    InputNumber,
    Space,
    Divider,
    Typography,
    Row,
    Col,
    Image,
    message,
    Modal,
    Spin,
} from "antd";
import { DeleteOutlined, LoadingOutlined } from "@ant-design/icons";
import AddressSelector from "../../components/shared/AddressSelector.";
import { useEffect, useMemo, useState } from "react";
import { cod, vnp, momo } from "../../assets/images";
import { useDispatch, useSelector } from "react-redux";
import { disCountPrice, formatCurrency } from "../../utils/formatCurency";
import voucherApi from "../../api/voucherApi";
import { useNavigate } from "react-router-dom";
import orderApi from "../../api/orderApi";
import paymentApi from "../../api/paymentApi";
import AddressList from "../../components/client/address/AddressList";
import OTPInput from "../../components/client/OPTInput";
import authApi from "../../api/authApi";
const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;

export default function CheckoutPage() {
    const [form] = Form.useForm();
    const dispatch = useDispatch();
    const [voucher, setVoucher] = useState("");
    const [voucherInfo, setVoucherInfo] = useState(null);
    const navigate = useNavigate();
    const { cartsSelect } = useSelector((state) => state.carts);
    const { isAuthenticated, account } = useSelector((state) => state.auth);
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState("cod");
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);

    const [otpModalVisible, setOtpModalVisible] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [otp, setOtp] = useState("");
    const [orderData, setOrderData] = useState(null);

    const [isAddressFormSubmitting, setIsAddressFormSubmitting] = useState(false);

    // Gửi OTP
    const sendOtp = async (email) => {
        try {
            await authApi.sendOtp({
                email: email,
                action: "verify_order",
            });
            message.success("Vui lòng kiểm tra email để nhập mã OTP");
        } catch (error) {
            message.error(error.response?.data?.message || "Gửi OTP thất bại");
            throw error;
        }
    };
    // Xác thực OTP
    const handleVerifyOtp = async () => {
        try {
            setOtpLoading(true);
            // 1. Xác thực OTP trước
            await authApi.verifyOtp({
                email: form.getFieldValue("email"),
                code: otp,
            });

            // 2. Tạo đơn hàng sau khi xác thực thành công
            const res = await orderApi.createOrder(orderData);

            // 3. Xử lý thanh toán tùy theo phương thức
            await handleOrderSuccess(res, orderData.payment_method);

            // 4. Chuyển hướng và đóng modal
            setOtpModalVisible(false);
        } catch (error) {
            message.error(error.response?.data?.message || "Xác thực thất bại");
        } finally {
            setOtpLoading(false);
        }
    };

    // Lấy địa chỉ mặc định khi đã đăng nhập
    useEffect(() => {
        if (isAuthenticated && account?.addresses?.length > 0) {
            const defaultAddress =
                account.addresses.find((addr) => addr.is_default) ||
                account.addresses[0];
            setSelectedAddress(defaultAddress);

            // Set giá trị địa chỉ vào form
            form.setFieldsValue({
                address: defaultAddress.street,
                province: defaultAddress.province_id,
                district: defaultAddress.district_id,
                ward: defaultAddress.ward_id,
            });
            setThx(`${defaultAddress.street}, ${defaultAddress.full_address}`);
        }
    }, [isAuthenticated, account]);

    const handleAddressChange = (address) => {
        setSelectedAddress(address);
        form.setFieldsValue({
            address: address.street,
            province: address.province_id,
            district: address.district_id,
            ward: address.ward_id,
        });
        setThx(`${address.street}, ${address.full_address}`);
        setShowAddressModal(false);
        setIsAddressFormSubmitting(false);
    };

    const handleChange = (e) => {
        setPaymentMethod(e.target.value);
    };

    const [thx, setThx] = useState("");

    const totalBeforeDiscount = useMemo(() => {
        return cartsSelect.reduce((total, item) => {
            const price =
                item.product.type === "simple"
                    ? disCountPrice(
                        item.product.price,
                        item.product.sale_price,
                        item.product.sale_percent
                    )
                    : disCountPrice(
                        item.productVariant.price,
                        item.productVariant.sale_price,
                        item.productVariant.sale_percent
                    );

            return total + price * item.quantity;
        }, 0);
    }, [cartsSelect]);

    const totalAfterDiscount = totalBeforeDiscount - 0;

    const handlerCheckVoucher = async () => {
        if (!isAuthenticated) {
            message.error("Vui lòng đăng nhập để sử dụng mã giảm giá!");
            return;
        }

        try {
            const res = await voucherApi.getVoucher({
                code: voucher,
                user_id: account?.user?.id,
                order_total: totalBeforeDiscount,
            });

            console.log("res", res);

            if (res && res.success) {
                setVoucherInfo(res.data);
            }
        } catch (error) {
            message.error("Mã giảm giá không hợp lệ!");
        }
    };

    const handlerRedirectCheckout = () => {
        let check =
            cartsSelect.some((item) => item.quantity === 0) ||
            cartsSelect.length === 0;

        if (check) {
            navigate("/cart");
        }
    };

    useEffect(() => {
        handlerRedirectCheckout();
    }, []);

    useEffect(() => {
        if (isAuthenticated && account) {
            form.setFieldsValue({
                fullName: selectedAddress
                    ? selectedAddress.receiver_name
                    : account?.user?.name,
                email: selectedAddress ? "" : account?.user?.email,
                phone: selectedAddress
                    ? selectedAddress.receiver_phone
                    : account?.user?.phone,
            });
        }
    }, [selectedAddress]);

    const onFinish = async (values) => {
        // Ngăn onFinish chạy khi đang xử lý form địa chỉ hoặc modal địa chỉ mở
        if (isAddressFormSubmitting || showAddressModal) {
            return;
        }

        if (loading) return;

        setLoading(true);

        if (values.paymentMethod === "momo") {
            message.error(
                "Chức năng thanh toán MOMO đang được phát triển, vui lòng chọn phương thức khác!"
            );
            return;
        }

        // Kiểm tra địa chỉ cho người dùng đã đăng nhập
        if (isAuthenticated && !selectedAddress) {
            message.error("Vui lòng chọn địa chỉ giao hàng");
            setLoading(false);
            return;
        }

        // Kiểm tra địa chỉ cho người dùng chưa đăng nhập
        if (!isAuthenticated) {
            if (!values.street || !thx) {
                message.error("Vui lòng nhập đầy đủ địa chỉ");
                setLoading(false);
                return;
            }
        }

        try {

            const orderPayload = {
                user_id: account ? account?.user?.id : null,
                user_name: values.fullName,
                user_email: values.email || account?.user?.email,
                user_phone: values.phone,
                user_address: isAuthenticated
                    ? selectedAddress.full_address
                    : `${values.street}, ${thx}`,
                payment_method: values.paymentMethod,
                payment_status: "unpaid",
                note: values.note,
                voucher_id: voucherInfo ? voucherInfo.id : null,
                voucher_value: voucherInfo ? voucherInfo.discount_value : null,
                voucher_code: voucherInfo ? voucherInfo.discount_code : null,
                voucher_type: voucherInfo ? voucherInfo.discount_type : null,
                total_price: totalAfterDiscount,
                final_price:
                    account && voucherInfo ? voucherInfo.final_total : totalAfterDiscount,
                order_details: cartsSelect,
            };

            try {
                // Chỉ yêu cầu xác thực OTP nếu chưa đăng nhập
                if (!isAuthenticated) {
                    if (!values.email) {
                        message.error("Vui lòng nhập email để xác thực");
                        return;
                    }

                    // Lưu thông tin đơn hàng và gửi OTP
                    setOrderData(orderPayload);
                    await sendOtp(values.email);
                    setOtpModalVisible(true);
                } else {
                    // Nếu đã đăng nhập thì tạo đơn hàng luôn
                    const res = await orderApi.createOrder(orderPayload);
                    handleOrderSuccess(res, values.paymentMethod);
                }
            } catch (error) {
                message.error("Khởi tạo đơn hàng thất bại!");
            }
        } catch (error) {
            message.error("Thanh toán thất bại!");
        } finally {
            setLoading(false);
        }
    };

    const handleOrderSuccess = async (res, paymentMethod) => {
        if (res && res.success) {
            switch (paymentMethod) {
                case "cod":
                    navigate(
                        `/thank-you?orderId=${res.data.tracking_number}&paymentStatus=00&type=COD`
                    );
                    break;
                case "vnp":
                    try {
                        const resVnpay = await paymentApi.createPaymentVnpay({
                            orderId: res.data.order_id,
                            amount:
                                account && voucherInfo
                                    ? voucherInfo.final_total
                                    : totalAfterDiscount,
                        });

                        if (resVnpay.payUrl) {
                            window.location.href = resVnpay.payUrl;
                        } else {
                            message.error("Không thể khởi tạo thanh toán VNPay");
                        }
                    } catch (error) {
                        message.error("Khởi tạo thanh toán VNPay thất bại!");
                    }
                    break;
                default:
                    break;
            }
        } else {
            message.error(res.message || "Thanh toán thất bại!");
        }
    };

    // const onFinish = async (values) => {

    //     if (values.paymentMethod === "momo") {
    //         message.error("Chức năng thanh toán MOMO đang được phát triển, vui lòng chọn phương thức khác!");
    //         return;
    //     }

    //     try {
    //         if (!isAuthenticated) {
    //             if (!values.street || !thx) {
    //                 message.error("Vui lòng nhập đầy đủ địa chỉ");
    //                 return;
    //             }
    //         }

    //         const res = await orderApi.createOrder({
    //             user_id: account ? account?.user?.id : null,
    //             user_name: values.fullName,
    //             user_email: values.email,
    //             user_phone: values.phone,
    //             user_address: isAuthenticated ? selectedAddress.full_address : `${values.street}, ${thx}`,
    //             payment_method: values.paymentMethod,
    //             payment_status: "unpaid",
    //             note: values.note,
    //             voucher_id: voucherInfo ? voucherInfo.id : null,
    //             voucher_value: voucherInfo ? voucherInfo.discount_value : null,
    //             voucher_code: voucherInfo ? voucherInfo.discount_code : null,
    //             voucher_type: voucherInfo ? voucherInfo.discount_type : null,
    //             total_price: totalAfterDiscount,
    //             final_price: account && voucherInfo ? voucherInfo.final_total : totalAfterDiscount,
    //             order_details: cartsSelect
    //         })

    //         if (res && res.success) {

    //             switch (values.paymentMethod) {
    //                 case "cod":
    //                     try {
    //                         if (!values.email) {
    //                             message.error("Vui lòng nhập email để xác thực");
    //                             return;
    //                         }

    //                         setOrderData(res.data);
    //                         await sendOtp(values.email);
    //                         setOtpModalVisible(true);
    //                         navigate(`/thank-you?orderId=${res.data.tracking_number}&paymentStatus=00&type=COD`);
    //                         break;
    //                     } catch (error) {
    //                         console.error("Lỗi gửi OTP:", error);
    //                     }

    //                 case "vnp":

    //                     const resVnpay = await paymentApi.createPaymentVnpay({ orderId: res.data.order_id, amount: account && voucherInfo ? voucherInfo.final_total : totalAfterDiscount });

    //                     const paymentUrl = resVnpay.payUrl

    //                     if (paymentUrl) {
    //                         window.location.href = paymentUrl;
    //                     }

    //                     break;

    //                 // case "MOMO":

    //                 //   break;

    //                 default:
    //                     break;
    //             }

    //         } else {
    //             message.error("Thanh toán thất bại!");
    //         }
    //     } catch (error) {
    //         message.error("Thanh toán thất bại!");
    //     }
    // }

    // Hàm để theo dõi trạng thái submit của form địa chỉ
    const handleAddressFormSubmitStart = () => {
        setIsAddressFormSubmitting(true);
    };

    const handleAddressFormSubmitEnd = () => {
        setIsAddressFormSubmitting(false);
    };

    return (
        <div>
            <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                onFinish={onFinish}
                className="max-w-[1200px] mx-auto"
            >
                <Row gutter={24} className="px-4 py-8 bg-[#fff]">
                    {/* Cột bên trái - Thông tin liên hệ và địa chỉ */}
                    <Col xs={24} md={12} className="mb-8">
                        <div className="space-y-8">
                            {/* Thông tin liên hệ */}
                            <div>
                                <Title level={4} className="mb-4">
                                    Thông tin liên hệ giao hàng
                                </Title>
                                <Form.Item
                                    label={
                                        <span>
                                            Họ và tên <span className="text-red-500">*</span>
                                        </span>
                                    }
                                    name="fullName"
                                    rules={[{ required: true, message: "Vui lòng nhập họ tên!" }]}
                                >
                                    <Input placeholder="Nhập họ và tên" />
                                </Form.Item>

                                <Form.Item
                                    label={
                                        isAuthenticated ? (
                                            <span>Email</span>
                                        ) : (
                                            <span>
                                                Email <span className="text-red-500">*</span>
                                            </span>
                                        )
                                    }
                                    name="email"
                                    rules={
                                        isAuthenticated
                                            ? [
                                                {
                                                    type: "email",
                                                    message: "Email không đúng định dạng!",
                                                },
                                            ]
                                            : [
                                                { required: true, message: "Vui lòng nhập email!" },
                                                {
                                                    type: "email",
                                                    message: "Email không đúng định dạng!",
                                                },
                                            ]
                                    }
                                >
                                    <Input placeholder="Nhập email để nhận thông báo đơn hàng" />
                                </Form.Item>

                                <Form.Item
                                    label={
                                        <span>
                                            Số điện thoại <span className="text-red-500">*</span>
                                        </span>
                                    }
                                    name="phone"
                                    rules={[
                                        { required: true, message: "Số điện thoại không đúng!" },
                                        {
                                            pattern: /^[0-9]{10,11}$/,
                                            message: "Số điện thoại phải là số và có từ 10 đến 11 chữ số",
                                        },
                                    ]}
                                >
                                    <Input placeholder="Nhập số điện thoại" />
                                </Form.Item>
                            </div>

                            {/* Địa chỉ giao hàng */}
                            <div>
                                <Title level={4} className="mb-4">
                                    Địa chỉ giao hàng
                                </Title>
                                {!isAuthenticated ? (
                                    <>
                                        <AddressSelector
                                            setFullAddress={setThx}
                                            isSingleColumn={true}
                                            isCheckoutMode={true}
                                        />
                                        <Form.Item
                                            label={
                                                <span>
                                                    Số nhà, tên đường <span className="text-red-500">*</span>
                                                </span>
                                            }
                                            name="street"
                                            rules={[
                                                {
                                                    required: true,
                                                    message: "Vui lòng nhập số nhà, tên đường!",
                                                },
                                            ]}
                                        >
                                            <Input placeholder="Ví dụ: 123 Đường ABC" />
                                        </Form.Item>
                                    </>
                                ) : (
                                    <>
                                        {selectedAddress ? (
                                            <div className="mb-4">
                                                <div className="bg-gray-50 p-3 rounded flex justify-between items-center">
                                                    <p>{selectedAddress.full_address}</p>
                                                    <Button
                                                        type="link"
                                                        className="text-red-500"
                                                        onClick={() => setShowAddressModal(true)}
                                                    >
                                                        Thay đổi
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="mb-4">
                                                <p className="text-red-500 mb-2">
                                                    Bạn chưa có địa chỉ giao hàng
                                                </p>
                                                <Button
                                                    type="primary"
                                                    onClick={() => setShowAddressModal(true)}
                                                >
                                                    Thêm địa chỉ mới
                                                </Button>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* Modal chọn địa chỉ */}
                                {isAuthenticated && (
                                    <Modal
                                        title="Chọn địa chỉ giao hàng"
                                        open={showAddressModal}
                                        onCancel={() => {
                                            setShowAddressModal(false);
                                            handleAddressFormSubmitEnd(); // Đặt lại trạng thái khi đóng modal
                                        }}
                                        footer={null}
                                        width={800}
                                    >
                                        <AddressList
                                            isCheckoutMode={true}
                                            onSelectAddress={handleAddressChange}
                                            onFormSubmitStart={handleAddressFormSubmitStart} // Truyền callback
                                            onFormSubmitEnd={handleAddressFormSubmitEnd} // Truyền callback
                                        />
                                    </Modal>
                                )}

                                <Form.Item label="Ghi chú" name="note">
                                    <TextArea rows={4} />
                                </Form.Item>
                            </div>

                            {/* Hình thức thanh toán */}
                            <div>
                                <Title level={4} className="mb-4">
                                    Hình thức thanh toán
                                </Title>
                                <Form.Item name="paymentMethod" initialValue="cod">
                                    <Radio.Group
                                        value={paymentMethod}
                                        onChange={handleChange}
                                        className="w-full"
                                    >
                                        <Space direction="vertical" className="w-full">
                                            <div className="border rounded-md p-4 w-full">
                                                <Radio value="cod" className="w-full">
                                                    <div className="flex items-center gap-3 ml-2">
                                                        <div className="w-10 h-10 flex items-center justify-center">
                                                            <Image
                                                                src={cod}
                                                                preview={false}
                                                                alt="COD"
                                                                width={40}
                                                                height={40}
                                                                className="object-contain"
                                                            />
                                                        </div>
                                                        <div>
                                                            <div className="font-medium">COD</div>
                                                            <div className="text-sm text-gray-500">
                                                                Thanh toán khi nhận hàng
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Radio>
                                            </div>
                                            <div className="border rounded-md p-4 w-full">
                                                <Radio value="vnp" className="w-full">
                                                    <div className="flex items-center gap-3 ml-2">
                                                        <div className="w-10 h-10 flex items-center justify-center">
                                                            <Image
                                                                src={vnp}
                                                                alt="vnpay"
                                                                width={40}
                                                                height={40}
                                                                className="object-contain"
                                                            />
                                                        </div>
                                                        <div>
                                                            <div className="font-medium">VNPAY</div>
                                                            <div className="text-sm text-gray-500">
                                                                Thanh toán qua VNPAY
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Radio>
                                            </div>
                                            <div className="border rounded-md p-4 w-full">
                                                <Radio value="momo" className="w-full">
                                                    <div className="flex items-center gap-3 ml-2">
                                                        <div className="w-10 h-10 flex items-center justify-center">
                                                            <Image
                                                                src={momo}
                                                                alt="momo"
                                                                width={40}
                                                                height={40}
                                                                className="object-contain"
                                                            />
                                                        </div>
                                                        <div>
                                                            <div className="font-medium">MOMO</div>
                                                            <div className="text-sm text-gray-500">
                                                                Thanh toán qua MOMO
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Radio>
                                            </div>
                                        </Space>
                                    </Radio.Group>
                                </Form.Item>
                            </div>

                            {/* Nút Thanh toán */}
                            <div className="flex justify-end">
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    className="bg-red-600 hover:bg-[#1E1E1E] text-[#fff] font-medium rounded-md px-3 h-12 w-2/5 flex items-center justify-center text-lg"
                                    loading={loading}
                                    disabled={isAddressFormSubmitting || showAddressModal} // Vô hiệu hóa khi đang xử lý địa chỉ
                                >
                                    Thanh toán
                                </Button>
                            </div>
                        </div>
                    </Col>

                    {/* Cột bên phải - Tóm tắt giỏ hàng */}
                    <Col xs={24} md={12}>
                        <div className="border rounded-md p-6">
                            <Title level={4} className="mb-4">
                                Giỏ hàng của bạn
                            </Title>
                            <div className="border-b pb-2 mb-4">
                                <Row className="text-sm font-medium">
                                    <Col span={4}>Hình</Col>
                                    <Col span={13}>Thông tin sản phẩm</Col>
                                    <Col span={3} className="text-center">
                                        SL
                                    </Col>
                                    <Col span={4} className="text-center">
                                        Đơn giá
                                    </Col>
                                </Row>
                            </div>
                            {cartsSelect.map((item) => (
                                <div className="border-b py-4" key={item.product.id}>
                                    <Row align="middle">
                                        <Col span={4}>
                                            <Image
                                                src={item.product.img_path}
                                                alt="Áo Khoác"
                                                width={50}
                                                height={50}
                                                className="object-cover"
                                            />
                                        </Col>
                                        <Col span={13}>
                                            <div className="font-medium">{item.product.name}</div>
                                            {item.product.type === "variable" && (
                                                <p className="text-sm font-medium text-gray-500 mt-2">
                                                    {item.productVariant.attribute_values
                                                        .map((attr) => attr.name)
                                                        .join(", ")}
                                                </p>
                                            )}
                                        </Col>
                                        <Col span={3} className="text-center">
                                            {item.quantity}
                                        </Col>
                                        <Col span={4} className="text-center">
                                            {item.product.type === "simple" ? (
                                                <span className="text-red-600 text-md font-bold">
                                                    {formatCurrency(
                                                        disCountPrice(
                                                            item.product.price,
                                                            item.product.sale_price,
                                                            item.product.sale_percent
                                                        ) * item.quantity
                                                    )}
                                                </span>
                                            ) : (
                                                <span className="text-red-600 text-md font-bold">
                                                    {formatCurrency(
                                                        disCountPrice(
                                                            item.productVariant.price,
                                                            item.productVariant.sale_price,
                                                            item.productVariant.sale_percent
                                                        ) * item.quantity
                                                    )}
                                                </span>
                                            )}
                                        </Col>
                                    </Row>
                                </div>
                            ))}
                            <div className="mt-6">
                                <Title level={5} className="mb-2">
                                    Mã giảm giá (nếu có)
                                </Title>
                                <Space.Compact style={{ width: "100%" }}>
                                    <Input
                                        placeholder="Mã giảm giá"
                                        value={voucher}
                                        className="flex-1"
                                        onChange={(e) => setVoucher(e.target.value)}
                                    />
                                    <Button
                                        type="primary"
                                        className="bg-yellow-500 hover:bg-yellow-600 border-yellow-500"
                                        onClick={handlerCheckVoucher}
                                    >
                                        Áp dụng
                                    </Button>
                                </Space.Compact>
                            </div>
                            <div className="mt-6 space-y-2">
                                <Title level={5}>Tổng:</Title>
                                <div className="flex justify-between">
                                    <Text>Số tiền mua sản phẩm:</Text>
                                    <Text className="font-medium text-red-600">
                                        {formatCurrency(totalBeforeDiscount)}
                                    </Text>
                                </div>
                                <Divider className="my-2" />
                                <div>
                                    <Text className="font-medium">Chi tiết giảm giá</Text>
                                    {voucherInfo && (
                                        <div>
                                            <div className="flex justify-between text-sm mt-2">
                                                <Text>Mã giảm giá: </Text>
                                                <Text className="font-medium text-red-600">
                                                    {voucherInfo.discount_code}
                                                </Text>
                                            </div>
                                            <div className="flex justify-between text-sm mt-2">
                                                <Text>Loại giảm giá: </Text>
                                                <Text className="font-medium text-red-600">
                                                    {voucherInfo.discount_type}
                                                </Text>
                                            </div>
                                            <div className="flex justify-between text-sm mt-2">
                                                <Text>Giảm giá: </Text>
                                                <Text className="font-medium text-red-600">
                                                    {voucherInfo.discount_value}
                                                </Text>
                                            </div>
                                            <div className="flex justify-between text-sm mt-2">
                                                <Text>Mô tả: </Text>
                                                <Text className="font-medium text-red-600">
                                                    {voucherInfo.description}
                                                </Text>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <Divider className="my-2" />
                                <div>
                                    <Text className="font-medium">Vận chuyển</Text>
                                    {/* <div className="flex justify-between text-sm mt-2">
                                        <Text>Tổng trọng lượng sản phẩm: 1,600 Gram</Text>
                                    </div> */}
                                    <div className="flex justify-between mt-2">
                                        <Text>Phí vận chuyển</Text>
                                        <Text className="font-medium text-green-600">Free</Text>
                                    </div>
                                </div>
                                <Divider className="my-4" />
                                <div className="flex items-center justify-between">
                                    <Text className="font-medium">Tổng tiền thanh toán</Text>
                                    <Text className="font-bold text-xl text-red-600">
                                        {formatCurrency(
                                            voucherInfo ? voucherInfo.final_total : totalBeforeDiscount
                                        )}
                                    </Text>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Form>

            {/* Modal xác thực OTP */}
            <Modal
                title="Xác thực OTP"
                open={otpModalVisible}
                onCancel={() => setOtpModalVisible(false)}
                footer={null}
                centered
            >
                <div className="p-4">
                    <p className="mb-4">Vui lòng nhập mã OTP đã gửi đến email của bạn</p>
                    <OTPInput value={otp} onChange={setOtp} length={6} />
                    <div className="flex justify-end gap-2 mt-4">
                        <Button onClick={() => setOtpModalVisible(false)}>Hủy</Button>
                        <Button
                            type="primary"
                            loading={otpLoading}
                            onClick={handleVerifyOtp}
                            disabled={otp.length !== 6}
                            className="bg-red-500 hover:bg-red-600"
                        >
                            Xác nhận
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

import React, { useState } from "react";
import { Col, Row, Button, Input, Form, message, Modal, Carousel } from "antd";
import { logoVinphone_2 } from "../../../assets/images";
import {
    EyeInvisibleOutlined,
    EyeTwoTone,
    KeyOutlined,
    UserOutlined,
} from "@ant-design/icons";
import authApi from "../../../api/authApi";
import { useNavigate, Link } from "react-router-dom";
import OTPInput from "../../../components/client/OPTInput";
import TypingText from "../../../components/client/TypingText";

const images = [
    "https://cdn.prod.website-files.com/6073fad993ae97919f0b0772/609fa687874b84361fc495db_%C4%91t.jpg",
    "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
    "https://img.pikbest.com/origin/09/02/27/61IpIkbEsTsYE.jpg!w700wp",
    "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
];

export default function Register() {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [otpModalVisible, setOtpModalVisible] = useState(false);
    //   const [registrationData, setRegistrationData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [otp, setOtp] = useState("");
    const handleRegister = async (values) => {
        try {
            setLoading(true);
            // CHỈ gửi OTP, không setRegistrationData ở đây
            await authApi.sendOtp({
                email: values.email,
                action: "register",
            });
            message.success("Vui lòng kiểm tra email để nhập mã OTP");
            setOtpModalVisible(true);
        } catch (error) {
            message.error(error.response?.data?.message || "Gửi OTP thất bại");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (values) => {
        try {
            setOtpLoading(true);
            // 1. Trước tiên xác thực OTP
            await authApi.verifyOtp({
                email: form.getFieldValue("email"),
                code: values.code,
            });

            // 2. Sau khi OTP hợp lệ, thực hiện đăng ký
            const response = await authApi.register({
                name: form.getFieldValue("name"),
                email: form.getFieldValue("email"),
                password: form.getFieldValue("password"),
                password_confirmation: form.getFieldValue("password_confirmation"),
            });

            localStorage.setItem("token", response.token);
            localStorage.setItem("user", JSON.stringify(response.user));
            localStorage.setItem("roles", JSON.stringify(response.roles));
            localStorage.setItem("permissions", JSON.stringify(response.permissions));
            message.success("Đăng ký thành công!");
            navigate("/");
        } catch (error) {
            message.error(error.response?.data?.message || "Xác thực thất bại");
        } finally {
            setOtpLoading(false);
        }
    };

    return (
        <div className="w-screen h-screen flex justify-center items-center relative overflow-hidden">
            <Row className="w-screen h-screen flex">
                <Col
                    span={12}
                    className="w-1/2 h-screen bg-red-600 flex flex-col justify-center items-center relative overflow-hidden"
                >
                    <div className="flex-1 flex flex-col justify-center items-center p-4 rounded-lg overflow-hidden">
                        <Link to="/">
                            <img src={logoVinphone_2} alt="" className="w-[200px]" />
                        </Link>
                        <div className="text-white font-medium !text-2xl mt-4 mb-8">
                            <TypingText
                                text="Chào mừng bạn đến với Vinphone!"
                                speed={100}
                                delay={1500}
                            />
                        </div>
                        <div className="overflow-hidden w-full flex justify-center my-4">
                            <Carousel autoplay dots={false} className="w-[200px]">
                                {images.map((src, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-center h-[220px]"
                                    >
                                        <img
                                            src={src}
                                            alt={`Slide ${index + 1}`}
                                            className="w-[200px] h-[200px] object-cover rounded-full border-4 border-white shadow-md"
                                        />
                                    </div>
                                ))}
                            </Carousel>
                        </div>
                    </div>
                    <img
                        src="https://static.vecteezy.com/system/resources/thumbnails/024/238/434/small_2x/ai-generated-small-robots-futuristic-marvels-of-artificial-intelligence-free-png.png"
                        alt="Fixed"
                        className="absolute bottom-4 left-2 w-[200px] object-cover"
                        style={{
                            animation: "zoomEffect 2s infinite ease-in-out",
                        }}
                    />

                    <style>
                        {`
  @keyframes zoomEffect {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.2);
    }
  }
`}
                    </style>

                    <p className="mt-auto text-white text-center text-base">
                        © 2025 Vinphone. Tất cả quyền được bảo lưu.
                    </p>
                </Col>

                <Col
                    span={12}
                    className="w-1/2 h-screen flex justify-center items-center"
                >
                    <div className="absolute w-72 h-72 bg-red-300/20 rounded-full top-10 left-10 blur-2xl"></div>
                    <div className="absolute w-60 h-60 bg-yellow-300/20 rounded-full bottom-10 right-10 blur-2xl"></div>
                    <div className="absolute w-44 h-44 bg-orange-300/20 rounded-full top-1/2 left-1/4 blur-2xl"></div>

                    <div className="w-full max-w-lg">
                        <div className="flex flex-col justify-start gap-2 mb-8">
                            <h4 className="text-2xl font-medium">Đăng ký</h4>
                            <h3 className="text-base font-normal">
                                Vui lòng đăng ký để tiếp tục!
                            </h3>
                        </div>

                        <Form
                            layout="vertical"
                            className="w-full"
                            onFinish={handleRegister}
                            form={form}
                        >
                            {/* Các trường form giữ nguyên */}
                            <Form.Item
                                label={
                                    <span className="text-base font-semibold text-gray-700">
                                        Họ và tên
                                    </span>
                                }
                                name="name"
                                rules={[
                                    { required: true, message: "Vui lòng nhập họ và tên!" },
                                ]}
                            >
                                <Input
                                    placeholder="Họ và Tên ..."
                                    size="large"
                                    prefix={<UserOutlined />}
                                />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-base font-semibold text-gray-700">
                                        Email
                                    </span>
                                }
                                name="email"
                                rules={[
                                    {
                                        required: true,
                                        type: "email",
                                        message: "Vui lòng nhập email hợp lệ!",
                                    },
                                ]}
                            >
                                <Input placeholder="Email..." size="large" />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-base font-semibold text-gray-700">
                                        Mật khẩu
                                    </span>
                                }
                                name="password"
                                className="-mt-4"
                                rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
                            >
                                <Input.Password
                                    size="large"
                                    placeholder="Mật khẩu ..."
                                    prefix={<KeyOutlined />}
                                    iconRender={(visible) =>
                                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                                    }
                                />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-base font-semibold text-gray-700">
                                        Xác nhận lại mật khẩu
                                    </span>
                                }
                                name="password_confirmation"
                                className="-mt-4"
                                dependencies={["password"]}
                                rules={[
                                    { required: true, message: "Vui lòng nhập lại mật khẩu!" },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            if (!value || getFieldValue("password") === value) {
                                                return Promise.resolve();
                                            }
                                            return Promise.reject(new Error("Mật khẩu không khớp!"));
                                        },
                                    }),
                                ]}
                            >
                                <Input.Password
                                    size="large"
                                    placeholder="Nhập lại mật khẩu ..."
                                    prefix={<KeyOutlined />}
                                    iconRender={(visible) =>
                                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                                    }
                                />
                            </Form.Item>

                            <Button
                                size="large"
                                block
                                className="mt-3 bg-red-500 hover:!bg-red-600 !text-white font-medium border-none"
                                htmlType="submit"
                                loading={loading}
                            >
                                Đăng ký
                            </Button>
                        </Form>

                        {/* OTP Input Floating */}
                        {otpModalVisible && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                                    <h3 className="text-xl font-semibold mb-4">Xác thực OTP</h3>
                                    <p className="mb-4">
                                        Vui lòng nhập mã OTP đã gửi đến email của bạn
                                    </p>

                                    <Form onFinish={() => handleVerifyOtp({ code: otp })}>
                                        <Form.Item
                                            rules={[
                                                { required: true, message: "Vui lòng nhập mã OTP" },
                                                { len: 6, message: "Mã OTP phải có 6 chữ số" },
                                            ]}
                                        >
                                            <OTPInput value={otp} onChange={setOtp} length={6} />
                                        </Form.Item>

                                        <div className="flex justify-end gap-2">
                                            <Button
                                                onClick={() => {
                                                    setOtpModalVisible(false);
                                                    setOtp("");
                                                }}
                                            >
                                                Hủy
                                            </Button>
                                            <Button
                                                type="primary"
                                                htmlType="submit"
                                                loading={otpLoading}
                                                className="bg-red-500 hover:!bg-red-600"
                                                disabled={otp.length !== 6}
                                            >
                                                Xác thực
                                            </Button>
                                        </div>
                                    </Form>
                                </div>
                            </div>
                        )}

                        <div className="text-center mt-4 text-base">
                            <span>Đã có tài khoản? </span>
                            <Link to="/login" className="text-blue-500">
                                Đăng nhập
                            </Link>
                        </div>
                    </div>
                </Col>
            </Row>
        </div>
    );
}

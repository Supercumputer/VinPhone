import { React, useState } from "react";
import {
    Col,
    Row,
    Button,
    Input,
    Form,
    Checkbox,
    message,
    Carousel,
} from "antd";
import {
    avatar,
    logoGoogle,
    logoFacebook,
    logoVinphone_2,
} from "../../../assets/images";
import {
    EyeInvisibleOutlined,
    EyeTwoTone,
    MailOutlined,
    KeyOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import authApi from "../../../api/authApi"; // Import API kết nối Backend
import { useNavigate, Link } from "react-router-dom";
import TypingText from "../../../components/client/TypingText";

const apiUrl = import.meta.env.VITE_REACT_APP_API_URL;
const baseURL = import.meta.env.VITE_APP_URL_API_V1;

const images = [
    "https://cdn.prod.website-files.com/6073fad993ae97919f0b0772/609fa687874b84361fc495db_%C4%91t.jpg",
    "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
    "https://img.pikbest.com/origin/09/02/27/61IpIkbEsTsYE.jpg!w700wp",
    "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
];
export default function Login() {
    const { t } = useTranslation("client");

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);


    const handleLogin = async (values) => {
        setLoading(true);

        try {
            const response = await authApi.login({
                email: values.email,
                password: values.password,
                remember: values.remember || false, // Gửi giá trị từ checkbox
            });

            // Lấy token và user trong response
            const { token, user, roles, permissions, expires_at } = response;

            message.success("Đăng nhập thành công!");

            // Lưu token, user trong localStorage
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("roles", JSON.stringify(roles)); // Lưu roles
            localStorage.setItem("permissions", JSON.stringify(permissions)); // Lưu permissions
            // localStorage.setItem("default_address", JSON.stringify(user.default_address)); // Lưu default_address

            if (values.remember) {
                localStorage.setItem("expires_at", expires_at);
            } else {
                localStorage.removeItem("expires_at"); // Ensure it's removed if unchecked
            }

            // Chuyển về trang chủ
            navigate("/");
        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Đăng nhập thất bại do lỗi hệ thống";

            message.error(errorMessage);
            console.error("Chi tiết lỗi:", {
                code: error.response?.status,
                data: error.response?.data,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        const width = 600;
        const height = 600;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;

        const popup = window.open(
            `${baseURL}/auth/google/login`,
            'google-login',
            `width=${width},height=${height},top=${top},left=${left}`
        );

        if (!popup) {
            message.error('Popup bị chặn. Vui lòng cho phép popup trong trình duyệt.');
            return;
        }

        const handleMessage = (event) => {
            console.log('Received message from:', event.origin, 'Data:', event.data);
            if (event.origin !== apiUrl) {
                console.warn(`Origin mismatch: expected ${apiUrl}, got ${event.origin}`);
                return;
            }

            const data = event.data;
            if (data.error) {
                message.error(data.error || 'Đăng nhập Google thất bại.');
                return;
            }

            const { token, user, roles, permissions, expires_at } = data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('roles', JSON.stringify(roles));
            localStorage.setItem('permissions', JSON.stringify(permissions));
            localStorage.setItem('expires_at', expires_at); // Có thể thêm logic remember

            message.success('Đăng nhập Google thành công!');
            navigate('/');
            window.removeEventListener('message', handleMessage);
        };

        window.addEventListener('message', handleMessage);

        // Kiểm tra nếu popup bị đóng
        const checkPopupClosed = setInterval(() => {
            if (popup.closed) {
                clearInterval(checkPopupClosed);
                // message.error('Popup đã bị đóng trước khi hoàn tất đăng nhập.');
                window.removeEventListener('message', handleMessage);
            }
        }, 500);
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
                            <h4 className="text-2xl font-medium">Đăng nhập</h4>
                            <h3 className="text-base font-normal">
                                Vui lòng đăng nhập để tiếp tục!
                            </h3>
                        </div>

                        <Form layout="vertical" className="w-full" onFinish={handleLogin}>
                            <Form.Item
                                label={
                                    <span className="text-base font-semibold text-gray-700">
                                        Email
                                    </span>
                                }
                                name="email"
                                rules={[{ required: true, message: "Vui lòng nhập email!" }]} // Thêm validation
                            >
                                <Input
                                    placeholder="Email ..."
                                    size="large"
                                    prefix={<MailOutlined />}
                                />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-base font-semibold text-gray-700">
                                        Password
                                    </span>
                                }
                                name="password"
                                className="-mt-3"
                                rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]} // Thêm validation
                            >
                                <Input.Password
                                    size="large"
                                    placeholder="Password ..."
                                    prefix={<KeyOutlined />}
                                    iconRender={(visible) =>
                                        visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                                    }
                                />
                            </Form.Item>

                            <div className="flex justify-between items-center my-2">
                                <Form.Item
                                    name="remember"
                                    valuePropName="checked" // Thêm dòng này
                                >
                                    <Checkbox>{t("auth.memorize")}</Checkbox>
                                </Form.Item>
                                <Link to="/forgot-password" className="text-blue-500">
                                    {t("auth.forgotPassword")}
                                </Link>
                            </div>

                            <Button
                                size="large"
                                block
                                className="mt-3 bg-red-500 hover:!bg-red-600 !text-white font-medium border-none disabled:bg-red-300"
                                htmlType="submit"
                                loading={loading}
                                disabled={loading}
                            >
                                {t("auth.login")}
                            </Button>
                        </Form>

                        <div className="flex justify-center items-center  mt-2">
                            <span className="w-full h-[1px] bg-[#ccc]"></span>
                            <span className="p-3 text-[rgba(0,0,0,0.88)]">OR</span>
                            <span className="w-full h-[1px] bg-[#ccc]"></span>
                        </div>

                        <div className=" flex justify-between gap-3">
                            <Button size="large" block onClick={handleGoogleLogin}>
                                <img src={logoGoogle} alt="" className="w-5" />
                                <span className="font-medium">Google</span>
                            </Button>
                            <Button size="large" block>
                                <img src={logoFacebook} alt="" className="w-6" />
                                <span className="font-medium">Facebook</span>
                            </Button>
                        </div>

                        <p className="text-center mt-4 text-base pb-3">
                            <span className="text-black">{t("auth.dontHaveAnAccount")} </span>
                            <Link to="/register" className="text-blue-500">
                                {t("auth.cretaeAccount")}
                            </Link>
                        </p>
                    </div>
                </Col>
            </Row>
        </div>
    );
}

import React, { useState } from "react";
import { Form, Input, Button, message, Col, Carousel, Row } from "antd";
import {
  useParams,
  useNavigate,
  useSearchParams,
  Link,
} from "react-router-dom";
import authApi from "../../../api/authApi";
import { logoVinphone_2 } from "../../../assets/images";
import TypingText from "../../../components/client/TypingText";
const images = [
  "https://cdn.prod.website-files.com/6073fad993ae97919f0b0772/609fa687874b84361fc495db_%C4%91t.jpg",
  "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
  "https://img.pikbest.com/origin/09/02/27/61IpIkbEsTsYE.jpg!w700wp",
  "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
];
export default function ResetPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token"); // Lấy token từ URL đúng cách

  const handleResetPassword = async (values) => {
    setLoading(true);

    try {
      const response = await authApi.resetPassword({ ...values, token });

      message.success(response.message);

      navigate("/login");
    } catch (error) {
      message.error(error.response?.data?.message || "Lỗi xảy ra!");
    }

    setLoading(false);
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
              <h4 className="text-2xl font-medium">Đặt lại mật khẩu</h4>
            </div>

            <Form
              layout="vertical"
              className="w-96"
              onFinish={handleResetPassword}
            >
              <Form.Item
                label={
                  <span className="text-base font-semibold text-gray-700">
                    Email
                  </span>
                }
                name="email"
                rules={[{ required: true, message: "Vui lòng nhập email!" }]}
              >
                <Input placeholder="Nhập email của bạn" />
              </Form.Item>

              <Form.Item
                label={
                  <span className="text-base font-semibold text-gray-700">
                    Mật khẩu mới
                  </span>
                }
                name="password"
                rules={[
                  { required: true, message: "Vui lòng nhập mật khẩu mới!" },
                ]}
              >
                <Input.Password placeholder="Nhập mật khẩu mới" />
              </Form.Item>

              <Form.Item
                label={
                  <span className="text-base font-semibold text-gray-700">
                    Xác nhận mật khẩu mới
                  </span>
                }
                name="password_confirmation"
                rules={[
                  { required: true, message: "Vui lòng xác nhận mật khẩu!" },
                ]}
              >
                <Input.Password placeholder="Xác nhận mật khẩu mới" />
              </Form.Item>

              <Button
                size="large"
                block
                className="mt-3 bg-red-500 hover:!bg-red-600 !text-white font-medium border-none disabled:bg-red-300"
                htmlType="submit"
                loading={loading}
              >
                Đặt Lại Mật Khẩu
              </Button>
            </Form>
          </div>
        </Col>
      </Row>
    </div>
  );
}

import React, { useState } from "react";
import { Form, Input, Button, message, Row, Col, Carousel, Modal } from "antd";
import authApi from "../../../api/authApi";
import { logoVinphone_2 } from "../../../assets/images";
import { Link, useNavigate } from "react-router-dom";
import TypingText from "../../../components/client/TypingText";
import OTPInput from "../../../components/client/OPTInput";
const images = [
  "https://cdn.prod.website-files.com/6073fad993ae97919f0b0772/609fa687874b84361fc495db_%C4%91t.jpg",
  "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
  "https://img.pikbest.com/origin/09/02/27/61IpIkbEsTsYE.jpg!w700wp",
  "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
];
export default function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgotPassword = async (values) => {
    setLoading(true);
    try {
      await authApi.sendOtp({
        email: values.email,
        action: "forgot_password",
      });
      message.success("Mã OTP đã được gửi đến email của bạn");
      setEmail(values.email);
      setOtpModalVisible(true);
    } catch (error) {
      message.error(error.response?.data?.message || "Gửi OTP thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpLoading(true);
    try {
      await authApi.verifyOtp({
        email: email,
        code: otp,
      });
      message.success("Xác thực OTP thành công");
      setOtpModalVisible(false);
      setPasswordModalVisible(true);
    } catch (error) {
      message.error(error.response?.data?.message || "Xác thực thất bại");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResetPassword = async (values) => {
    try {
      await authApi.resetPassword({
        email: email,
        password: values.password,
        password_confirmation: values.password_confirmation,
        otp: otp,
      });
      message.success("Đổi mật khẩu thành công");
      navigate("/login");
    } catch (error) {
      message.error(error.response?.data?.message || "Đổi mật khẩu thất bại");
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
              <h2 className="text-2xl font-medium">Quên mật khẩu</h2>
              <h3 className="text-base font-normal">
                Vui lòng Nhập email để tiếp tục!
              </h3>
            </div>
            <Form
              layout="vertical"
              className="w-full"
              onFinish={handleForgotPassword}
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

              <Button
                size="large"
                block
                className="mt-3 bg-red-500 hover:!bg-red-600 !text-white font-medium border-none disabled:bg-red-300"
                htmlType="submit"
                loading={loading}
              >
                Gửi mã OTP
              </Button>
            </Form>
          </div>
        </Col>
      </Row>
      {/* Modal xác thực OTP */}
      <Modal
        title="Xác thực OTP"
        open={otpModalVisible}
        onCancel={() => setOtpModalVisible(false)}
        footer={null}
        centered
      >
        <div className="p-4">
          <p className="mb-4">Vui lòng nhập mã OTP gửi đến {email}</p>
          <OTPInput value={otp} onChange={setOtp} length={6} />
          <div className="flex justify-end gap-2 mt-4">
            <Button onClick={() => setOtpModalVisible(false)}>Hủy</Button>
            <Button
              type="primary"
              loading={otpLoading}
              onClick={handleVerifyOtp}
              disabled={otp.length !== 6}
              className="bg-red-500 hover:!bg-red-600"
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal đổi mật khẩu */}
      <Modal
        title="Đổi mật khẩu mới"
        open={passwordModalVisible}
        onCancel={() => setPasswordModalVisible(false)}
        footer={null}
        centered
      >
        <Form onFinish={handleResetPassword} layout="vertical">
          <Form.Item
            label="Mật khẩu mới"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu mới" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label="Xác nhận mật khẩu"
            name="password_confirmation"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Vui lòng xác nhận mật khẩu" },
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
            <Input.Password />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            className="bg-red-500 hover:!bg-red-600"
          >
            Đổi mật khẩu
          </Button>
        </Form>
      </Modal>
    </div>
  );
}

import { Form, Input, Button, Typography, Carousel } from "antd";
import { UserOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { logoVinphone_2, loginbg_1 } from "../../assets/images";
import { GoogleOutlined, FacebookOutlined } from "@ant-design/icons"; // Import biểu tượng
const { Title, Text } = Typography;

const images = [
  "https://cdn.prod.website-files.com/6073fad993ae97919f0b0772/609fa687874b84361fc495db_%C4%91t.jpg",
  "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
  "https://img.pikbest.com/origin/09/02/27/61IpIkbEsTsYE.jpg!w700wp",
  "https://img.pikbest.com/origin/09/06/37/125pIkbEsTPm3.jpg!w700wp",
];

const AuthForm = ({ type, onSubmit }) => {
  const isLogin = type === "login";

  const handleFinish = (values) => {
    onSubmit(values);
  };

  return (
    <div
      className="flex flex-nowrap items-center justify-center min-h-screen bg-cover bg-center"
      style={{ backgroundImage: `url(${loginbg_1})` }}
    >
      <div className="flex w-3/4">
        <div className="flex-1 flex flex-col justify-center items-center p-4 rounded-lg overflow-hidden">
          <img src={logoVinphone_2} alt="" className="w-[160px]" />
          <p className="text-white font-medium text-base my-2">
            Welcome to Vinphone
          </p>
          <div className="overflow-hidden w-full flex justify-center my-4">
            <Carousel autoplay dots={false} className="w-[160px]">
              {images.map((src, index) => (
                <div
                  key={index}
                  className="flex items-center justify-center h-[180px]"
                >
                  <img
                    src={src}
                    alt={`Slide ${index + 1}`}
                    className="w-[160px] h-[160px] object-cover rounded-full border-4 border-white shadow-md"
                  />
                </div>
              ))}
            </Carousel>
          </div>
        </div>

        <div className="flex-1 w-full max-w-md p-6 bg-white rounded-lg border">
          <Title level={2} className="text-center mb-6">
            {isLogin ? "Login" : "Register"}
          </Title>
          <Form
            name="authForm"
            onFinish={handleFinish}
            layout="vertical"
            initialValues={{ remember: true }}
          >
            {!isLogin && (
              <Form.Item
                name="email"
                label={<span className="text-gray-700 font-medium">Email</span>}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Email"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </Form.Item>
            )}

            <Form.Item
              name="username"
              label={<span className="text-gray-700 font-medium">Username</span>}
              className="mb-4"
            >
              <Input
                prefix={<UserOutlined className="text-gray-500" />}
                placeholder="Username"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span className="text-gray-700 font-medium">Password</span>}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Password"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </Form.Item>

            <Form.Item className="mb-4">
              <Button
                type="primary"
                htmlType="submit"
                className="w-full px-4 !py-4 !text-lg font-medium !bg-red-500 !border-red-500 hover:!bg-red-600"
              >
                {isLogin ? "Login" : "Register"}
              </Button>
            </Form.Item>
          </Form>

          <div className="my-2 text-center">
              <Text type="secondary">Or sign up with</Text>
              <div className="flex gap-4 justify-center mt-2">
                <Button
                  icon={<GoogleOutlined />}
                  className="!bg-red-500 !text-white hover:!bg-red-600"
                  size="large"
                  shape="round"
                >
                  Google
                </Button>
                <Button
                  icon={<FacebookOutlined />}
                  className="!bg-blue-600 !text-white hover:!bg-blue-700"
                  size="large"
                  shape="round"
                >
                  Facebook
                </Button>
              </div>
            </div>
          <Text type="secondary" className="block text-center mt-2">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <a href={isLogin ? "/register" : "/login"}>
              {isLogin ? "Register now!" : "Login here!"}
            </a>
          </Text>
        </div>

        <div className="w-1/6 flex items-end">
          <img
            src="https://png.pngtree.com/png-clipart/20231025/original/pngtree-cute-blue-robot-waving-hand-3d-element-photo-png-image_13428929.png"
            alt=""
          />
        </div>
      </div>
    </div>
  );
};

export default AuthForm;

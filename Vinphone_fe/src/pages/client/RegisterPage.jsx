import AuthForm from "../../components/client/AuthForm";

const RegisterPage = () => {
  const handleRegister = (values) => {
    console.log("Register values:", values);
  };

  return <AuthForm type="register" onSubmit={handleRegister} />;
};

export default RegisterPage;

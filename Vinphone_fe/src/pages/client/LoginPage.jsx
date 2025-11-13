import AuthForm from "../../components/client/AuthForm";

const LoginPage = () => {
  const handleLogin = (values) => {
    console.log('Login values:', values);
  };

  return <AuthForm type="login" onSubmit={handleLogin} />;
};


export default LoginPage;

import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center p-4">
      <h1 className="text-6xl font-bold text-gray-800">404</h1>
      <h2 className="text-2xl font-semibold text-gray-600 mt-4">Vinphone! Trang bạn tìm kiếm không tồn tại.</h2>
      <p className="text-gray-500 mt-2">Có vẻ như trang này đã bị di chuyển hoặc bạn đã nhập sai đường dẫn.</p>
      <Link to="/" className="mt-6 px-6 py-3 bg-red-600 text-white rounded-lg shadow-md hover:bg-red-700 transition">
        Quay về trang chủ
      </Link>
    </div>
  );
}

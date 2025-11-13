import { useEffect, useState } from "react";
import postApi from "../../api/postApi";
import { message } from "antd";
import { HeartFilled, HeartOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { setTotalFavorites } from "../../redux/favorites";

const FavoriteProduct = ({ productId, isFavoriteInit }) => {
  if (!productId) return null; // Không render nếu không có productId

  const [isFavorite, setIsFavorite] = useState(isFavoriteInit ?? false);

  const dispatch = useDispatch();
  const handleToggleFavorite = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      message.error("Vui lòng đăng nhập để sử dụng tính năng này!");
      return;
    }

    try {
      const response = await postApi.toggleFavorite("product", productId);

      if (response.success) {
        dispatch(setTotalFavorites(response.user_total_favorites));
        setIsFavorite(response.favorited);
        message.success(response.favorited ? "Đã thêm vào yêu thích!" : "Đã bỏ yêu thích!");
      }
    } catch (error) {
      console.error("Error:", error.response?.data || error.message);
      message.error("Lỗi khi cập nhật yêu thích!");
    }
  };

  return (
    <button onClick={handleToggleFavorite} className={isFavorite ? "text-red-500" : "text-gray-500"}>
      {isFavorite ? (
        <HeartFilled className="!text-lg !text-red-500" />
      ) : (
        <HeartOutlined className="!text-lg !text-gray-700" />
      )}
    </button>
  );
};

export default FavoriteProduct;

import { useState } from "react";
import postApi from "../../api/postApi";
import { message } from "antd";

const FavoriteNews = ({ postId, isFavoriteInit }) => {
    if (!postId) {
        console.error("Error: postId is undefined or null");
        return null;
    }
    // console.log("isFavoriteInit:", isFavoriteInit);
    // console.log(postId);
    const [isFavorite, setIsFavorite] = useState(isFavoriteInit);

    const handleToggleFavorite = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            message.error("Vui lòng đăng nhập để sử dụng tính năng này!");
            return;
        }

        try {
            const response = await postApi.toggleFavorite("post", postId);
            console.log("Response:", response);

            if (response.success) {
                const newFavoriteState = !isFavorite; // Đảo trạng thái hiện tại
                setIsFavorite(newFavoriteState);
                message.success(newFavoriteState ? "Đã thêm vào yêu thích!" : "Đã bỏ yêu thích!");
            }
        } catch (error) {
            console.error("Error:", error.response?.data || error.message);
            message.error("Lỗi khi cập nhật yêu thích!");
        }
    };

    return (
        <button 
            onClick={handleToggleFavorite} 
            className={`p-2 rounded-md text-lg ${isFavorite ? "text-red-500" : "text-gray-500"}`}
            aria-label={isFavorite ? "Bỏ yêu thích" : "Thêm yêu thích"}
        >
            {isFavorite ? "❤️ Yêu thích" : "🤍 Yêu thích"}
        </button>
    );
};

export default FavoriteNews;
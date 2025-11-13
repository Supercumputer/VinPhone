import { HeartFilled } from "@ant-design/icons";
import { useEffect, useState } from "react";
import productApi from "../../api/productApi";
import { message, Pagination } from "antd";
import ProductItem from "../../components/client/ProductItem";
import Loading from "../../components/client/Loading";

const FavoritePage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 8; // 8 sản phẩm trên mỗi trang

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const response = await productApi.getUserFavoriteProducts(currentPage, pageSize);
        if (response?.data) {
          setFavorites(response.data);
          setTotalItems(response.total);
        } else {
          throw new Error(response.message || "Không thể lấy danh sách sản phẩm yêu thích.");
        }
      } catch (err) {
        setError(err.message);
        message.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) return <Loading fullscreen />;
  if (error) return <p className="text-center text-red-500">{error}</p>;
  

  return (
    <div className="w-full h-full bg-gray-100">
      <div className="max-w-[1200px] mx-auto bg-white p-4">
        <div className="text-2xl font-semibold flex items-center gap-2 my-6">
          <HeartFilled className="text-red-500" />
          <h1>Sản phẩm yêu thích</h1>
        </div>

        <div>
          {favorites.length > 0 ? (
            <>
              <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {favorites.map((product) => (
                  <ProductItem key={product.id} product={product} />
                ))}
              </ul>

              {/* Phân trang */}
              <div className="flex justify-center mt-6">
                <Pagination
                  current={currentPage}
                  total={totalItems}
                  pageSize={pageSize}
                  onChange={handlePageChange}
                  showSizeChanger={false}
                />
              </div>
            </>
          ) : (
            <p className="text-center">Không có sản phẩm yêu thích nào.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FavoritePage;

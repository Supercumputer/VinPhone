import { useEffect, useState } from "react";
import postCategoryApi from "../../api/postCategoryApi";
import postApi from "../../api/postApi";

const UseNewPage = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [visiblePosts, setVisiblePosts] = useState(3); // Số tin tức hiển thị ban đầu
  const [loading, setLoading] = useState(true);
  const [topCategories, setTopCategories] = useState([]);
  const [latestPosts, setLatestPosts] = useState([]);
  const [randomPosts, setRandomPosts] = useState([]); // Thêm state cho bài viết ngẫu nhiên

  // Hàm lấy ngẫu nhiên các phần tử từ mảng
  const getRandomItems = (array, count) => {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await postCategoryApi.getAll();
        const filtered = response.data.post_categories.filter(
          (category) => category.posts.length > 0
        );

        setCategories(filtered);
        if (filtered.length > 0) setSelectedCategory(filtered[0]);

        // Lấy 3 danh mục có nhiều bài viết nhất
        const sortedCategories = [...filtered].sort(
          (a, b) => b.posts.length - a.posts.length
        );
        setTopCategories(sortedCategories.slice(0, 3));
      } catch (error) {
        console.error("Lỗi khi lấy danh mục bài viết:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchLatestPosts = async () => {
      try {
        const response = await postApi.getAll(1, 20); 
        const posts = response.data.posts;
        setLatestPosts(posts.slice(0, 5)); // 5 bài viết mới nhất
        
        // Lấy 3 bài viết ngẫu nhiên từ danh sách
        setRandomPosts(getRandomItems(posts, 3));
      } catch (error) {
        console.error("Lỗi khi lấy tin tức mới nhất:", error);
      }
    };

    fetchCategories();
    fetchLatestPosts();
  }, []);

  return {
    categories,
    selectedCategory,
    setSelectedCategory,
    setVisiblePosts,
    visiblePosts,
    loading,
    loadMorePosts: () => setVisiblePosts((prev) => prev + 3),
    topCategories,
    latestPosts,
    randomPosts, 
  };
};

export default UseNewPage;
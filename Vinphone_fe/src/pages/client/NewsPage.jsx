import { Link } from "react-router-dom";
import UseNewPage from "../../hooks/client/UseNewPage";
import { EyeOutlined } from '@ant-design/icons';
import Loading from './../../components/client/Loading';

const NewsPage = () => {
  const {
    categories,
    selectedCategory,
    setVisiblePosts,
    setSelectedCategory,
    visiblePosts,
    loading,
    loadMorePosts,
    topCategories,
  } = UseNewPage();

  return (
    <div className="w-full h-full bg-slate-100">
      <div className="p-6 max-w-[1200px] mx-auto bg-white">
          <h2 className="text-2xl font-semibold mb-4">Tin tức</h2>
        {loading ? (
          <Loading fullscreen  />
        ) : (
          <div>
            {/* Tabs danh mục */}
            <div className="flex flex-wrap gap-4 mb-4">
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`cursor-pointer !text-base px-4 py-2 rounded transition-all ${
                    selectedCategory?.id === category.id
                      ? "bg-red-500 text-white"
                      : "bg-gray-200"
                  }`}
                  onClick={() => {
                    setSelectedCategory(category);
                    setVisiblePosts(3);
                  }}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {/* Danh sách tin tức theo danh mục được chọn */}
            {selectedCategory && (
              <div className="mt-4">
                <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {selectedCategory.posts.length > 0 && (
                    <>
                      <div className="md:col-span-2">
                        <Link to={`/tin-tuc/${selectedCategory.posts[0].id}`}>
                          <div className="overflow-hidden rounded">
                            <img
                              src={selectedCategory.posts[0].image}
                              alt={selectedCategory.posts[0].title}
                              className="w-full h-[270px] object-cover mb-2 rounded transition-transform duration-300 ease-in-out hover:scale-105"
                            />
                          </div>
                        </Link>
                        <Link to={`/tin-tuc/${selectedCategory.posts[0].id}`}>
                          <h2 className="text-3xl font-bold my-2 hover:text-red-600">
                            {selectedCategory.posts[0].title}
                          </h2>
                        </Link>
                        <div className="flex gap-2 my-2">
                            <p className="text-md text-gray-500">
                              {new Date(selectedCategory.posts[0].created_at).toLocaleDateString(
                                "vi-VN"
                              )}
                            </p>
                            <p className="text-md text-red-700">{selectedCategory.posts[0].views} <EyeOutlined /></p>
                          </div>
                      </div>

                      <div className="flex flex-col gap-4">
                        {selectedCategory.posts.slice(1, 3).map((post) => (
                          <div key={post.id} className="p-4 border rounded-md">
                            <Link to={`/tin-tuc/${post.id}`}>
                              <div className="overflow-hidden rounded">
                                <img
                                  src={post.image}
                                  alt={post.title}
                                  className="w-full h-32 object-cover mb-2 rounded transition-transform duration-300 ease-in-out hover:scale-105"
                                />
                              </div>
                            </Link>
                            <Link to={`/tin-tuc/${post.id}`}>
                              <p className="text-lg font-semibold my-2 hover:text-red-600">
                                {post.title}
                              </p>
                            </Link>
                            <div className="flex gap-2 my-2">
                            <p className="text-md text-gray-500">
                              {new Date(post.created_at).toLocaleDateString(
                                "vi-VN"
                              )}
                            </p>
                            <p className="text-md text-red-700">{post.views} <EyeOutlined /></p>
                          </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedCategory.posts.slice(3, visiblePosts).map((post) => (
                    <div key={post.id} className="p-4 border rounded-md">
                      <Link to={`/tin-tuc/${post.id}`}>
                        <div className="overflow-hidden rounded">
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-52 object-cover mb-2 rounded transition-transform duration-300 ease-in-out hover:scale-105"
                          />
                        </div>
                      </Link>
                      <Link to={`/tin-tuc/${post.id}`}>
                        <p className="text-lg font-normal my-2 hover:text-red-600">
                          {post.title}
                        </p>
                      </Link>
                      <div className="flex gap-2 my-2">
                        <p className="text-md text-gray-500">
                          {new Date(post.created_at).toLocaleDateString(
                            "vi-VN"
                          )}
                        </p>
                        <p className="text-md text-red-700">
                          {post.views} <EyeOutlined />
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {visiblePosts < selectedCategory.posts.length && (
                  <div className="mt-4 text-center">
                    <button
                      onClick={loadMorePosts}
                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Xem thêm
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Danh mục có nhiều bài viết nhất */}
            <div className="mt-10">
              <h2 className="text-2xl font-semibold mb-4">Tin nổi bật</h2>
              {topCategories.map((category) => (
                <div key={category.id} className="mb-6">
                  <h3 className="text-xl font-medium mb-3">{category.name}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {category.posts
                      .sort(
                        (a, b) =>
                          new Date(b.created_at) - new Date(a.created_at)
                      )
                      .slice(0, 3)
                      .map((post) => (
                        <div key={post.id} className="p-4 border rounded-md">
                          <Link to={`/tin-tuc/${post.id}`}>
                            <div className="overflow-hidden rounded">
                              <img
                                src={post.image}
                                alt={post.title}
                                className="w-full h-52 object-cover mb-2 rounded transition-transform duration-300 ease-in-out hover:scale-105"
                              />
                            </div>
                          </Link>
                          <Link to={`/tin-tuc/${post.id}`}>
                            <p className="text-lg font-normal my-2 hover:text-red-600">
                              {post.title}
                            </p>
                          </Link>
                          <div className="flex gap-2 my-2">
                            <p className="text-md text-gray-500">
                              {new Date(post.created_at).toLocaleDateString(
                                "vi-VN"
                              )}
                            </p>
                            <p className="text-md text-red-700">
                              {post.views} <EyeOutlined />
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsPage;

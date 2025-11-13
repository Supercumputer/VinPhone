import { useState, useEffect, useRef } from "react"; // Add this import
import {
  GroupBestSale30Day,
  GroupHotSale,
  GroupProductNew,
  GroupProductSale,
} from "../../components/client";
import ProductSimilar from "../../components/client/ProductSimilar";
import UseNewPage from "./../../hooks/client/UseNewPage";
import { ArrowUpOutlined, EyeOutlined, LikeOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import BannerMain from "../../components/client/banner/BannerMain";
import BannerExtra from "../../components/client/banner/BannerExtra";
import Loading from "../../components/client/Loading";
import FallingPetals from "../../components/client/FallingEffect";
import { Skeleton, Row, Col } from "antd";

function Home() {
  const { latestPosts, loading: postsLoading } = UseNewPage();
  const { banners, loading: bannersLoading } = useSelector(
    (state) => state.banner
  );
  const [loading, setLoading] = useState({
    initial: true,
    content: true,
    banners: true,
    posts: true,
  });

  const { settings } = useSelector((state) => state.setting);

  useEffect(() => {
    // Simulate initial load
    const timer = setTimeout(() => {
      setLoading((prev) => ({ ...prev, initial: false }));
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Update loading states when data arrives
    setLoading((prev) => ({
      ...prev,
      banners: bannersLoading,
      posts: postsLoading,
      content: bannersLoading || postsLoading,
    }));
  }, [bannersLoading, postsLoading]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const time = date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const day = date.toLocaleDateString("vi-VN");
    return `${time} - ${day}`;
  };

  if (loading.initial) {
    return <Loading fullscreen />;
  }

  return (
    <div  className="relative min-h-screen h-auto overflow-hidden">
     
      {settings?.is_fall_effect === "1" && (
        <FallingPetals
          numItems={parseInt(settings.effect_quantity) || 40}
          size={parseInt(settings.effect_size) || 40}
          speedRange={[
            parseInt(settings.effect_min) || 10,
            parseInt(settings.effect_max) || 15,
          ]}
          imageSrc={settings.effect_link}
        />
      )}

      <div className="fixed top-40 left-0 right-0  pointer-events-none z-20">
        <div className="max-w-[1240px] mx-auto relative h-full">
          {loading.banners ? (
            <>
              <Skeleton.Button
                active
                className="absolute top-10 left-0 w-32 h-32"
              />
              <Skeleton.Button
                active
                className="absolute top-10 right-0 w-32 h-32"
              />
            </>
          ) : (
            <>
              {banners?.banner_home_left && (
                <a
                  href={banners?.banner_home_left[0].link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto"
                >
                  <img
                    src={banners?.banner_home_left[0].image_url}
                    className="absolute top-10 -left-32 w-32 animate-scale-pulse"
                    alt=""
                  />
                </a>
              )}
              {banners?.banner_home_right && (
                <a
                  href={banners?.banner_home_right[0].link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto"
                >
                  <img
                    src={banners?.banner_home_right[0].image_url}
                    className="absolute top-10 -right-32 w-32 animate-scale-pulse"
                    alt=""
                  />
                </a>
              )}
            </>
          )}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto relative z-30">
        <div className="mb-4">
          {loading.banners ? (
            <Skeleton.Image active style={{ width: "100%", height: 300 }} />
          ) : (
            <BannerMain banners={banners?.banner_home_main} />
          )}
        </div>

        <GroupHotSale
          productSpecial={true}
          grid={1}
          priview={4}
          title="Sản phẩm khuyến mãi"
          loading={loading.content}
        />

        {loading.banners ? (
          <Skeleton.Image
            active
            style={{ width: "100%", height: 150 }}
            className="mb-4"
          />
        ) : (
          banners?.banner_home_top && (
            <div className="mb-4">
              <BannerExtra banners={banners?.banner_home_top} />
            </div>
          )
        )}

        <GroupProductSale
          productSpecial={false}
          grid={1}
          priview={4}
          title="Sản phẩm khuyến mãi"
          loading={loading.content}
        />

        {loading.banners ? (
          <Skeleton.Image
            active
            style={{ width: "100%", height: 150 }}
            className="mb-4"
          />
        ) : (
          banners?.banner_home_middle && (
            <div className="mb-4">
              <BannerExtra banners={banners?.banner_home_middle} />
            </div>
          )
        )}

        <GroupProductNew
          productSpecial={false}
          grid={2}
          title="Sản phẩm mới nhất"
          filterValues={{ page: 1, pageSize: 20, sort: "latest" }}
          loading={loading.content}
        />

        <GroupBestSale30Day
          productSpecial={false}
          grid={2}
          title="Được mua nhiều nhất trong 30 ngày qua"
          loading={loading.content}
        />

        {loading.banners ? (
          <Skeleton.Image
            active
            style={{ width: "100%", height: 150 }}
            className="mb-4"
          />
        ) : (
          banners?.banner_home_bottom && (
            <div className="mb-4">
              <BannerExtra banners={banners?.banner_home_bottom} />
            </div>
          )
        )}

        {loading.banners ? (
          <Skeleton.Image
            active
            style={{ width: "100%", height: 150 }}
            className="mb-4"
          />
        ) : (
          banners?.footer_banner && (
            <div className="mb-4">
              <BannerExtra banners={banners?.footer_banner} />
            </div>
          )
        )}

        <div className="bg-white rounded-lg p-6 mb-4">
          {/* Tiêu đề */}
          <h2 className="text-2xl font-semibold mb-4">
            {loading.posts ? (
              <Skeleton.Input active size="large" style={{ width: 200 }} />
            ) : (
              "Tin tức"
            )}
          </h2>

          {/* Danh sách tin tức */}
          {loading.posts ? (
            <Row gutter={[16, 16]}>
              <Col span={16}>
                <Skeleton active paragraph={{ rows: 4 }} />
                <Skeleton active paragraph={{ rows: 4 }} className="mt-4" />
              </Col>
              <Col span={8}>
                <Skeleton active paragraph={{ rows: 2 }} />
                <Skeleton active paragraph={{ rows: 2 }} className="mt-4" />
                <Skeleton active paragraph={{ rows: 2 }} className="mt-4" />
              </Col>
            </Row>
          ) : (
            <div className="grid grid-cols-6 gap-4">
              {/* Cột 1: 2 tin tức */}
              <div className="col-span-4 flex flex-col gap-5">
                {latestPosts.slice(0, 2).map((post) => (
                  <div key={post.id} className="border-2 rounded-lg p-2">
                    <Link to={`/tin-tuc/${post.id}`}>
                      <div className="overflow-hidden rounded-lg group">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-[300px] object-cover rounded-lg transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                    </Link>
                    <Link to={`/tin-tuc/${post.id}`}>
                      <h3 className="text-xl font-semibold hover:text-red-600 mt-2">
                        {post.title}
                      </h3>
                    </Link>
                    <div className="flex justify-between mt-2">
                      <p className="text-base text-gray-600">
                        {formatDate(post.created_at)}
                      </p>
                      <div className="flex text-base items-center gap-2 my-2">
                        <p>{post.views}</p>
                        <EyeOutlined className="text-lg" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cột 2: 3 tin tức */}
              <div className="col-span-2 flex flex-col gap-4">
                {latestPosts.slice(2, 5).map((post) => (
                  <div key={post.id} className="border-2 rounded-lg p-2">
                    <Link to={`/tin-tuc/${post.id}`}>
                      <div className="overflow-hidden rounded-lg group">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-[139px] object-cover rounded-lg transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                    </Link>
                    <Link to={`/tin-tuc/${post.id}`}>
                      <h3 className="text-base font-semibold mt-2 hover:text-red-600">
                        {post.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-gray-600">
                      {formatDate(post.created_at)}
                    </p>
                    <div className="flex text-sm items-center gap-2 my-2">
                      <p>{post.views}</p>
                      <EyeOutlined className="text-base" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nút "Xem thêm" */}
          <div className="text-center mt-6">
            {loading.posts ? (
              <Skeleton.Button active size="large" />
            ) : (
              <Link to="/tin-tuc">
                <button className="px-6 py-2 text-base bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition">
                  Xem thêm
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;

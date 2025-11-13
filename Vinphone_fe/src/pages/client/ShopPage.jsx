import { useSearchParams, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Image, message, Skeleton, Row, Col, Spin } from "antd";
import productApi from "../../api/productApi";
import categoryApi from "../../api/categoryApi";
import BannerShop from "../../components/client/banner/BannerShop";
import { BreadcrumbComponent } from "../../components/shared";
import { useSelector, useDispatch } from "react-redux";
import { setFilterValues } from "../../redux/filterProduct";
import PhoneFilter from "../../components/client/PhoneFilter";
import ProductList from "../../components/client/ProductList";

const ShopPage = () => {
  const dispatch = useDispatch();
  const { slug } = useParams();
  const { banners } = useSelector((state) => state.banner);
  const { filterValues } = useSelector((state) => state.filterProduct);

  const [searchParams, setSearchParams] = useSearchParams();
  const [categoryName, setCategoryName] = useState("");
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState({
    initial: true, // For initial page load
    brands: false,
    products: false,
  });
  const [pagination, setPagination] = useState({
    current: 1,
    per_page: 10,
    total: 0,
  });

  // Fetch brands and set initial filter values
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(prev => ({ ...prev, brands: true }));
        await fetchBrands(slug);
        dispatch(
          setFilterValues({
            ...filterValues,
            category: slug,
            pageSize: 10,
          })
        );
      } catch (error) {
        message.error("Failed to load brands");
      } finally {
        setLoading(prev => ({ ...prev, brands: false }));
      }
    };

    fetchInitialData();
  }, [slug]);

  // Fetch products when filter values change
  useEffect(() => {
    if (!isFirstLoad) {
      const params = {};
      if (filterValues.sort !== "newest") params.sort = filterValues.sort;
      if (filterValues.search) params.search = filterValues.search;
      if (filterValues.page !== 1) params.page = filterValues.page;
      setSearchParams(params);
    }

    const fetchData = async () => {
      try {
        setLoading(prev => ({ ...prev, products: true }));
        await fetchProducts(filterValues);
      } catch (error) {
        message.error("Failed to load products");
      } finally {
        setLoading(prev => ({
          ...prev,
          products: false,
          initial: false
        }));
        if (isFirstLoad) setIsFirstLoad(false);
      }
    };

    fetchData();
  }, [filterValues]);

  const fetchProducts = async (filters) => {
    try {
      const res = await productApi.getProductFilter({ params: filters });
      if (res?.success) {
        setCategoryName(res.data.category || "");
        setProducts(res.data.products || []);
        setPagination({
          current: res.data.current_page || 1,
          per_page: res.data.per_page || 10,
          total: res.data.total || 0,
        });
      }
    } catch (error) {
      console.error("Product fetch error:", error);
      throw error;
    }
  };

  const fetchBrands = async (categorySlug) => {
    try {
      const res = await categoryApi.getBrandsByCategoryId(categorySlug);
      if (res?.success) {
        setBrands(res.data || []);
      }
    } catch (error) {
      console.error("Brand fetch error:", error);
      throw error;
    }
  };

  return (
    <div className="bg-[#F3F4F6]">
      <div className="max-w-[1200px] mx-auto">
        {/* Breadcrumb */}
        <BreadcrumbComponent categoryName={categoryName} />

        {/* Category Title */}
        <h1 className="text-[30px] py-3 font-medium">
          {loading.products ? <Skeleton.Input active size="large" style={{ width: 200 }} /> : categoryName}
        </h1>

        {/* Brands Grid */}

        {
          brands?.length > 0 && (
            <div className="grid grid-cols-5 gap-2 md:grid-cols-10 mb-6">
              {loading.brands
                ? Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton.Button
                    key={`brand-skeleton-${i}`}
                    active
                    style={{ width: "100%", height: 50 }}
                  />
                ))
                : brands?.map((brand) => (
                  <button
                    key={brand.name}
                    onClick={() =>
                      dispatch(
                        setFilterValues({
                          brand:
                            filterValues.brand === brand.name ? "" : brand.name,
                        })
                      )
                    }
                    className={`border bg-white rounded-lg p-2 flex justify-center items-center transition duration-300 ${filterValues.brand === brand.name
                      ? "border-red-500"
                      : "border-gray-300 hover:border-gray-500"
                      }`}
                    disabled={loading.products}
                  >
                    <Image
                      preview={false}
                      src={brand.image}
                      alt={brand.name}
                      className="max-h-5"
                      fallback="https://via.placeholder.com/40"
                    />
                  </button>
                ))}
            </div>)
        }

        {/* Banner - Only show when not loading products */}
        {!loading.products && <BannerShop banners={banners?.banner_shop_main || []} />}

        {/* Main Content */}
        <div className="grid grid-cols-8 gap-4 py-6">
          {/* Filter Sidebar */}
          <div className="col-span-2">
            <PhoneFilter disabled={loading.products} />
          </div>

          {/* Product List */}
          <div className="col-span-6">
            {/* Results Header */}
            <div className="flex justify-between items-center bg-white p-4 mb-4 rounded-md">
              {loading.products ? (
                <Skeleton.Input active size="small" style={{ width: 150 }} />
              ) : (
                <span>
                  Tìm thấy <b>{pagination.total || 0}</b> kết quả
                </span>
              )}

              <div className="flex gap-3 items-center">
                {loading.products ? (
                  <Skeleton.Input active size="small" style={{ width: 200 }} />
                ) : (
                  <>
                    <p className="mb-0 text-base font-medium">Sắp xếp theo:</p>
                    <select
                      className="border p-2"
                      value={filterValues.sort}
                      onChange={(e) =>
                        dispatch(
                          setFilterValues({
                            sort: e.target.value,
                          })
                        )
                      }
                      disabled={loading.products}
                    >
                      <option value="newest">Nổi bật</option>
                      <option value="price_desc">Giá cao đến thấp</option>
                      <option value="price_asc">Giá thấp đến cao</option>
                      <option value="latest">Mới nhất</option>
                      <option value="oldest">Cũ nhất</option>
                      <option value="views_desc">Xem nhiều nhất</option>
                    </select>
                  </>
                )}
              </div>
            </div>

            {/* Product Grid */}
            {loading.products ? (
              <Row gutter={[16, 16]}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <Col span={6} key={`product-skeleton-${i}`}>
                    <Skeleton active avatar paragraph={{ rows: 3 }} />
                  </Col>
                ))}
              </Row>
            ) : (
              <ProductList
                products={products}
                pagination={pagination}
                loading={loading.products}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
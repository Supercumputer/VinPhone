import {
  CarOutlined,
  CreditCardOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  SecurityScanOutlined,
  SwapOutlined,
  TruckOutlined,
} from "@ant-design/icons";
import SlideDetail from "../../components/client/SlideDetail";
import ProductParameters from "../../components/client/ProductParameters";
import ProductBuy from "../../components/client/ProductBuy";
import ProductComments from "../../components/client/ProductComments";
import ProductSimilar from "../../components/client/ProductSimilar";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import productApi from "../../api/productApi";
import { Button, Skeleton, Tabs } from "antd";
import DOMPurify from "dompurify";
import { BreadcrumbComponent } from "../../components/shared";
import UseNewPage from "../../hooks/client/UseNewPage";

const DetailProduct = () => {
  const [data, setData] = useState({});
  const [defaultProduct, setDefaultProduct] = useState({});
  const [relatedVariants, setRelatedVariants] = useState([]);
  const [listVariant, setListVariant] = useState([]);
  const [ratingData, setRatingData] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const { randomPosts } = UseNewPage();
  const { slug } = useParams();

  const [loading, setLoading] = useState({
    initial: true,
    product: false,
    similar: false,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading((prev) => ({ ...prev, product: true }));
        const res = await productApi.getDetail(slug);

        if (res && res.success && Object.keys(res.data).length > 0) {
          setData(res.data.product);
          setDefaultProduct(res.data.defaultVariant);
          setRelatedVariants(res.data.relatedVariants);
          setListVariant(res.data.attributeGroups);
          setRatingData(res.data.reviewStats);
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
      } finally {
        setLoading((prev) => ({
          ...prev,
          product: false,
          initial: false,
        }));
      }
    };

    fetchData();
  }, [slug]);

  const cleanDescription = DOMPurify.sanitize(data?.description);
  const categoryIds = data?.categories?.map((category) => category.id) || [];

  // console.log("_data", data);
  // console.log("_defaultProduct", defaultProduct);

  return (
    <div className="w-full h-full bg-white">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-3">
          <BreadcrumbComponent productName={data?.name} />
        </div>
        <div className="grid grid-cols-7 gap-8">
          <div className="container mx-auto col-span-4">
            <div className="flex justify-end">
              <Link
                to={`/so-sanh?productId=${data?.id}${
                  defaultProduct?.id ? `&variantId=${defaultProduct.id}` : ""
                }&categoryIds=${categoryIds.join(",")}`}
                className="border rounded-md px-2 py-1 text-sm font-medium flex gap-1"
              >
                <SwapOutlined />
                <p>So sánh</p>
              </Link>
            </div>

            {loading.product ? (
              <Skeleton active style={{ width: "100%", height: 300 }} />
            ) : (
              <SlideDetail data={data} defaultProduct={defaultProduct} />
            )}

            {loading.product ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <ProductParameters specifications={data?.specifications} />
            )}

            <div className="border-y border-[#D1D5DB] my-8 py-2">
              <h5 className="text-lg font-semibold">
                Chính sách dành cho sản phẩm
              </h5>
              <div className="grid grid-cols-2 mt-2 text-sm font-medium">
                <div className="flex gap-2">
                  <SecurityScanOutlined className="text-2xl" />
                  <p>Hàng chính hãng - Bảo hành 24 tháng</p>
                </div>
                <div className="flex gap-2">
                  <TruckOutlined className="text-2xl" />
                  <p className="text-blue-600">Giao hàng toàn quốc</p>
                </div>
              </div>
            </div>
          </div>

          {loading.product ? (
            <div className="col-span-3">
              <Skeleton active paragraph={{ rows: 15 }} />
            </div>
          ) : (
            <ProductBuy
              data={data}
              defaultProduct={defaultProduct}
              setDefaultProduct={setDefaultProduct}
              setRelatedVariants={setRelatedVariants}
              relatedVariants={relatedVariants}
              listVariant={listVariant}
            />
          )}
        </div>
      </div>

      <div className="w-full h-full bg-[#F3F4F6] py-4">
        {/* <div className="max-w-[1200px] bg-white mx-auto p-4 rounded-lg mb-4">
          <h1 className="text-[28px] font-semibold mb-4">Chính sách</h1>
          <div className="px-2 text-gray-700 text-sm leading-relaxed grid grid-cols-2 gap-4">
            <div>
              <h2 className="font-semibold text-lg">
                Chính sách bảo hành
              </h2>
              <p>
                - Sản phẩm được bảo hành chính hãng 12-24 tháng tùy từng dòng
                máy. <br />
                - Bảo hành phần cứng, lỗi do nhà sản xuất. <br />- Không bảo
                hành các lỗi do người dùng như rơi vỡ, vô nước, cháy nổ.
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-lg ">
                Chính sách đổi trả
              </h2>
              <p>
                - Đổi trả trong vòng 7 ngày nếu sản phẩm lỗi kỹ thuật từ nhà sản
                xuất. <br />
                - Sản phẩm phải còn nguyên vẹn, đầy đủ hộp và phụ kiện. <br />-
                Không áp dụng đổi trả với sản phẩm bị trầy xước, móp méo, hoặc
                can thiệp phần mềm.
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-lg ">
                Chính sách vận chuyển
              </h2>
              <p>
                - Giao hàng toàn quốc, miễn phí vận chuyển cho đơn hàng từ
                3.500.000đ. <br />
                - Thời gian giao hàng từ 1-5 ngày làm việc tùy khu vực. <br />-
                Kiểm tra hàng trước khi thanh toán (áp dụng cho một số khu vực).
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-lg ">
                Chính sách thanh toán
              </h2>
              <p>
                - Thanh toán khi nhận hàng (COD). <br />
                - Chuyển khoản ngân hàng. <br />- Thanh toán qua ví điện tử
                Momo, ZaloPay, VNPay,...
              </p>
            </div>

          </div>
        </div> */}

        <div className="max-w-[1200px] bg-white mx-auto p-4 rounded-lg grid grid-cols-6 gap-4">
          {/* <div className="col-span-4">
            <h1 className="text-[28px] font-semibold">Thông tin sản phẩm</h1>
            {loading.product ? (
              <Skeleton active paragraph={{ rows: 10 }} />
            ) : (
              <div className="relative mt-2">
                <div
                  className={`relative text-gray-700 text-lg text-justify transition-all duration-300 ${
                    expanded ? "max-h-full" : "max-h-[400px] overflow-hidden"
                  }`}
                  style={
                    !expanded
                      ? {
                          WebkitMaskImage:
                            "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)",
                          maskImage:
                            "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)",
                        }
                      : {}
                  }
                  dangerouslySetInnerHTML={{ __html: cleanDescription }}
                ></div>

                <div className="text-center mt-2">
                  <Button
                    type="link"
                    onClick={() => setExpanded(!expanded)}
                    className="!text-red-500 font-medium hover:!text-red-700 text-base"
                  >
                    {expanded ? "Ẩn bớt" : "Xem thêm"}
                  </Button>
                </div>
              </div>
            )}
            <h1 className="text-[28px] font-semibold mb-4">Chính sách</h1>
          <div className="px-2 text-gray-700 text-sm leading-relaxed grid grid-cols-2 gap-4">
            <div>
              <h2 className="font-semibold text-lg">
                Chính sách bảo hành
              </h2>
              <p>
                - Sản phẩm được bảo hành chính hãng 12-24 tháng tùy từng dòng
                máy. <br />
                - Bảo hành phần cứng, lỗi do nhà sản xuất. <br />- Không bảo
                hành các lỗi do người dùng như rơi vỡ, vô nước, cháy nổ.
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-lg ">
                Chính sách đổi trả
              </h2>
              <p>
                - Đổi trả trong vòng 7 ngày nếu sản phẩm lỗi kỹ thuật từ nhà sản
                xuất. <br />
                - Sản phẩm phải còn nguyên vẹn, đầy đủ hộp và phụ kiện. <br />-
                Không áp dụng đổi trả với sản phẩm bị trầy xước, móp méo, hoặc
                can thiệp phần mềm.
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-lg ">
                Chính sách vận chuyển
              </h2>
              <p>
                - Giao hàng toàn quốc, miễn phí vận chuyển cho đơn hàng từ
                3.500.000đ. <br />
                - Thời gian giao hàng từ 1-5 ngày làm việc tùy khu vực. <br />-
                Kiểm tra hàng trước khi thanh toán (áp dụng cho một số khu vực).
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-lg ">
                Chính sách thanh toán
              </h2>
              <p>
                - Thanh toán khi nhận hàng (COD). <br />
                - Chuyển khoản ngân hàng. <br />- Thanh toán qua ví điện tử
                Momo, ZaloPay, VNPay,...
              </p>
            </div>

          </div>
          </div> */}
          <div className="col-span-4">
            <Tabs
              defaultActiveKey="1"
              className="
              [&_.ant-tabs-nav]:border-none
              [&_.ant-tabs-tab]:!text-black
              [&_.ant-tabs-tab]:!border-none
              [&_.ant-tabs-tab.ant-tabs-tab-active_.ant-tabs-tab-btn]:!text-red-500
              [&_.ant-tabs-tab.ant-tabs-tab-active]:!border-b-2
              [&_.ant-tabs-tab.ant-tabs-tab-active]:!border-red-500
              [&_.ant-tabs-ink-bar]:!bg-red-500
            "
              items={[
                {
                  key: "1",
                  label: (
                    <h2 className="!text-xl font-medium">Thông tin sản phẩm</h2>
                  ),
                  children: loading.product ? (
                    <Skeleton active paragraph={{ rows: 10 }} />
                  ) : (
                    <div className="relative mt-2">
                      <div
                        className={`relative text-gray-700 text-lg text-justify transition-all duration-300 ${
                          expanded
                            ? "max-h-full"
                            : "max-h-[400px] overflow-hidden"
                        }`}
                        style={
                          !expanded
                            ? {
                                WebkitMaskImage:
                                  "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)",
                                maskImage:
                                  "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)",
                              }
                            : {}
                        }
                        dangerouslySetInnerHTML={{ __html: cleanDescription }}
                      ></div>

                      <div className="text-center mt-2">
                        <Button
                          type="link"
                          onClick={() => setExpanded(!expanded)}
                          className="!text-red-500 font-medium hover:!text-red-700 text-base"
                        >
                          {expanded ? "Ẩn bớt" : "Xem thêm"}
                        </Button>
                      </div>
                    </div>
                  ),
                },
                {
                  key: "2",
                  label: <h2 className="!text-xl font-medium">Chính sách</h2>,
                  children: (
                    <div className="px-4 text-gray-700 text-sm leading-relaxed grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white shadow rounded-2xl p-4 flex gap-4">
                        <div className="text-red-500 text-3xl">
                          <SafetyCertificateOutlined />
                        </div>
                        <div>
                          <h2 className="font-semibold text-lg mb-1">
                            Chính sách bảo hành
                          </h2>
                          <p>
                            - Sản phẩm được bảo hành chính hãng 12-24 tháng tùy
                            từng dòng máy. <br />
                            - Bảo hành phần cứng, lỗi do nhà sản xuất. <br />-
                            Không bảo hành các lỗi do người dùng như rơi vỡ, vô
                            nước, cháy nổ.
                          </p>
                        </div>
                      </div>

                      <div className="bg-white shadow rounded-2xl p-4 flex gap-4">
                        <div className="text-red-500 text-3xl">
                          <ReloadOutlined />
                        </div>
                        <div>
                          <h2 className="font-semibold text-lg mb-1">
                            Chính sách đổi trả
                          </h2>
                          <p>
                            - Đổi trả trong vòng 7 ngày nếu sản phẩm lỗi kỹ
                            thuật từ nhà sản xuất. <br />
                            - Sản phẩm phải còn nguyên vẹn, đầy đủ hộp và phụ
                            kiện. <br />- Không áp dụng đổi trả với sản phẩm bị
                            trầy xước, móp méo, hoặc can thiệp phần mềm.
                          </p>
                        </div>
                      </div>

                      <div className="bg-white shadow rounded-2xl p-4 flex gap-4">
                        <div className="text-red-500 text-3xl">
                          <CarOutlined />
                        </div>
                        <div>
                          <h2 className="font-semibold text-lg mb-1">
                            Chính sách vận chuyển
                          </h2>
                          <p>
                            - Giao hàng toàn quốc, miễn phí vận chuyển cho đơn
                            hàng từ 3.500.000đ. <br />
                            - Thời gian giao hàng từ 1-5 ngày làm việc tùy khu
                            vực. <br />- Kiểm tra hàng trước khi thanh toán (áp
                            dụng cho một số khu vực).
                          </p>
                        </div>
                      </div>

                      <div className="bg-white shadow rounded-2xl p-4 flex gap-4">
                        <div className="text-red-500 text-3xl">
                          <CreditCardOutlined />
                        </div>
                        <div>
                          <h2 className="font-semibold text-lg mb-1">
                            Chính sách thanh toán
                          </h2>
                          <p>
                            - Thanh toán khi nhận hàng (COD). <br />
                            - Chuyển khoản ngân hàng. <br />- Thanh toán qua ví
                            điện tử Momo, ZaloPay, VNPay,...
                          </p>
                        </div>
                      </div>
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <div className="col-span-2 flex flex-col gap-3 p-2">
            {loading.product ? (
              <Skeleton active paragraph={{ rows: 4 }} />
            ) : (
              randomPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-start gap-3 border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow duration-200"
                >
                  <Link
                    to={`/tin-tuc/${post.id}`}
                    className="flex-shrink-0 w-24 h-20 overflow-hidden rounded-md"
                  >
                    <img
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      src={post.image}
                      alt={post.title}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/tin-tuc/${post.id}`} className="block">
                      <p className="text-gray-800 font-medium hover:text-red-600 line-clamp-2 leading-snug">
                        {post.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(post.created_at).toLocaleDateString("vi-VN")}
                      </p>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-[#F3F4F6] pb-4">
        {!loading.product && (
          <ProductComments ratingData={ratingData} productId={data?.id} />
        )}
      </div>

      {!loading.product && (
        <ProductSimilar
          brand={data?.brand?.name}
          id={data?.id}
          setLoading={setLoading}
        />
      )}
    </div>
  );
};

export default DetailProduct;

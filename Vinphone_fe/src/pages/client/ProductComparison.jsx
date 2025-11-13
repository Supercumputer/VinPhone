
// import { useEffect, useMemo, useRef, useState } from "react";
// import { Button, Card, Drawer, Input, Skeleton, Space, Typography } from "antd";
// import { ArrowRightOutlined, CloseOutlined, PlusOutlined, RobotOutlined } from "@ant-design/icons";
// import { useLocation, Link } from "react-router-dom";
// import productApi from "../../api/productApi";
// import { formatCurrency } from "../../utils/formatCurency";
// import { handlerAI } from "../../utils/handlerAi";
// import { useSelector } from "react-redux";
// const useQuery = () => {
//   return new URLSearchParams(useLocation().search);
// };

// const ProductComparison = () => {
//   const query = useQuery();
//   const productId = query.get("productId");
//   const variantId = query.get("variantId");
//   const categoryIds = useMemo(
//     () => query.get("categoryIds")?.split(",").map(Number) || [],
//     [query]
//   );

//   const [products, setProducts] = useState([]);
//   const [selectedProducts, setSelectedProducts] = useState([null, null, null]);
//   const [tempSelectedProducts, setTempSelectedProducts] = useState([null, null, null]);
//   const [showSearch, setShowSearch] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");

//   const { settings } = useSelector((state) => state.setting);

//   const hasFetchedData = useRef(false);

//   useEffect(() => {
//     if (categoryIds.length > 0 && !hasFetchedData.current) {
//       hasFetchedData.current = true;
//       (async () => {
//         try {
//           const res = await productApi.getComparison(categoryIds);
//           console.log("Gọi API :", res);
//           if (res?.status === "success" && Array.isArray(res.data)) {
//             setProducts(res.data);
//             localStorage.setItem("productComparisonData", JSON.stringify(res.data));
//           } else {
//             console.error("Dữ liệu trả về không hợp lệ");
//           }
//         } catch (error) {
//           console.error("Lỗi khi gọi API:", error);
//         }
//       })();
//     }
//   }, [categoryIds]);

//   useEffect(() => {
//     const storedData = localStorage.getItem("productComparisonData");
//     const storedSelectedProducts = localStorage.getItem("selectedProducts");

//     if (storedData) {
//       try {
//         setProducts(JSON.parse(storedData));
//       } catch (error) {
//         console.error("Lỗi khi parse dữ liệu từ localStorage:", error);
//       }
//     }

//     if (storedSelectedProducts) {
//       try {
//         const parsedSelectedProducts = JSON.parse(storedSelectedProducts);
//         setTempSelectedProducts(parsedSelectedProducts);
//         setSelectedProducts(parsedSelectedProducts);
//       } catch (error) {
//         console.error("Lỗi khi parse selectedProducts từ localStorage:", error);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     return () => {
//       localStorage.removeItem("productComparisonData");
//       localStorage.removeItem("selectedProducts");
//       setProducts([]);
//       setSelectedProducts([null, null, null]);
//       setTempSelectedProducts([null, null, null]);
//     };
//   }, []);

//   useEffect(() => {
//     if (!productId || !products.length) return;

//     const selectedProduct = products.find((p) => p.id === parseInt(productId));
//     if (!selectedProduct) return;

//     let productToAdd = { ...selectedProduct };

//     if (variantId && selectedProduct.product_variants) {
//       const selectedVariant = selectedProduct.product_variants.find(
//         (v) => v.id === parseInt(variantId)
//       );
//       if (selectedVariant) {
//         productToAdd = {
//           ...selectedProduct,
//           price: selectedVariant.price,
//           sale_price: selectedVariant.salePrice, // Sửa thành salePrice để khớp API
//           sale_percent: selectedVariant.salePercent, // Sửa thành salePercent để khớp API
//           name: selectedProduct.name,
//           img_path: selectedProduct.img_path,
//           specifications: selectedProduct.specifications,
//           product_variants: selectedProduct.product_variants,
//         };
//       }
//     }

//     setTempSelectedProducts((prev) => {
//       const isProductAlreadyAdded = prev.some((p) => p?.id === productToAdd.id);
//       if (isProductAlreadyAdded) return prev;

//       const emptyIndex = prev.findIndex((p) => p === null);
//       if (emptyIndex === -1) return prev;

//       const newSelection = [...prev];
//       newSelection[emptyIndex] = productToAdd;
//       localStorage.setItem("selectedProducts", JSON.stringify(newSelection));
//       return newSelection;
//     });

//     setSelectedProducts((prev) => {
//       const isProductAlreadyAdded = prev.some((p) => p?.id === productToAdd.id);
//       if (isProductAlreadyAdded) return prev;

//       const emptyIndex = prev.findIndex((p) => p === null);
//       if (emptyIndex === -1) return prev;

//       const newSelection = [...prev];
//       newSelection[emptyIndex] = productToAdd;
//       return newSelection;
//     });
//   }, [productId, variantId, products]);

//   const addProduct = (product) => {
//     setTempSelectedProducts((prev) => {
//       const isProductAlreadyAdded = prev.some((p) => p?.id === product.id);
//       if (isProductAlreadyAdded) return prev;

//       const emptyIndex = prev.findIndex((p) => p === null);
//       if (emptyIndex === -1) return prev;

//       const newSelection = [...prev];
//       newSelection[emptyIndex] = product;
//       localStorage.setItem("selectedProducts", JSON.stringify(newSelection));
//       return newSelection;
//     });
//   };

//   const removeProduct = (index) => {
//     setTempSelectedProducts((prev) => {
//       const newSelection = [...prev];
//       newSelection[index] = null;
//       localStorage.setItem("selectedProducts", JSON.stringify(newSelection));
//       return newSelection;
//     });

//     setSelectedProducts((prev) => {
//       const newSelection = [...prev];
//       newSelection[index] = null;
//       return newSelection;
//     });
//   };

//   const applyComparison = () => {
//     setSelectedProducts([...tempSelectedProducts]);
//     setShowSearch(false);
//   };

//   const filteredProducts = useMemo(() => {
//     return products.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
//   }, [products, searchTerm]);


//   const renderPrice = (product) => {
//     // Kiểm tra nếu có variantId từ URL và sản phẩm có biến thể
//     if (variantId && product.type === "variable" && product.product_variants?.length > 0) {
//       const selectedVariant = product.product_variants.find(v => v.id === parseInt(variantId));
//       if (selectedVariant) {
//         return (
//           <div className="flex gap-2 items-center justify-end my-2">
//             <p className=" text-red-500 font-semibold">
//               {product.sale_percent
//                 ? formatCurrency(product.price * (1 - product.sale_percent / 100))
//                 : product.sale_price
//                   ? formatCurrency(product.sale_price)
//                   : formatCurrency(product.price)}
//             </p>
//             {(product.sale_percent || product.sale_price) && (
//               <p className="text-base font-medium line-through text-gray-600">
//                 {formatCurrency(product.price)}
//               </p>
//             )}
//           </div>
//         );
//       }
//     }

//     if (product.type === "variable" && product.product_variants?.length > 0) {
//       // Tính toán giá sau giảm cho từng biến thể
//       const finalPrices = product.product_variants.map(variant => {
//         const price = parseFloat(variant.price);

//         // Ưu tiên salePrice trước, sau đó đến salePercent
//         if (variant.salePrice) {
//           return parseFloat(variant.salePrice);
//         }
//         if (variant.salePercent) {
//           return price * (1 - variant.salePercent / 100);
//         }
//         return price;
//       });

//       // Tìm min và max price sau khi đã áp dụng giảm giá
//       const minPrice = Math.min(...finalPrices);
//       const maxPrice = Math.max(...finalPrices);

//       return (
//         <div className="flex gap-2 items-center justify-end my-2">
//           <p className="text-red-500 font-semibold">
//             {formatCurrency(minPrice)} - {formatCurrency(maxPrice)}
//           </p>
//         </div>
//       );
//     }

//     // Xử lý sản phẩm thường (type = "simple")
//     return (
//       <div className="flex gap-2 items-center justify-end my-2">
//         <p className="text-red-500 font-semibold">
//           {product.sale_percent
//             ? formatCurrency(product.price * (1 - product.sale_percent / 100))
//             : product.sale_price
//               ? formatCurrency(product.sale_price)
//               : formatCurrency(product.price)}
//         </p>
//         {(product.sale_percent || product.sale_price) && (
//           <p className="text-base font-medium line-through text-gray-600">
//             {formatCurrency(product.price)}
//           </p>
//         )}
//       </div>
//     );
//   };

//   const [loadingCompare, setLoadingCompare] = useState(false);
//   const [compareResult, setCompareResult] = useState(null);

//   const handlerCompare = async (action, apiKey, model, data, type) => {

//     setLoadingCompare(true);

//     try {
//       let res = await handlerAI({
//         action: action,
//         apiKey: apiKey,
//         model: model,
//         prompt: JSON.stringify(data),
//         descriptionType: type,
//       })

//       console.log("res", res);

//       if (res && res.success) {
//         setCompareResult(res.data);
//       }

//     } catch (error) {
//       return {
//         success: false,
//         message: error.message,
//       }

//     } finally {
//       setLoadingCompare(false);
//     }
//   }

//   let dkShowCompareAi = () => {

//     let listProduct = JSON.parse(localStorage.getItem("selectedProducts"));

//     if (!listProduct) return false;

//     if (listProduct.length > 2) {

//       if (settings?.keyChatGPT && settings?.is_usedkey_GPT == "1" || settings?.keyGemini && settings?.is_used_Key_gemini == "1") {
//         return true;
//       }
//     }

//     return false;
//   }

//   useEffect(() => {

//     if (!dkShowCompareAi()) return;

//     let newListCompare = JSON.parse(localStorage.getItem("selectedProducts")).filter((item) => item !== null);

//     if (settings?.keyChatGPT && settings?.is_usedkey_GPT == "1") {
//       handlerCompare(
//         "GPT",
//         settings?.keyChatGPT,
//         "gpt-3.5-turbo",
//         newListCompare,
//         "compare"
//       )
//     } else if (settings?.keyGemini && settings?.is_used_Key_gemini == "1") {
//       handlerCompare(
//         "Gemini",
//         settings?.keyGemini,
//         "gemini-1.5-pro",
//         newListCompare,
//         "compare"
//       )
//     }

//   }, [localStorage.getItem("selectedProducts")])

//   return (
//     <div className="w-full h-full bg-white">
//       <div className="max-w-[1200px] mx-auto py-8 px-4 grid grid-cols-4 gap-4">
//         <div className="col-span-1">
//           <h1 className="text-3xl font-medium">So sánh sản phẩm</h1>
//           <div className="flex flex-col mt-6 text-gray-500">
//             {selectedProducts.map((product, index) => (
//               <div key={index} className="flex items-center mb-2">
//                 {product && (
//                   <>
//                     <h4 className="text-base">{product.name}</h4>
//                     <Button
//                       type="text"
//                       icon={<CloseOutlined />}
//                       onClick={() => removeProduct(index)}
//                     />
//                   </>
//                 )}
//               </div>
//             ))}
//             {selectedProducts.some((p) => p === null) && (
//               <Button
//                 type="text"
//                 icon={<PlusOutlined />}
//                 onClick={() => {
//                   setTempSelectedProducts([...selectedProducts]);
//                   setShowSearch(true);
//                 }}
//                 className="text-lg font-medium !bg-none hover:!bg-none"
//               >
//                 Thêm sản phẩm
//               </Button>
//             )}
//           </div>
//         </div>

//         <div className="col-span-3 flex justify-between gap-2">
//           {selectedProducts.map((product, index) => (
//             <div
//               key={index}
//               className="w-1/3 border border-gray-300 rounded-md flex flex-col items-center justify-between relative p-3"
//             >
//               {product ? (
//                 <>
//                   <Button
//                     type="text"
//                     icon={<CloseOutlined />}
//                     className="absolute top-2 right-2 z-10"
//                     onClick={() => removeProduct(index)}
//                   />
//                   <img
//                     src={product.img_path}
//                     alt={product.name}
//                     className="w-[144px] h-[144px] object-cover"
//                   />
//                   <div className="flex-1 mt-4 w-full flex flex-col items-start text-center">
//                     <p className="font-normal text-lg text-gray-700 line-clamp-2">
//                       {product.name}
//                     </p>
//                     {renderPrice(product)}

//                     <Link to={`/product/${product.slug}`} className="py-2 bg-red-600 w-full rounded-md text-base font-medium hover:bg-red-700 text-white">
//                       Mua ngay
//                     </Link>


//                   </div>
//                 </>
//               ) : (
//                 <div className="flex flex-col gap-2 my-16">
//                   <button
//                     onClick={() => setShowSearch(true)}
//                     className="h-full flex text-2xl items-center justify-center p-8 border rounded-md"
//                   >
//                     <PlusOutlined />
//                   </button>
//                   <p className="text-base text-gray-600">Thêm sản phẩm</p>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>

//       <div className="max-w-[1200px] mx-auto py-8 px-4">
//         <h1 className="text-2xl font-medium">Tất cả thông số</h1>
//         {products.length > 0 ? (
//           <>
//             <table className="w-full mt-4">
//               <thead>
//                 <tr>
//                   <th className="p-4 border-b border-gray-300 text-left">
//                     Thông số
//                   </th>
//                   {selectedProducts.map(
//                     (product, index) =>
//                       product && (
//                         <th
//                           key={index}
//                           className="p-4 border-b border-gray-300 text-xl font-medium text-center"
//                         >
//                           {product.name}
//                         </th>
//                       )
//                   )}
//                 </tr>
//               </thead>
//               <tbody>
//                 {Array.from(
//                   new Set(
//                     selectedProducts
//                       .filter((product) => product)
//                       .flatMap((product) => product.specifications?.map((s) => s.specification_id))
//                   )
//                 ).map((specId) => {
//                   const specName =
//                     selectedProducts
//                       .find((product) =>
//                         product?.specifications?.some((s) => s.specification_id === specId)
//                       )
//                       ?.specifications?.find((s) => s.specification_id === specId)?.name || "Thông số khác";

//                   return (
//                     <tr key={specId}>
//                       <td className="p-4 border-b border-gray-300 text-base font-medium">
//                         {specName}
//                       </td>
//                       {selectedProducts.map((product, idx) => (
//                         <td
//                           key={idx}
//                           className="p-4 border-b text-base text-gray-600 border-gray-300 text-center"
//                         >
//                           {product?.specifications?.find(
//                             (s) => s.specification_id === specId
//                           )?.value || ""}
//                         </td>
//                       ))}
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </>
//         ) : (
//           <div className="flex justify-center items-center my-8 mx-auto">
//             <p className="text-lg font-medium">
//               Hãy thêm sản phẩm để bắt đầu so sánh
//             </p>
//           </div>
//         )}

//         {
//           dkShowCompareAi() && (

//             <div className="mt-12">
//               <Card
//                 className="shadow-sm border-none"
//                 title={
//                   <Space>
//                     <RobotOutlined className="text-blue-500 text-xl" />
//                     <Typography.Title level={3} className="m-0">
//                       Đánh Giá Từ AI
//                     </Typography.Title>
//                   </Space>
//                 }
//               >
//                 {loadingCompare ? (
//                   <Skeleton active paragraph={{ rows: 2 }} />
//                 ) : compareResult ? (
//                   <Typography.Text className="text-lg text-gray-700">
//                     {compareResult}
//                   </Typography.Text>
//                 ) : (
//                   <Typography.Text className="text-lg text-gray-500">
//                     Chưa có đánh giá. Vui lòng chọn sản phẩm để so sánh.
//                   </Typography.Text>
//                 )}
//               </Card>
//             </div>)
//         }

//       </div>

//       <Drawer
//         title={<h2 className="text-lg font-semibold">Chọn sản phẩm so sánh</h2>}
//         placement="right"
//         closable
//         onClose={() => setShowSearch(false)}
//         open={showSearch}
//         width={600}
//       >
//         <Input
//           placeholder="Nhập sản phẩm bạn muốn so sánh..."
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           className="mb-4"
//         />
//         <div className="max-h-[400px] overflow-y-auto">
//           {filteredProducts.map((product) => (
//             <div
//               key={product.id}
//               className="flex items-center justify-between p-3 border-b"
//             >
//               <div className="flex items-center gap-3">
//                 <img
//                   src={product.img_path}
//                   alt={product.name}
//                   className="h-12 w-12 object-cover"
//                 />
//                 <span className="text-base">{product.name}</span>
//               </div>
//               <Button
//                 type="primary"
//                 danger
//                 icon={<PlusOutlined />}
//                 onClick={() => addProduct(product)}
//                 disabled={tempSelectedProducts.some(
//                   (p) => p?.id === product.id
//                 )}
//               />
//             </div>
//           ))}
//         </div>
//         <div className="absolute bottom-0 left-0 w-full bg-white p-4 border-t shadow-md">
//           <div className="grid grid-cols-3 gap-2 max-h-[120px] overflow-y-auto">
//             {tempSelectedProducts.map(
//               (product, index) =>
//                 product && (
//                   <div
//                     key={index}
//                     className="flex items-center gap-2 p-2 border rounded"
//                   >
//                     <img
//                       src={product.img_path}
//                       alt={product.name}
//                       className="h-10 w-10 object-cover"
//                     />
//                     <span className="text-sm">{product.name}</span>
//                     <Button
//                       type="text"
//                       icon={<CloseOutlined />}
//                       onClick={() => removeProduct(index)}
//                     />
//                   </div>
//                 )
//             )}
//           </div>
//           <div className="mt-2 flex gap-2">
//             <Button
//               className="flex-1 max-w-[20%] h-12 font-medium"
//               onClick={() => setTempSelectedProducts([null, null, null])}
//             >
//               Bỏ chọn tất cả
//             </Button>
//             <Button
//               className="flex-[4] max-w-[80%] h-12 !bg-red-600 text-lg font-semibold"
//               type="primary"
//               onClick={applyComparison}
//             >
//               So sánh ngay
//             </Button>
//           </div>
//         </div>
//       </Drawer>
//     </div>
//   );
// };

// export default ProductComparison;
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Drawer, Input, Skeleton, Space, Typography } from "antd";
import { ArrowRightOutlined, CloseOutlined, PlusOutlined, RobotOutlined } from "@ant-design/icons";
import { useLocation, Link } from "react-router-dom";
import productApi from "../../api/productApi";
import { formatCurrency } from "../../utils/formatCurency";
import { handlerAI } from "../../utils/handlerAi";
import { useSelector } from "react-redux";

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

const ProductComparison = () => {
  const query = useQuery();
  const productId = query.get("productId");
  const variantId = query.get("variantId");
  const categoryIds = useMemo(
    () => query.get("categoryIds")?.split(",").map(Number) || [],
    [query]
  );

  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([null, null, null]);
  const [tempSelectedProducts, setTempSelectedProducts] = useState([null, null, null]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { settings } = useSelector((state) => state.setting);

  const hasFetchedData = useRef(false);

  useEffect(() => {
    if (categoryIds.length > 0 && !hasFetchedData.current) {
      hasFetchedData.current = true;
      (async () => {
        try {
          const res = await productApi.getComparison(categoryIds);
          console.log("Gọi API :", res);
          if (res?.status === "success" && Array.isArray(res.data)) {
            setProducts(res.data);
            localStorage.setItem("productComparisonData", JSON.stringify(res.data));
          } else {
            console.error("Dữ liệu trả về không hợp lệ");
          }
        } catch (error) {
          console.error("Lỗi khi gọi API:", error);
        }
      })();
    }
  }, [categoryIds]);

  useEffect(() => {
    const storedData = localStorage.getItem("productComparisonData");
    const storedSelectedProducts = localStorage.getItem("selectedProducts");

    if (storedData) {
      try {
        setProducts(JSON.parse(storedData));
      } catch (error) {
        console.error("Lỗi khi parse dữ liệu từ localStorage:", error);
      }
    }

    if (storedSelectedProducts) {
      try {
        const parsedSelectedProducts = JSON.parse(storedSelectedProducts);
        setTempSelectedProducts(parsedSelectedProducts);
        setSelectedProducts(parsedSelectedProducts);
      } catch (error) {
        console.error("Lỗi khi parse selectedProducts từ localStorage:", error);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      localStorage.removeItem("productComparisonData");
      localStorage.removeItem("selectedProducts");
      setProducts([]);
      setSelectedProducts([null, null, null]);
      setTempSelectedProducts([null, null, null]);
    };
  }, []);

  useEffect(() => {
    if (!productId || !products.length) return;

    const selectedProduct = products.find((p) => p.id === parseInt(productId));
    if (!selectedProduct) return;

    let productToAdd = { ...selectedProduct };

    if (variantId && selectedProduct.product_variants) {
      const selectedVariant = selectedProduct.product_variants.find(
        (v) => v.id === parseInt(variantId)
      );
      if (selectedVariant) {
        productToAdd = {
          ...selectedProduct,
          price: selectedVariant.price,
          sale_price: selectedVariant.salePrice,
          sale_percent: selectedVariant.salePercent,
          name: selectedProduct.name,
          img_path: selectedProduct.img_path,
          specifications: selectedProduct.specifications,
          product_variants: selectedProduct.product_variants,
        };
      }
    }

    setTempSelectedProducts((prev) => {
      const isProductAlreadyAdded = prev.some((p) => p?.id === productToAdd.id);
      if (isProductAlreadyAdded) return prev;

      const emptyIndex = prev.findIndex((p) => p === null);
      if (emptyIndex === -1) return prev;

      const newSelection = [...prev];
      newSelection[emptyIndex] = productToAdd;
      localStorage.setItem("selectedProducts", JSON.stringify(newSelection));
      return newSelection;
    });

    setSelectedProducts((prev) => {
      const isProductAlreadyAdded = prev.some((p) => p?.id === productToAdd.id);
      if (isProductAlreadyAdded) return prev;

      const emptyIndex = prev.findIndex((p) => p === null);
      if (emptyIndex === -1) return prev;

      const newSelection = [...prev];
      newSelection[emptyIndex] = productToAdd;
      return newSelection;
    });
  }, [productId, variantId, products]);

  const addProduct = (product) => {
    setTempSelectedProducts((prev) => {
      const isProductAlreadyAdded = prev.some((p) => p?.id === product.id);
      if (isProductAlreadyAdded) return prev;

      const emptyIndex = prev.findIndex((p) => p === null);
      if (emptyIndex === -1) return prev;

      const newSelection = [...prev];
      newSelection[emptyIndex] = product;
      localStorage.setItem("selectedProducts", JSON.stringify(newSelection));
      return newSelection;
    });
  };

  const removeProduct = (index) => {
    setTempSelectedProducts((prev) => {
      const newSelection = [...prev];
      newSelection[index] = null;
      localStorage.setItem("selectedProducts", JSON.stringify(newSelection));
      return newSelection;
    });

    setSelectedProducts((prev) => {
      const newSelection = [...prev];
      newSelection[index] = null;
      return newSelection;
    });
  };

  const applyComparison = () => {
    setSelectedProducts([...tempSelectedProducts]);
    setShowSearch(false);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [products, searchTerm]);

  const renderPrice = (product) => {
    // Nếu sản phẩm có biến thể (type = "variable")
    if (product.type === "variable" && product.product_variants?.length > 0) {
      // Tính toán giá sau giảm cho từng biến thể
      const finalPrices = product.product_variants.map((variant) => {
        const price = parseFloat(variant.price);

        // Ưu tiên salePrice trước, sau đó đến salePercent
        if (variant.salePrice) {
          return parseFloat(variant.salePrice);
        }
        if (variant.salePercent) {
          return price * (1 - variant.salePercent / 100);
        }
        return price;
      });

      // Tìm min và max price sau khi đã áp dụng giảm giá
      const minPrice = Math.min(...finalPrices);
      const maxPrice = Math.max(...finalPrices);

      // Nếu min và max bằng nhau, chỉ hiển thị 1 giá
      if (minPrice === maxPrice) {
        return (
          <div className="flex gap-2 items-center justify-end my-2">
            <p className="text-red-500 font-semibold">{formatCurrency(minPrice)}</p>
          </div>
        );
      }

      return (
        <div className="flex gap-2 items-center justify-end my-2">
          <p className="text-red-500 font-semibold">
            {formatCurrency(minPrice)} - {formatCurrency(maxPrice)}
          </p>
        </div>
      );
    }

    // Xử lý sản phẩm thường (type = "simple")
    return (
      <div className="flex gap-2 items-center justify-end my-2">
        <p className="text-red-500 font-semibold">
          {product.sale_percent
            ? formatCurrency(product.price * (1 - product.sale_percent / 100))
            : product.sale_price
            ? formatCurrency(product.sale_price)
            : formatCurrency(product.price)}
        </p>
        {(product.sale_percent || product.sale_price) && (
          <p className="text-base font-medium line-through text-gray-600">
            {formatCurrency(product.price)}
          </p>
        )}
      </div>
    );
  };

  const [loadingCompare, setLoadingCompare] = useState(false);
  const [compareResult, setCompareResult] = useState(null);

  const handlerCompare = async (action, apiKey, model, data, type) => {
    setLoadingCompare(true);

    try {
      let res = await handlerAI({
        action: action,
        apiKey: apiKey,
        model: model,
        prompt: JSON.stringify(data),
        descriptionType: type,
      });

      console.log("res", res);

      if (res && res.success) {
        setCompareResult(res.data);
      }
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    } finally {
      setLoadingCompare(false);
    }
  };

  let dkShowCompareAi = () => {
    let listProduct = JSON.parse(localStorage.getItem("selectedProducts"));

    if (!listProduct) return false;

    if (listProduct.length > 2) {
      if (
        (settings?.keyChatGPT && settings?.is_usedkey_GPT == "1") ||
        (settings?.keyGemini && settings?.is_used_Key_gemini == "1")
      ) {
        return true;
      }
    }

    return false;
  };

  useEffect(() => {
    if (!dkShowCompareAi()) return;

    let newListCompare = JSON.parse(localStorage.getItem("selectedProducts")).filter(
      (item) => item !== null
    );

    if (settings?.keyChatGPT && settings?.is_usedkey_GPT == "1") {
      handlerCompare("GPT", settings?.keyChatGPT, "gpt-3.5-turbo", newListCompare, "compare");
    } else if (settings?.keyGemini && settings?.is_used_Key_gemini == "1") {
      handlerCompare(
        "Gemini",
        settings?.keyGemini,
        "gemini-1.5-pro",
        newListCompare,
        "compare"
      );
    }
  }, [localStorage.getItem("selectedProducts")]);

  return (
    <div className="w-full h-full bg-white">
      <div className="max-w-[1200px] mx-auto py-8 px-4 grid grid-cols-4 gap-4">
        <div className="col-span-1">
          <h1 className="text-3xl font-medium">So sánh sản phẩm</h1>
          <div className="flex flex-col mt-6 text-gray-500">
            {selectedProducts.map((product, index) => (
              <div key={index} className="flex items-center mb-2">
                {product && (
                  <>
                    <h4 className="text-base">{product.name}</h4>
                    <Button
                      type="text"
                      icon={<CloseOutlined />}
                      onClick={() => removeProduct(index)}
                    />
                  </>
                )}
              </div>
            ))}
            {selectedProducts.some((p) => p === null) && (
              <Button
                type="text"
                icon={<PlusOutlined />}
                onClick={() => {
                  setTempSelectedProducts([...selectedProducts]);
                  setShowSearch(true);
                }}
                className="text-lg font-medium !bg-none hover:!bg-none"
              >
                Thêm sản phẩm
              </Button>
            )}
          </div>
        </div>

        <div className="col-span-3 flex justify-between gap-2">
          {selectedProducts.map((product, index) => (
            <div
              key={index}
              className="w-1/3 border border-gray-300 rounded-md flex flex-col items-center justify-between relative p-3"
            >
              {product ? (
                <>
                  <Button
                    type="text"
                    icon={<CloseOutlined />}
                    className="absolute top-2 right-2 z-10"
                    onClick={() => removeProduct(index)}
                  />
                  <img
                    src={product.img_path}
                    alt={product.name}
                    className="w-[144px] h-[144px] object-cover"
                  />
                  <div className="flex-1 mt-4 w-full flex flex-col items-start text-center">
                    <p className="font-normal text-lg text-gray-700 line-clamp-2">
                      {product.name}
                    </p>
                    {renderPrice(product)}

                    <Link
                      to={`/product/${product.slug}`}
                      className="py-2 bg-red-600 w-full rounded-md text-base font-medium hover:bg-red-700 text-white"
                    >
                      Mua ngay
                    </Link>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-2 my-16">
                  <button
                    onClick={() => setShowSearch(true)}
                    className="h-full flex text-2xl items-center justify-center p-8 border rounded-md"
                  >
                    <PlusOutlined />
                  </button>
                  <p className="text-base text-gray-600">Thêm sản phẩm</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto py-8 px-4">
        <h1 className="text-2xl font-medium">Tất cả thông số</h1>
        {products.length > 0 ? (
          <>
            <table className="w-full mt-4">
              <thead>
                <tr>
                  <th className="p-4 border-b border-gray-300 text-left">Thông số</th>
                  {selectedProducts.map(
                    (product, index) =>
                      product && (
                        <th
                          key={index}
                          className="p-4 border-b border-gray-300 text-xl font-medium text-center"
                        >
                          {product.name}
                        </th>
                      )
                  )}
                </tr>
              </thead>
              <tbody>
                {Array.from(
                  new Set(
                    selectedProducts
                      .filter((product) => product)
                      .flatMap((product) =>
                        product.specifications?.map((s) => s.specification_id)
                      )
                  )
                ).map((specId) => {
                  const specName =
                    selectedProducts
                      .find((product) =>
                        product?.specifications?.some((s) => s.specification_id === specId)
                      )
                      ?.specifications?.find((s) => s.specification_id === specId)?.name ||
                    "Thông số khác";

                  return (
                    <tr key={specId}>
                      <td className="p-4 border-b border-gray-300 text-base font-medium">
                        {specName}
                      </td>
                      {selectedProducts.map((product, idx) => (
                        <td
                          key={idx}
                          className="p-4 border-b text-base text-gray-600 border-gray-300 text-center"
                        >
                          {product?.specifications?.find(
                            (s) => s.specification_id === specId
                          )?.value || ""}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        ) : (
          <div className="flex justify-center items-center my-8 mx-auto">
            <p className="text-lg font-medium">Hãy thêm sản phẩm để bắt đầu so sánh</p>
          </div>
        )}

        {dkShowCompareAi() && (
          <div className="mt-12">
            <Card
              className="shadow-sm border-none"
              title={
                <Space>
                  <RobotOutlined className="text-blue-500 text-xl" />
                  <Typography.Title level={3} className="m-0">
                    Đánh Giá Từ AI
                  </Typography.Title>
                </Space>
              }
            >
              {loadingCompare ? (
                <Skeleton active paragraph={{ rows: 2 }} />
              ) : compareResult ? (
                <Typography.Text className="text-lg text-gray-700">
                  {compareResult}
                </Typography.Text>
              ) : (
                <Typography.Text className="text-lg text-gray-500">
                  Chưa có đánh giá. Vui lòng chọn sản phẩm để so sánh.
                </Typography.Text>
              )}
            </Card>
          </div>
        )}
      </div>

      <Drawer
        title={<h2 className="text-lg font-semibold">Chọn sản phẩm so sánh</h2>}
        placement="right"
        closable
        onClose={() => setShowSearch(false)}
        open={showSearch}
        width={600}
      >
        <Input
          placeholder="Nhập sản phẩm bạn muốn so sánh..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-4"
        />
        <div className="max-h-[400px] overflow-y-auto">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between p-3 border-b"
            >
              <div className="flex items-center gap-3">
                <img
                  src={product.img_path}
                  alt={product.name}
                  className="h-12 w-12 object-cover"
                />
                <span className="text-base">{product.name}</span>
              </div>
              <Button
                type="primary"
                danger
                icon={<PlusOutlined />}
                onClick={() => addProduct(product)}
                disabled={tempSelectedProducts.some((p) => p?.id === product.id)}
              />
            </div>
          ))}
        </div>
        <div className="absolute bottom-0 left-0 w-full bg-white p-4 border-t shadow-md">
          <div className="grid grid-cols-3 gap-2 max-h-[120px] overflow-y-auto">
            {tempSelectedProducts.map(
              (product, index) =>
                product && (
                  <div key={index} className="flex items-center gap-2 p-2 border rounded">
                    <img
                      src={product.img_path}
                      alt={product.name}
                      className="h-10 w-10 object-cover"
                    />
                    <span className="text-sm">{product.name}</span>
                    <Button
                      type="text"
                      icon={<CloseOutlined />}
                      onClick={() => removeProduct(index)}
                    />
                  </div>
                )
            )}
          </div>
          <div className="mt-2 flex gap-2">
            <Button
              className="flex-1 max-w-[20%] h-12 font-medium"
              onClick={() => setTempSelectedProducts([null, null, null])}
            >
              Bỏ chọn tất cả
            </Button>
            <Button
              className="flex-[4] max-w-[80%] h-12 !bg-red-600 text-lg font-semibold"
              type="primary"
              onClick={applyComparison}
            >
              So sánh ngay
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
};

export default ProductComparison;
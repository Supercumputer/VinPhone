import React, { useState } from "react";

import ProductSwiper from "../../components/client/ProductSwiper";

export default function Sanpham() {
  const [sortOption, setSortOption] = useState("default");
  const [filterOpen, setFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 20000000]); // Range giá mặc định từ 0 đến 20 triệu
  const [selectedColor, setSelectedColor] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all"); // Thêm trạng thái danh mục

  const products = [
    {
      id: 1,
      name: "Apple Watch SE 40mm",
      price: 6790000,
      originalPrice: 7500000,
      discount: 9,
      color: "black",
      category: "smartwatch", // Thêm thuộc tính danh mục
    },
    {
      id: 2,
      name: "Samsung Galaxy Watch",
      price: 4500000,
      originalPrice: 5000000,
      discount: 10,
      color: "silver",
      category: "smartwatch",
    },
    {
      id: 3,
      name: "Xiaomi Mi Band 6",
      price: 1200000,
      originalPrice: 1500000,
      discount: 20,
      color: "black",
      category: "fitness tracker", // Thêm thuộc tính danh mục
    },
    {
      id: 4,
      name: "Fitbit Charge 5",
      price: 3500000,
      originalPrice: 4000000,
      discount: 12,
      color: "blue",
      category: "fitness tracker",
    },
    {
      id: 5,
      name: "Apple Watch Ultra",
      price: 16000000,
      originalPrice: 18000000,
      discount: 10,
      color: "silver",
      category: "smartwatch",
    },
    {
      id: 6,
      name: "Garmin Venu 2",
      price: 7000000,
      originalPrice: 8000000,
      discount: 15,
      color: "black",
      category: "smartwatch",
    },
    {
      id: 7,
      name: "Huawei Watch GT 3",
      price: 5500000,
      originalPrice: 6000000,
      discount: 8,
      color: "silver",
      category: "smartwatch",
    },
    {
      id: 8,
      name: "Oppo Watch",
      price: 4200000,
      originalPrice: 4800000,
      discount: 15,
      color: "blue",
      category: "smartwatch",
    },
  ];

  const handleSortChange = (event) => {
    setSortOption(event.target.value);
  };

  const handleFilterToggle = () => {
    setFilterOpen(!filterOpen);
  };

  const handlePriceChange = (event) => {
    const value = event.target.value.split(",").map(Number);
    setPriceRange(value);
  };

  const handleColorChange = (event) => {
    setSelectedColor(event.target.value);
  };

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value); // Cập nhật danh mục đã chọn
  };

  const filteredProducts = products.filter((product) => {
    return (
      product.price >= priceRange[0] &&
      product.price <= priceRange[1] &&
      (selectedColor === "all" || product.color === selectedColor) &&
      (selectedCategory === "all" || product.category === selectedCategory) // Lọc theo danh mục
    );
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === "asc") {
      return a.price - b.price;
    } else if (sortOption === "desc") {
      return b.price - a.price;
    }
    return 0;
  });

  return (
    <div className="max-w-[1200px] mx-auto px-4 bg-[#F5F7FD] mt-2 rounded-lg">
      {/* Sort select */}
      <div className="flex justify-end items-center mt-2">
        {/* Filter Button */}
        <button
          className="px-4 py-2 mt-2 bg-blue-600 text-white rounded"
          onClick={handleFilterToggle}
        >
          Bộ lọc
        </button>
      </div>

      {/* Filter Section */}
      {filterOpen && (
        <div className="mt-4 p-4 bg-white rounded border">
          <h3 className="font-semibold text-lg">Lọc theo:</h3>

          {/* Price Range Filter */}
          <div className="mt-2">
            <label className="block text-sm font-medium">Giá:</label>
            <input
              type="range"
              min="0"
              max="20000000"
              step="100000"
              value={priceRange.join(",")}
              onChange={handlePriceChange}
              className="w-full mt-2"
            />
            <span>
              {priceRange[0].toLocaleString()}đ -{" "}
              {priceRange[1].toLocaleString()}đ
            </span>
          </div>

          {/* Color Filter */}
          <div className="mt-2">
            <label className="block text-sm font-medium">Màu sắc:</label>
            <select
              className="w-full mt-2 px-3 py-1 rounded border border-gray-300"
              value={selectedColor}
              onChange={handleColorChange}
            >
              <option value="all">Tất cả</option>
              <option value="black">Đen</option>
              <option value="silver">Bạc</option>
              <option value="blue">Xanh dương</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="mt-2">
            <label className="block text-sm font-medium">Danh mục:</label>
            <select
              className="w-full mt-2 px-3 py-1 rounded border border-gray-300"
              value={selectedCategory}
              onChange={handleCategoryChange}
            >
              <option value="all">Tất cả</option>
              <option value="smartwatch">Đồng hồ thông minh</option>
              <option value="fitness tracker">Dây đeo tập thể dục</option>
            </select>
          </div>
        </div>
      )}

      {/* Product Grid */}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-4">
        {/* Product Item */}
        {sortedProducts.map((product) => (
          <div key={product.id} className="bg-white p-4 shadow-md rounded">
            <div className="relative">
              <span className="absolute top-1 right-0 bg-red-500 text-white text-sm px-2 py-1 rounded">
                Giảm {product.discount}%
              </span>
              <img
                src="https://product.hstatic.net/200000823693/product/a4_50d6c0c79b1d476b80088fba68219acc_large.jpg"
                alt="Product Image"
                className="w-full rounded"
              />
              <button className="absolute top-2 left-2 text-white hover:text-red-600 transition-colors">
                <i className="fas fa-heart"></i> {/* FontAwesome heart icon */}
              </button>
            </div>
            <h3 className="font-bold text-lg mt-4">{product.name}</h3>
            <p className="text-red-500 text-lg font-bold">
              {product.price.toLocaleString()}đ
            </p>
            <p className="text-gray-500 line-through">
              {product.originalPrice.toLocaleString()}đ
            </p>
            <button className="bg-red-600 text-white px-4 py-2 rounded mt-4 w-full">
              Thêm vào giỏ hàng
            </button>
          </div>
        ))}
      </div>

      <h1 className="bg-red-600 text-white p-2 mt-3 rounded-sm">
        Sản phẩm nổi bật
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-4">
        {products.map((product) => (
          <div key={product.id} className="bg-white p-4 shadow-md rounded">
            <div className="relative">
              <span className="absolute top-1 right-0 bg-red-500 text-white text-sm px-2 py-1 rounded">
                Giảm {product.discount}%
              </span>
              <img
                src="https://product.hstatic.net/200000823693/product/a4_50d6c0c79b1d476b80088fba68219acc_large.jpg"
                alt="Product Image"
                className="w-full rounded"
              />
              <button className="absolute top-2 left-2 text-white hover:text-red-600 transition-colors">
                <i className="fas fa-heart"></i> {/* FontAwesome heart icon */}
              </button>
            </div>
            <h3 className="font-bold text-lg mt-4">{product.name}</h3>
            <p className="text-red-500 text-lg font-bold">
              {product.price.toLocaleString()}đ
            </p>
            <p className="text-gray-500 line-through">
              {product.originalPrice.toLocaleString()}đ
            </p>
            <button className="bg-red-600 text-white px-4 py-2 rounded mt-4 w-full">
              Thêm vào giỏ hàng
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

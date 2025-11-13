import React, { useState } from 'react';
import ProductItem from './ProductItem'; // Import component ProductItem
import { Pagination } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { setFilterValues } from '../../redux/filterProduct';
const ProductList = ({ products, pagination }) => {
  const dispatch = useDispatch();
  // const { filterValues } = useSelector((state) => state.filterProduct);

  const handlePageChange = (page) => {

    // setFilterValues(pre => ({
    //   ...pre,
    //   page: page
    // }));

    dispatch(setFilterValues({
      page: page
    }));

  };

  return (
    <div className="max-w-7xl mx-auto mb-8">

      {
        products?.length == 0 ? (
          <div className="text-center text-gray-500 mt-14">Không tìm thấy kết quả nào.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {products?.map((product) => (
                <ProductItem key={product.id} product={product} />
              ))}
            </div>

            <div className="flex justify-center mt-8">
              <Pagination
                current={pagination.current}
                pageSize={pagination.per_page}
                total={pagination.total}
                onChange={handlePageChange}
              />
            </div>
          </>
        )
      }

    </div>
  );
};

export default ProductList;

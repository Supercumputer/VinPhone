
import { useState } from "react";
import { message } from "antd"; // Dùng Ant Design để hiển thị thông báo
import voucherApi from "../../api/voucherApi";
import { data } from "autoprefixer";

const useVoucher = () => {
  const [listVouchers, setListVouchers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    current: 1,
    pageSize: 10,
  });

  const fetchVouchers = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await voucherApi.getAll(page, pageSize);
      if (res?.data) {
        setListVouchers(res.data.vouchers || []);
        setPagination({
          total: res.data.total || 0,
          current: res.data.current_page || 1,
          pageSize: res.data.per_page || 10,
        });
      } else {
        setListVouchers([]);
      }
    } catch (error) {
      console.error("API error:", error);
      setListVouchers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVoucher = async (voucherData) => {
    setLoading(true);
    console.log(voucherData);
    try {
      const res = await voucherApi.create(voucherData);
      if (res?.data) {
        message.success("Voucher added successfully!");
        fetchVouchers(pagination.current, pagination.pageSize); // Cập nhật danh sách phiếu giảm giá
      } else {
        message.error(res.message || "Failed to add voucher.");
      }
    } catch (error) {
      console.error("Error adding voucher:", error);
      message.error("An error occurred while adding the voucher.");
    } finally {
      setLoading(false);
    }
  };

  return { listVouchers, loading, fetchVouchers, handleAddVoucher, pagination };
};

export default useVoucher;

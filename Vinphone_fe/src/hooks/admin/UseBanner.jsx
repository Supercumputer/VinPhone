import { useState } from "react";
import bannerApi from "../../api/bannerApi";

const useBanner = () => {
    
  const [listBanners, setListBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    current: 1,
    pageSize: 10,

  });

  const fetchBanners = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await bannerApi.getAll(page, pageSize);
      if (res?.success) {
        setListBanners(res.data.banners || []);
        setPagination({
          total: res.data.total || 0,
          current: res.data.current_page || 1,
          pageSize: res.data.per_page || 10,
        });
      } else {
        setListBanners([]);
      }
    } catch (error) {
      console.error("API error:", error);
      setListBanners([]);
    } finally {
      setLoading(false);
    }
  };

  return { listBanners, loading, fetchBanners, pagination };
};

export default useBanner;

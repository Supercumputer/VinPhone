import { useState, useCallback } from "react";

const useFetchData = (apiFunction, defaultData = [], setPagination = null) => {
    const [data, setData] = useState(defaultData);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async (...params) => {
        setLoading(true);
        setError(null);
        try {
            const res = await apiFunction(...params);
            if (res?.success) {
                setData(res.data);

                // ✅ Cập nhật pagination nếu API có trả về `total`
                if (setPagination && res.data.total) {
                    setPagination({
                        total: res.data.total || 0,
                        current: res.data.current_page || 1,
                        pageSize: res.data.per_page || 10,
                    });
                }

            } else {
                setData([]);
                setError(res.message || "Lỗi lấy dữ liệu");
            }
        } catch (err) {
            console.error("API error:", err);
            setError(err.message || "Có lỗi xảy ra");
        } finally {
            setLoading(false);
        }
    }, [apiFunction]);

    return { data, loading, error, fetchData };
};

export default useFetchData;

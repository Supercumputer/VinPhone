import { useState } from 'react'

function usePagination(totalItems = 0, initialPageSize = 10) {

    const [pagination, setPagination] = useState({
        total: totalItems,
        current: 1,
        pageSize: initialPageSize,
    });

    return { pagination, setPagination };
}

export default usePagination

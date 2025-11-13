import instance from "./axiosConfig";

const statiscalApi = {
    dashboardStatistics: (query) => instance.get(`/statistical/dashboard`, { params: query }),
    getStatisticsByTimeRange: (query) => instance.get(`/statistical/getStatisticsByTimeRange`, { params: query }),
    getNewUsers: (query) => instance.get(`/statistical/new-user`, { params: query }),
    getLockUsers: (limit = 10, page = 1) => instance.get(`/statistical/locked-user?limit=${limit}&page=${page}`),
    bestPurchaseUsers: (query) => instance.get(`/statistical/best-purchase`, { params: query }),
    orderStatus: (query) => instance.get(`/statistical/order-status`, { params: query }),
    dashboard: (query) => instance.get(`/statistical/dashboard`, { params: query }),
    statisticsUsers: (query) => instance.get(`/statistical/statistics-users`, { params: query }),
    statisticsProducts: (query) => instance.get(`/statistical/statistics-products`, { params: query }),
    statisticsOrders: (query) => instance.get(`/statistical/statistics-orders`, { params: query }),
    statisticsRevenues: (query) => instance.get(`/statistical/statistics-revenues`, { params: query }),
    getInventoryStatus: (status) => instance.get(`/statistical/getInventoryStatus/${status}`),
    getListSatisticsUsers: (query) => instance.get(`/statistical/get-list-statistics-users`, { params: query }),
    sendEmailToMultipleUsers: (emails, payload) => instance.post('/statistical/send-emails', {
        emails,
        ...payload
    }),
};

export default statiscalApi;
import instance from "./axiosConfig";

const addressApi = {
    getAll: () => instance.get(`/addresses`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    }),

    getOne: (addressId) => instance.get(`/addresses/${addressId}`),

    create: (data) => instance.post(`/addresses`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    }),

    update: (addressId, data) => instance.put(`/addresses/${addressId}`, data, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    }),

    setDefault: (addressId) => instance.put(`/addresses/${addressId}/set-default`, null, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    }),

    delete: (addressId) => instance.delete(`/addresses/${addressId}`, {
        headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
        }
    }),
};

export default addressApi;

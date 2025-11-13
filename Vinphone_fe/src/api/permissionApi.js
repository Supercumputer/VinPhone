import instance from "./axiosConfig";

const permissionApi = {
    getAll: () => instance.get(`/permissions`),
};

export default permissionApi;
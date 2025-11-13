import instance from "./axiosConfig";

const roleApi = {
    getAll: () => instance.get(`/roles`),
    getById: (id) => instance.get(`/roles/${id}`),
    getAdminCount: () => instance.get('/api/roles/admin-count'),
    create: (data) => instance.post("/roles", data),
    updateFull: (id, data) => instance.post(`/roles/${id}`, data),
    update: (id, data) => instance.put(`/roles/${id}`, data),
    delete: (id) => instance.delete(`/roles/${id}`),
    getPermissions: (roleId) => instance.get(`/roles/${roleId}/permissions`).then(res => res.data),
    updatePermissions: (roleId, permissionIds) =>
        instance.post(`/roles/${roleId}/permissions`, { permission_ids: permissionIds }),
    getPermissions: (roleId) => instance.get(`/roles/${roleId}/permissions`).then(res => res.data),
    updatePermissions: (roleId, permissionIds) =>
      instance.post(`/roles/${roleId}/permissions`, { permission_ids: permissionIds }),
};

export default roleApi;
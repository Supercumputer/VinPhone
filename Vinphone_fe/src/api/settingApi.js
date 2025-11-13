import instance from "./axiosConfig";

const settingApi = {
    setting: () => instance.get(`/settings`),
    updateSetting: (data) => instance.put(`/settings`, data),
}

export default settingApi;


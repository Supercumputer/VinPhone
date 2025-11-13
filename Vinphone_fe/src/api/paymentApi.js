import instance from "./axiosConfig";

const paymentApi = {
    createPaymentVnpay: (data) => instance.post(`/payments/vnpay`, data),
    returnPaymment: (data) => instance.post(`/payments/vnpay-result`, data),
};

export default paymentApi;
import React, { useState, useEffect } from 'react';
import addressApi from '../../../api/addressApi';
import AddressSelector from './AddressSelector';
import { message } from 'antd';

const AddressForm = ({ initialValues, onSuccess, onCancel, onSubmitStart, onSubmitEnd }) => {
    const [provinceId, setProvinceId] = useState(initialValues?.province_id || "");
    const [districtId, setDistrictId] = useState(initialValues?.district_id || "");
    const [wardId, setWardId] = useState(initialValues?.ward_id || "");
    const [street, setStreet] = useState(initialValues?.street || "");
    const [isDefault, setIsDefault] = useState(false);
    const [receiverName, setReceiverName] = useState(initialValues?.receiver_name || "")
    const [receiverPhone, setReceiverPhone] = useState(initialValues?.receiver_phone || "");
    const [loading, setLoading] = useState(false);

    // Effect để fill dữ liệu khi có initialValues (chế độ edit)
    useEffect(() => {
        if (initialValues) {
            setProvinceId(initialValues.province_id);
            setDistrictId(initialValues.district_id);
            setWardId(initialValues.ward_id);
            setStreet(initialValues.street);
            setIsDefault(initialValues.is_default); // Trực tiếp từ address
            setReceiverName(initialValues.receiver_name); // Trực tiếp từ address
            setReceiverPhone(initialValues.receiver_phone); // Trực tiếp từ address
        }
    }, [initialValues]);


    // Hàm xử lý submit form
    const handleSubmitAddress = async (e) => {
        e.preventDefault();
        e.stopPropagation(); // Ngăn sự kiện lan ra form cha
        onSubmitStart(); // Gọi khi bắt đầu submit
        setLoading(true);

        try {
            const payload = {
                receiver_name: receiverName, // Gửi trực tiếp
                receiver_phone: receiverPhone, // Gửi trực tiếp
                province_id: provinceId,
                district_id: districtId,
                ward_id: wardId,
                street: street,
                is_default: isDefault, // Gửi trực tiếp
            };

            let response;

            // Phân biệt giữa tạo mới và cập nhật
            if (initialValues) {
                // Gọi API update và nhận lại dữ liệu đã cập nhật
                response = await addressApi.update(initialValues.id, payload);
                message.success('Cập nhật thành công');
            } else {
                // Gọi API create và nhận lại dữ liệu mới
                response = await addressApi.create(payload);
                message.success('Thêm mới thành công');
            }

            onSuccess(response.data); // Truyền địa chỉ mới
        } catch (error) {
            console.error("Lỗi:", error.response?.data);
            message.error(error.response?.data?.message || 'Có lỗi xảy ra');
        } finally {
            setLoading(false);
            onSubmitEnd(); // Gọi khi hoàn tất submit
        }
    };

    // Thêm return để render JSX
    return (
        <form onSubmit={handleSubmitAddress} className="max-w-2xl mx-auto py-2">
            {/* Họ tên người nhận */}
            <div className="mb-4">
                <input
                    type="text"
                    name="receiver_name"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    placeholder="Họ và tên"
                    className="w-full p-2 border rounded"
                    required
                />
            </div>

            {/* SĐT người nhận */}
            <div className="mb-4">
                <input
                    type="number"
                    name="receiver_phone"
                    value={receiverPhone}
                    onChange={(e) => setReceiverPhone(e.target.value)}
                    placeholder="SĐT người nhận"
                    className="w-full p-2 border rounded"
                    required
                />
            </div>

            {/* Phần chọn địa chỉ */}
            <AddressSelector
                setFullAddress={(fullAddress) => setStreet(fullAddress)}
                onProvinceChange={(id) => setProvinceId(id)}
                onDistrictChange={(id) => setDistrictId(id)}
                onWardChange={(id) => setWardId(id)}
                initialProvinceId={provinceId}
                initialDistrictId={districtId}
                initialWardId={wardId}
            />

            {/* Input địa chỉ chi tiết */}
            <div className="mt-4">
                <input
                    type="text"
                    placeholder="Số nhà, đường..."
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full p-2 border rounded mt-2"
                    required
                />
            </div>

            {/* Checkbox đặt làm mặc định */}
            <div className="mt-4 flex items-center gap-2">
                <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="w-4 h-4"
                />
                <label>Đặt làm địa chỉ mặc định</label>
            </div>

            {/* Nút submit */}
            <div className="mt-4 flex gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300"
                >
                    Hủy
                </button>
                <button
                    type="submit"
                    className="flex-1 bg-red-500 text-white py-2 rounded hover:bg-red-600"
                // disabled={loading}
                >
                    {loading ? 'Đang xử lý...' : initialValues ? 'Cập nhật' : 'Thêm mới'}
                </button>
            </div>
        </form>
    );
};


export default AddressForm;
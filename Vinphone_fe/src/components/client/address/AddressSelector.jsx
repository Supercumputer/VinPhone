import { useEffect, useState } from 'react'
import { getCommunesByDistrictId, getDistrictsByProvinceId, getFullAddressById, getProvinces } from '../../../api/consciousApi';

function AddressSelector({
    setFullAddress,
    onProvinceChange = () => { },
    onDistrictChange = () => { },
    onWardChange = () => { },
    initialProvinceId = "",
    initialDistrictId = "",
    initialWardId = ""
}) {
    const [tinh, setTinh] = useState([]);

    const [huyen, setHuyen] = useState([]);

    const [xa, setXa] = useState([]);

    const [selectedProvinceId, setSelectedProvinceId] = useState("");
    const [selectedDistrictId, setSelectedDistrictId] = useState("");
    const [selectedWardId, setSelectedWardId] = useState("");

    // Thêm useEffect để set giá trị ban đầu
    useEffect(() => {
        const loadInitialData = async () => {
            if (initialProvinceId) {
                const huyenRes = await callApiHuyen(initialProvinceId);
                setSelectedProvinceId(initialProvinceId);

                if (initialDistrictId && huyenRes?.data?.data) {
                    const xaRes = await callApiXa(initialDistrictId);
                    setSelectedDistrictId(initialDistrictId);

                    if (initialWardId && xaRes?.data?.data) {
                        setSelectedWardId(initialWardId);
                    }
                }
            }
        };
        loadInitialData();
    }, [initialProvinceId, initialDistrictId, initialWardId]);

    const callApiTinh = async () => {
        try {
            const res = await getProvinces();
            if (res?.data?.data) { // Kiểm tra response hợp lệ
                setTinh(res.data.data);
            }
        } catch (error) {
            console.error("Lỗi khi gọi API tỉnh:", error);
        }
    }

    const callApiHuyen = async (id) => {
        try {
            const res = await getDistrictsByProvinceId(id);

            if (res && res.data.data && res.status === 200) {
                setHuyen(res.data.data);
            }

            return res; // <-- Thêm dòng này
        } catch (error) {
            console.log(error);
        }

    };

    const callApiXa = async (id) => {
        try {
            const res = await getCommunesByDistrictId(id);

            if (res && res.data.data && res.status === 200) {
                setXa(res.data.data);
            }
        } catch (error) {
            console.log(error);
        }

    };

    const handlerChangeTinh = (e) => {
        const id = e.target.value;
        setSelectedProvinceId(id); // Lưu province_id
        onProvinceChange(id); // Truyền giá trị lên component cha
        if (id) callApiHuyen(id);
    };

    const handlerChangeHuyen = (e) => {
        const id = e.target.value;
        setSelectedDistrictId(id); // Lưu district_id
        onDistrictChange(id); // Truyền giá trị lên component cha
        if (id) callApiXa(id);
    };

    const handlerChangeXa = (e) => {
        const id = e.target.value;
        setSelectedWardId(id); // Lưu ward_id
        onWardChange(id); // Truyền giá trị lên component cha
    };

    useEffect(() => {
        callApiTinh();
    }, []);

    return (

        <div className="grid grid-cols-3 gap-3">
            <select id="countries" value={selectedProvinceId} onChange={handlerChangeTinh} className="bg-gray-50 border bg-transparent border-gray-300 text-gray-500 text-sm rounded-lg focus:ring-0 focus:border-[#1F2937] block w-full px-2.5 py-3">
                <option value={""}>Tỉnh Thành</option>
                {tinh.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                ))}
            </select>
            <select id="countries" value={selectedDistrictId} onChange={handlerChangeHuyen} className="bg-gray-50 border bg-transparent border-gray-300 text-gray-500 text-sm rounded-lg focus:ring-0 focus:border-[#1F2937] block w-full px-2.5 py-3">
                <option value={""}>Quận Huyện</option>
                {huyen.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                ))}
            </select>
            <select id="countries" value={selectedWardId} onChange={handlerChangeXa} className="bg-gray-50 border bg-transparent border-gray-300 text-gray-500 text-sm rounded-lg focus:ring-0 focus:border-[#1F2937] block w-full px-2.5 py-3">
                <option value={""}>Phường Xã</option>
                {xa.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                ))}
            </select>
        </div>

    )
}

export default AddressSelector
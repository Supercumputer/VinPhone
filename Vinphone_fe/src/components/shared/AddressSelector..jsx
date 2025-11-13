import React, { useEffect, useState } from 'react';
import { Input, Select, Row, Col, message, Spin, Form } from 'antd';
import { getCommunesByDistrictId, getDistrictsByProvinceId, getFullAddressById, getProvinces } from '../../api/consciousApi';

const { Option } = Select;

function AddressSelector({ setFullAddress, isSingleColumn = false }) {
    const [form] = Form.useForm(); // form này có thể được thay bằng prop validateCheckout
    const [tinh, setTinh] = useState([]);
    const [huyen, setHuyen] = useState([]);
    const [xa, setXa] = useState([]);
    const [loadingTinh, setLoadingTinh] = useState(false);
    const [loadingHuyen, setLoadingHuyen] = useState(false);
    const [loadingXa, setLoadingXa] = useState(false);

    const callApiTinh = async () => {
        setLoadingTinh(true);
        try {
            const res = await getProvinces();
            if (res && res.data.data && res.status === 200) {
                setTinh(res.data.data);
            } else {
                message.error("Lỗi khi tải danh sách tỉnh thành!");
            }
        } catch (error) {
            console.log(error);
            message.error("Lỗi kết nối khi tải danh sách tỉnh thành!");
        } finally {
            setLoadingTinh(false);
        }
    };

    const callApiHuyen = async (id) => {
        setLoadingHuyen(true);
        try {
            const res = await getDistrictsByProvinceId(id);
            if (res && res.data.data && res.status === 200) {
                setHuyen(res.data.data);
            } else {
                message.error("Lỗi khi tải danh sách quận huyện!");
            }
        } catch (error) {
            console.log(error);
            message.error("Lỗi kết nối khi tải danh sách quận huyện!");
        } finally {
            setLoadingHuyen(false);
        }
    };

    const callApiXa = async (id) => {
        setLoadingXa(true);
        try {
            const res = await getCommunesByDistrictId(id);
            if (res && res.data.data && res.status === 200) {
                setXa(res.data.data);
            } else {
                message.error("Lỗi khi tải danh sách phường xã!");
            }
        } catch (error) {
            console.log(error);
            message.error("Lỗi kết nối khi tải danh sách phường xã!");
        } finally {
            setLoadingXa(false);
        }
    };

    const callApiFullAddress = async (id) => {
        try {
            const res = await getFullAddressById(id);
            if (res && res.data.data && res.status === 200) {
                setFullAddress(res.data.data.full_name);
            } else {
                message.error("Lỗi khi tải địa chỉ đầy đủ!");
            }
        } catch (error) {
            console.log(error);
            message.error("Lỗi kết nối khi tải địa chỉ đầy đủ!");
        }
    };

    const handlerChangeTinh = (value) => {
        form.setFieldsValue({ district: "", ward: "" });
        setHuyen([]);
        setXa([]);
        if (value) callApiHuyen(value);
    };

    const handlerChangeHuyen = (value) => {
        form.setFieldsValue({ ward: "" });
        setXa([]);
        if (value) callApiXa(value);
    };

    const handlerChangeXa = (value) => {
        if (value) callApiFullAddress(value);
    };

    useEffect(() => {
        callApiTinh();
    }, []);

    const getColumnLayout = () => {
        return isSingleColumn ? 24 : 8;
    };

    return (
        <Row gutter={16}>
            <Col span={getColumnLayout()}>
                <Form.Item
                    label={<span>Chọn tỉnh thành <span className="text-red-500">*</span></span>}
                    name="province"
                    rules={[{ required: true, message: "Vui lòng chọn tỉnh thành!" }]}
                >
                    <Select
                        placeholder="-- Chọn tỉnh thành --"
                        onChange={handlerChangeTinh}
                        loading={loadingTinh}
                    >
                        <Option value="">Chọn tỉnh thành</Option>
                        {tinh.map((item) => (
                            <Option key={item.id} value={item.id}>{item.name}</Option>
                        ))}
                    </Select>
                </Form.Item>
            </Col>

            <Col span={getColumnLayout()}>
                <Form.Item
                    label={<span>Chọn quận huyện <span className="text-red-500">*</span></span>}
                    name="district"
                    rules={[{ required: true, message: "Vui lòng chọn quận huyện!" }]}
                >
                    <Select
                        placeholder="Chọn quận huyện"
                        onChange={handlerChangeHuyen}
                        disabled={huyen.length === 0}
                        loading={loadingHuyen}
                    >
                        <Option value="">Chọn quận huyện</Option>
                        {huyen.map((item) => (
                            <Option key={item.id} value={item.id}>{item.name}</Option>
                        ))}
                    </Select>
                </Form.Item>
            </Col>

            <Col span={getColumnLayout()}>
                <Form.Item
                    label={<span>Tên phường/Xã <span className="text-red-500">*</span></span>}
                    name="ward"
                    rules={[{ required: true, message: "Vui lòng nhập phường/xã!" }]}
                >
                    <Select
                        placeholder="Chọn phường/xã"
                        onChange={handlerChangeXa}
                        disabled={xa.length === 0}
                        loading={loadingXa}
                    >
                        <Option value="">Chọn phường/xã</Option>
                        {xa.map((item) => (
                            <Option key={item.id} value={item.id}>{item.name}</Option>
                        ))}
                    </Select>
                </Form.Item>
            </Col>
        </Row>
    );
}

export default AddressSelector;

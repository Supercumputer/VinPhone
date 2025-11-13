import { useEffect, useState } from "react";
import { Form, Select, Button, InputNumber, Upload, Input, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";

const { Option } = Select;

const ManualVariantCreator = ({ attributes, onCreateVariant }) => {
    const [form] = Form.useForm(); // Tạo instance form
    const [images, setImages] = useState([]);

    useEffect(() => {
        form.resetFields();
    }, [attributes]);

    const handleImageChange = ({ fileList }) => {
        setImages(fileList);
    };

    const handleCreateVariant = async () => {
        try {
            const values = await form.validateFields(); // Kiểm tra hợp lệ form

            const selectedAttributes = attributes.map(attr => ({
                attribute: attr.attribute,
                id: values[attr.attribute],
                value: attr.value.find(val => val.id === values[attr.attribute])?.value
            }));

            if (selectedAttributes.length === 0) {
                return message.error("Vui lòng chọn thuộc tính");
            }

            console.log("Selected Attributes:", selectedAttributes);

            if (selectedAttributes.some(attr => !attr.id)) {
                return message.error("Vui lòng chọn đầy đủ thuộc tính");
            }

            const newVariant = {
                attributes: selectedAttributes,
                sku: values.sku,
                price: values.price,
                stock: values.stock,
                isSale: false,
                saleType: "salePrice",
                id: null,
                salePrice: 0,
                salePercent: 0,
                image: images,
                preview: [],
                active: 0
            };

            onCreateVariant(newVariant);
            form.resetFields(); // Reset form sau khi submit
            setImages([]);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <Form form={form} layout="vertical">
            <Form.Item
                name="sku"
                label="SKU"
                rules={[{ required: true, message: "Vui lòng nhập SKU" }]}
            >
                <Input placeholder="Nhập SKU" />
            </Form.Item>

            {/* Render Select Box cho từng thuộc tính */}
            {attributes.map(attr => (
                <Form.Item
                    key={attr.id}
                    name={attr.attribute}
                    label={attr.attribute}
                    rules={[{ required: true, message: `Vui lòng chọn ${attr.attribute}` }]}
                >
                    <Select placeholder={`Chọn ${attr.attribute}`} className="w-full">
                        {attr.value.map(value => (
                            <Option key={value.id} value={value.id}>{value.value}</Option>
                        ))}
                    </Select>
                </Form.Item>
            ))}

            <Form.Item
                name="price"
                label="Giá"
                rules={[{ required: true, message: "Vui lòng nhập giá" }]}
            >
                <InputNumber precision={0} min={0} max={99999999} className="w-full" placeholder="Nhập giá" />
            </Form.Item>

            <Form.Item
                name="stock"
                label="Số lượng"
                rules={[{ required: true, message: "Vui lòng nhập số lượng" }]}
            >
                <InputNumber precision={0} min={0} className="w-full" placeholder="Nhập số lượng" />
            </Form.Item>

            <Form.Item label="Hình ảnh">
                <Upload
                    listType="picture-card"
                    fileList={images}
                    onChange={handleImageChange}
                    beforeUpload={() => false}
                    multiple
                >
                    <div>
                        <PlusOutlined />
                        <div style={{ marginTop: 8 }}>Thêm ảnh</div>
                    </div>
                </Upload>
            </Form.Item>

            <Button type="primary" disabled={attributes.length === 0} onClick={handleCreateVariant}>
                Tạo biến thể
            </Button>
        </Form>
    );
};

export default ManualVariantCreator;

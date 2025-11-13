import React, { useEffect, useState } from "react";

import categoryApi from "../../../api/categoryApi";
import { Select } from "antd";
import { useTranslation } from "react-i18next";

const { Option } = Select;


const ParentCategorySelect = ({ value, onChange, parentId, currentCategoryId, form }) => {
      const { t } = useTranslation('admin');
    
    const [parentCategories, setParentCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedParent, setSelectedParent] = useState(null);
    const [parentCategoryName, setParentCategoryName] = useState("Đang tải...");

    useEffect(() => {
        const fetchParentCategories = async () => {
            setLoading(true);
            try {
                const response = await categoryApi.getParentCategories();
                setParentCategories(response.data);
            } catch (error) {
                message.error("Lỗi khi gọi API danh mục cha!");
            } finally {
                setLoading(false);
            }
        };

        fetchParentCategories();
    }, []);

    useEffect(() => {
        // console.log("🚀 Nhận parentId từ component cha:", parentId);
        // console.log("📂 Danh sách parentCategories:", parentCategories);

        if (!parentCategories.length) return;

        setSelectedParent(parentId);
        form.setFieldsValue({ parent_id: parentId });

        const foundCategory = parentCategories.find(
            (cat) => String(cat.id) === String(parentId)
        );

        // console.log("🎯 Tìm thấy danh mục cha:", foundCategory);
        setParentCategoryName(foundCategory ? foundCategory.name : "Không có");
    }, [parentId, parentCategories, form]);

    return (
        <>
              <Select
            showSearch
            filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
            }
            value={value ?? undefined}
            onChange={(val) => {
                if (val === currentCategoryId) {
                    message.error("Không thể chọn chính danh mục này làm danh mục cha!");
                    return;
                }
                onChange(val === "" ? null : val);
            }}
            placeholder={t("sp.chondmcha")}
            allowClear
            loading={loading}
            style={{ width: "100%" }}
        >
            <Option value="">Không có</Option>
            {parentCategories.map((category) => (
                <Option key={category.id} value={category.id} disabled={category.id === currentCategoryId}>
                    {category.name}
                </Option>
            ))}
        </Select>
        </>
    );
};

export default ParentCategorySelect;

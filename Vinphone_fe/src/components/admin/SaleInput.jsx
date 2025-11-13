import { useState } from "react";
import { Form, InputNumber, Radio, Switch } from "antd";
import { useTranslation } from "react-i18next";

const SaleInput = ({ variant, index, onUpdateSale, variantErrors }) => {
    const [saleType, setSaleType] = useState(variant.saleType || "salePrice");
    const [salePrice, setSalePrice] = useState(variant.salePrice || 0);
    const [salePercent, setSalePercent] = useState(variant.salePercent || 0);
    const [isSale, setIsSale] = useState(variant.isSale || false);
    const { t } = useTranslation("admin");
    // Xử lý thay đổi loại giảm giá
    const handleSaleTypeChange = (e) => {
        const newSaleType = e.target.value;
        setSaleType(newSaleType);

        // Gửi giá trị đúng theo loại giảm giá
        onUpdateSale(index, newSaleType, newSaleType === "salePrice" ? salePrice : salePercent, isSale);
    };

    // Xử lý thay đổi giá trị giảm giá
    const handleSaleValueChange = (value) => {
        if (saleType === "salePrice") {
            setSalePrice(value);
        } else {
            setSalePercent(value);
        }
        onUpdateSale(index, saleType, value, isSale);
    };

    // Xử lý bật/tắt giảm giá
    const handleSaleToggle = () => {
        const newSaleStatus = !isSale;
        setIsSale(newSaleStatus);
        onUpdateSale(index, saleType, saleType === "salePrice" ? salePrice : salePercent, newSaleStatus);
    };

    return (
        <>
            <Form.Item label={t("sp.giamgia")}>
                <Switch checked={isSale} onChange={handleSaleToggle} />
            </Form.Item>

            {isSale && (
                <Form layout="vertical">
                    {/* Chọn loại giảm giá */}
                    <Form.Item label={t("sp.loaigg")}>
                        <Radio.Group value={saleType} onChange={handleSaleTypeChange}>
                            <Radio value="salePrice">{t("sp.sotien")}</Radio>
                            <Radio value="salePercent">{t("sp.phantram")}</Radio>
                        </Radio.Group>
                    </Form.Item>

                    {/* Nhập giá trị giảm giá */}
                    {saleType === "salePrice" && (
                        <Form.Item label={t("sp.giakm")}>
                            <InputNumber
                                min={0}
                                precision={0}
                                className="w-full"
                                placeholder={t("sp.nhapgiakm")}
                                value={salePrice}
                                onChange={handleSaleValueChange}
                            />
                            {variantErrors?.salePrice && <p className="text-red-500">{variantErrors?.salePrice}</p>}
                        </Form.Item>
                    )}

                    {saleType === "salePercent" && (
                        <Form.Item label={t("sp.phantramgg")}>
                            <InputNumber
                                min={0}
                                precision={0}
                                max={100}
                                className="w-full"
                                placeholder={t("sp.nhapptgg")}
                                value={salePercent}
                                onChange={handleSaleValueChange}
                            />
                            {variantErrors?.salePercent && <p className="text-red-500">{variantErrors?.salePercent}</p>}
                        </Form.Item>
                    )}
                </Form>
            )}
        </>
    );
};

export default SaleInput;

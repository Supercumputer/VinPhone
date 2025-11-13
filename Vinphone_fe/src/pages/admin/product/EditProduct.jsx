import React, { useState, useRef, useEffect } from "react";
import { Input, Button, Form, Upload, Select, Switch, InputNumber, Tabs, Card, Row, Col, Radio, Collapse, message, Image, Divider, Skeleton, Modal } from "antd";
import { PlusOutlined, MinusCircleOutlined, DownOutlined, EyeOutlined, DeleteOutlined, LeftCircleOutlined } from "@ant-design/icons";
import { ManualVariantCreator, SaleInput } from "../../../components/admin";
import JoditEditor from "jodit-react";
import { useFetchData } from "../../../hooks/shared";
import productApi from "../../../api/productApi";
import { Link, useNavigate, useParams } from "react-router-dom";
import productVariantApi from "../../../api/productVariantApi";
import Swal from 'sweetalert2';
import { LoadingSpiner } from "../../../components/shared";
import { useSelector } from "react-redux";
import { handlerAI } from "../../../utils/handlerAi";
import { useTranslation } from "react-i18next";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

export default function AddProductPage() {
    const { t } = useTranslation("admin");
    const [productType, setProductType] = useState("simple");
    const [discountType, setDiscountType] = useState("amount");

    const { settings } = useSelector((state) => state.setting);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const navigate = useNavigate();

    const { data, loading: editLoading, error, fetchData } = useFetchData(productApi.create, []);
    const [isSale, setIsSale] = useState(false);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [brands, setBrands] = useState([]);
    const [albumDelete, setAlbumDelete] = useState([]);
    const { id } = useParams(); // Lấy id từ URL
    const [image, setImage] = useState(null);
    const [variants, setVariants] = useState([]);
    const editor = useRef(null);
    const [price, setPrice] = useState(0);
    const [loadingEdit, setLoadingEdit] = useState(false);
    const [productData, setProductData] = useState({
        name: "",
        description: "",
        short_description: "",
        price: 0,
        img_path: [],
        sale_price: 0,
        sale_percent: 0,
        stock: 0,
        sku: "",
        preview_img: [],
        categories: [],
        tags: [],
        brand: null,
        active: 0,
        albums: []
    })

    const [validate, setValidate] = useState({
        name: "",
        description: "",
        short_description: "",
        price: "",
        sale_price: "",
        img_path: "",
        sale_percent: "",
        stock: "",
        sku: "",
        categories: "",
        tags: "",
        brand: "",
    })

    const [form] = Form.useForm();

    useEffect(() => {
        fetchData(id);
        callApiGetProductById(id);
    }, [])

    useEffect(() => {
        if (data) {

            let { attributes, categories, tags, brands, specifications } = data;

            setAttributes(attributes || []);
            setCategories(categories || []);
            setTags(tags || []);
            setBrands(brands || []);
            setSpecifications(specifications || []);
        }

    }, [data])

    const callApiGetProductById = async (id) => {
        try {
            let res = await productApi.edit(id);

            if (res && res.success) {

                let { specifications, img_path, albums, categories, tags, type, brand, product_variants, ...product } = res.product;

                setProductData(pre => ({
                    ...pre,
                    tags: tags.map(String),
                    categories: categories.map(String),
                    brand: String(brand),
                    ...product
                }));
                setImage(img_path);
                setDiscountType(product.sale_price ? "amount" : "percent");

                if (type === "variable") {
                    setVariants(product_variants.map(variant => {
                        return {
                            ...variant,
                            image: [],
                            saleType: variant.salePrice > 0 ? "salePrice" : "salePercent",
                            isSale: variant.salePrice > 0 || variant.salePercent > 0,
                        }
                    }));
                }

                setIsSale(product.sale_price > 0 || product.sale_percent > 0);

                setSpecs(specifications.map(spec => ({ specification_id: String(spec.specification_id), value: spec.value })));
                setProductType(type);
            } else {
                message.error(res.message)
            }
        } catch (error) {
            message.error(error.message);
        }
    }

    const handleAvatarChange = ({ fileList }) => {
        const newFileList = fileList.map(file => ({ ...file, status: "done" }));
        setProductData({ ...productData, img_path: newFileList });
    };

    const handleGalleryChange = ({ fileList }) => {
        const newFileList = fileList.map(file => ({ ...file, status: "done" }));
        setProductData({ ...productData, albums: newFileList });
    };

    const [attributes, setAttributes] = useState([]);

    const [productAttributes, setProductAttributes] = useState([]);

    const handleAttributeChange = (index, value) => {
        const selectedAttribute = attributes.find(attr => attr.name === value);
        const updatedAttributes = [...productAttributes];
        updatedAttributes[index] = {
            id: selectedAttribute.id,
            attribute: value,
            value: [],
        };
        setProductAttributes(updatedAttributes);
    };

    const handleValueChange = (index, value) => {
        const updatedAttributes = [...productAttributes];
        updatedAttributes[index] = {
            ...updatedAttributes[index],
            value: value.map(val => {
                const selectedAttr = attributes.find(attr => attr.name === updatedAttributes[index].attribute);
                return selectedAttr.values.find(v => v.value === val);
            }),
        };
        setProductAttributes(updatedAttributes);
    };

    const handleAddAttribute = () => {
        setProductAttributes([...productAttributes, { id: null, attribute: "", value: [] }]);
    };

    const handleRemoveAttribute = (index) => {
        const updatedAttributes = [...productAttributes];
        updatedAttributes.splice(index, 1);
        setProductAttributes(updatedAttributes);
    };

    const generateVariants = () => {
        let newVariants = [];

        function combine(index, current) {
            if (index === productAttributes.length && current.length > 0) {
                newVariants.push({
                    attributes: current,
                    id: null,
                    sku: "",
                    price: 0,
                    stock: 0,
                    isSale: false,
                    saleType: "salePrice",
                    salePrice: 0,
                    salePercent: 0,
                    image: [],
                    preview: [],
                    active: 0
                });
                return;
            }

            let attr = productAttributes[index];

            attr.value.forEach(value => {
                combine(index + 1, [...current, {
                    value: value.value,
                    id: value.id
                }]);
            });
        }

        combine(0, []);

        // Lọc các biến thể trùng lặp bằng cách kiểm tra thuộc tính
        const filteredVariants = newVariants.filter(newVariant => {
            const newAttrString = JSON.stringify(newVariant.attributes.map(attr => ({ value: attr.value, id: attr.id })));
            return !variants.some(existingVariant => {
                const existingAttrString = JSON.stringify(existingVariant.attributes.map(attr => ({ value: attr.value, id: attr.id })));
                return existingAttrString === newAttrString;
            });
        });

        setVariants(pre => [...pre, ...filteredVariants]);
    };

    // Cập nhật giá trị sale trong biến thể
    const handleUpdateSale = (index, saleType, saleValue, isSale) => {
        setVariants(prev =>
            prev.map((variant, i) =>
                i === index ? {
                    ...variant,
                    isSale,
                    saleType,
                    ...(saleType === "salePrice" ? { salePrice: saleValue, salePercent: 0 } : { salePercent: saleValue, salePrice: 0 })
                } : variant
            )
        );
    };

    const handleCreateVariant = (newVariant) => {

        const newAttrString = JSON.stringify(newVariant.attributes.map(attr => ({ value: attr.value, id: attr.id })));
        const isDuplicate = variants.some(existingVariant => {
            const existingAttrString = JSON.stringify(existingVariant.attributes.map(attr => ({ value: attr.value, id: attr.id })));
            return existingAttrString === newAttrString;
        });

        // Nếu không trùng, thêm biến thể mới
        if (!isDuplicate) {
            setVariants(prev => [...prev, newVariant]);
        } else {
            message.error("Biến thể này đã tồn tại!");
        }

        // console.log("newVariant", newVariant);

        // setVariants(prev => [...prev, newVariant]);
    };

    function removeVariantByIndex(variants, indexToRemove) {
        console.log("indexToRemove", indexToRemove);

        if (indexToRemove < 0 || indexToRemove >= variants.length) {
            console.error("Index không hợp lệ");
            return variants; // Trả về danh sách không thay đổi nếu index không hợp lệ
        }

        let newVariant = variants.filter((_, index) => index !== indexToRemove);

        setVariants(newVariant);
    }

    // 
    const [specs, setSpecs] = useState([]);
    const [selectedSpec, setSelectedSpec] = useState(null);
    const [inputValue, setInputValue] = useState("");
    const [specifications, setSpecifications] = useState([]);

    const handleAddSpec = () => {
        if (selectedSpec && inputValue) {
            setSpecs([...specs, { specification_id: selectedSpec, value: inputValue }]);
            setSelectedSpec(null);
            setInputValue("");
        }
    };

    const handleRemoveSpec = (index) => {
        setSpecs(specs.filter((_, i) => i !== index));
    };

    const handleValueChangeSpec = (index, value) => {
        const newSpecs = [...specs];
        newSpecs[index].value = value;
        setSpecs(newSpecs);
    };

    const handlerDeleteSoftVariant = (id, variants, index) => {
        try {

            Swal.fire({
                title: "Are you sure?",
                text: "You won't be able to revert this!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Yes, delete it!"
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await productVariantApi.deleteSoft(id);

                    if (res && res.success) {
                        message.success('Deleted successfully!');
                        removeVariantByIndex(variants, index)
                        // fetchData(pagination.current, pagination.pageSize);
                    } else {
                        message.error('Failed to delete!');
                    }


                }
            });

        } catch (error) {
            message.error('Failed to delete!');
        }
    }

    const handlerValidate = (data) => {
        try {

            setValidate({})

            let valid = {}

            if (!data.name) {
                valid.name = "Vui lòng nhập tên sản phẩm";
            }

            if (!data.description || data.description == "<p><br></p>") {
                valid.description = "Vui lòng nhập mô tả sản phẩm";
            }

            if (!data.short_description) {
                valid.short_description = "Vui lòng nhập mô tả ngắn sản phẩm";
            }

            if (data.short_description.length > 255) {
                valid.short_description = "Mô tả ngắn không được vượt quá 255 ký tự";
            }


            // if (data.img_path.length === 0) {
            //     valid.img_path = "Vui chọn hình ảnh sản phẩm";
            // }

            if (productType === "simple") {
                if (!data.price && data.price !== 0) {
                    valid.price = "Vui nhập giá bán";
                } else {
                    const price = Math.floor(Number(data.price));
                    console.log("Price before validation:", data.price, "Normalized price:", price, "Length:", price.toString().length);

                    if (isNaN(price) || price <= 0) {
                        valid.price = "Giá phải là số dương và lớn hơn 0";
                    } else if (price.toString().length > 8) {
                        valid.price = "Giá không được vượt quá 8 con số";
                    }
                }

                if (!data.stock) {
                    valid.stock = "Vui lòng nhập số lượng sản phẩm"
                }
            }

            if (!data.sku) {
                valid.sku = "Vui lòng nhập mã sản phẩm"
            }

            if (data.categories.length === 0) {
                valid.categories = "Vui lòng chọn danh mục sản phẩm"
            }

            if (data.tags.length === 0) {
                valid.tags = "Vui lòng chọn tag sản phẩm"
            }

            if (isSale) {

                if ((data.sale_percent === 0 || isNaN(data.sale_percent)) && discountType === "percent") {
                    valid.sale_percent = "Vui lòng nhập phần trăm giảm giá"
                }

                if ((data.sale_price === 0 || isNaN(data.sale_price)) && discountType === "amount") {
                    valid.sale_price = "Vui lòng nhập giá khuyến mãi"
                }

                if (data.sale_price && data.sale_price >= data.price) {
                    valid.sale_price = "Giá khuyến mãi phải nhỏ hơn giá gốc"
                }

            }

            if (!data.brand) {
                valid.brand = "Vui lòng chọn thương hiệu sản phẩm"
            }

            if (Object.keys(valid).length > 0) {
                setValidate(valid);
                return false;
            }

            return true

        } catch (error) {
            console.log(error);

            return error
        }
    }

    const [variantErrors, setVariantErrors] = useState([]);

    const validateVariants = (variants) => {
        let errors = [];

        variants.forEach((variant, i) => {
            let error = {};

            if (!variant.sku || variant.sku.trim() === "") {
                error.sku = "SKU không được để trống.";
            }

            if (variant.price === undefined || variant.price === null || variant.price === "") {
                error.price = "Giá không được để trống.";
            } else {
                // Chuyển thành số nguyên, bỏ phần thập phân
                const price = Math.floor(Number(variant.price)); // parseInt cũng được: parseInt(variant.price, 10)
                if (isNaN(price) || price <= 0) {
                    error.price = "Giá phải là số dương và lớn hơn 0.";
                } else if (price.toString().length > 8) {
                    error.price = "Giá không được vượt quá 8 con số";
                }
            }

            if (!variant.stock || isNaN(variant.stock) || variant.stock <= 0) {
                error.stock = "Số lượng phải lớn hơn 0.";
            }

            if (variant.isSale) {
                if (variant.saleType === "salePercent") {
                    if (!variant.salePercent || isNaN(variant.salePercent) || variant.salePercent <= 0 || variant.salePercent > 100) {
                        error.salePercent = "Phần trăm giảm giá phải từ 1 - 100.";
                    }
                } else {
                    if (!variant.salePrice || isNaN(variant.salePrice) || variant.salePrice <= 0 || variant.salePrice >= variant.price) {
                        error.salePrice = "Giá khuyến mãi phải nhỏ hơn giá gốc.";
                    }
                }
            }

            if (!variant.attributes || variant.attributes.length === 0) {
                error.attributes = "Cần ít nhất một thuộc tính.";
            }

            if (Object.keys(error).length > 0) {
                errors[i] = error;
            }
        });

        setVariantErrors(errors);
        return errors.length === 0;
    };

    const handlerSubmit = async () => {
        try {

            setLoadingEdit(true);

            let isValid = handlerValidate(productData)

            if (!isValid) {
                return;
            }

            if (productType === "variable") {

                // if (productAttributes.length === 0) {
                //     message.error("Vui lòng thêm thuộc tính cho sản phẩm");
                //     return;
                // }

                let isValidVariants = validateVariants(variants);
                if (!isValidVariants) return;
            }

            const formData = new FormData();

            formData.append("name", productData.name);
            formData.append("short_description", productData.short_description);
            formData.append("description", productData.description);
            formData.append("sku", productData.sku);
            formData.append("brand_id", productData.brand);

            if (productData?.img_path[0]?.originFileObj instanceof File) {
                formData.append("img_path", productData?.img_path[0]?.originFileObj);
            }

            productData.categories.forEach(category => {
                formData.append("categorie_ids[]", category);
            });

            let tagsOld = productData?.tags.filter(item => /^\d+$/.test(item));
            let tagsNew = productData?.tags.filter(item => !/^\d+$/.test(item));

            if (tagsOld.length > 0) {
                tagsOld.forEach(tag => {
                    formData.append("tags[]", tag);
                });
            }

            if (tagsNew.length > 0) {
                tagsNew.forEach(tag => {
                    formData.append("tagsNew[]", tag);
                });
            }

            formData.append("active", productData.active ? 1 : 0);

            if (productType === "simple") {

                formData.append("price", productData.price);

                if (isSale) {
                    if (discountType === "percent") {
                        formData.append("sale_percent", productData.sale_percent);
                    } else {
                        formData.append("sale_price", productData.sale_price);
                    }
                }

                formData.append("stock", productData.stock);

                if (productData.albums && productData.albums.length > 0) {
                    productData.albums.forEach((image, index) => {
                        formData.append(`albums[]`, image.originFileObj);
                    });
                }

            } else {

                variants.forEach((variant, index) => {
                    formData.append(`variants[${index}][id]`, variant.id);
                    formData.append(`variants[${index}][sku]`, variant.sku);
                    formData.append(`variants[${index}][price]`, variant.price);
                    formData.append(`variants[${index}][stock]`, variant.stock);

                    if (variant.isSale) {
                        if (variant.saleType === "salePercent") {
                            formData.append(`variants[${index}][salePercent]`, variant.salePercent);
                        } else {
                            formData.append(`variants[${index}][salePrice]`, variant.salePrice);
                        }
                    }

                    formData.append(`variants[${index}][active]`, variant.active ? 1 : 0);

                    variant.attributes.forEach((attr, attrIndex) => {
                        formData.append(`variants[${index}][attributes][${attrIndex}][value]`, attr.value);
                        formData.append(`variants[${index}][attributes][${attrIndex}][id]`, attr.id);
                    });


                    if (variant.image && variant.image.length > 0) {
                        variant.image.forEach((image, imgIndex) => {
                            formData.append(`variants[${index}][albums][]`, image.originFileObj);
                        });
                    }
                });
            }

            // Thêm thông số kỹ thuật (specs)
            specs.forEach((spec, index) => {
                formData.append(`specs[${index}][specification_id]`, spec.specification_id);
                formData.append(`specs[${index}][value]`, spec.value);
            });

            if (albumDelete.length > 0) {
                albumDelete.forEach(id => {
                    formData.append(`delete_albums[]`, id);
                })
            }

            formData.append("type", productType);
            formData.append("_method", "PUT");


            let res = await productApi.updateFull(productData.id, formData)

            // console.log(res);

            if (res && res.success) {
                message.success(res.message);
            } else {
                message.error(res.message);
            }


        } catch (error) {
            if (error.response.data.errors) {
                Object.keys(error.response.data.errors).forEach((item) => {
                    message.error(error.response.data.errors[item]);
                })
            } else {
                message.error(error.message);
            }
        } finally {
            setLoadingEdit(false);
        }
    }

    const handlerDeleteAlbum = (id, variantId = null) => {
        setAlbumDelete(pre => [...pre, id]);

        if (variantId) {
            setVariants(pre =>
                pre.map(variant =>
                    variant.id === variantId
                        ? { ...variant, preview: variant.preview.filter(image => image.id !== id) }
                        : variant // Cần return variant nếu không thay đổi
                )
            );

        } else {
            setProductData(pre => ({ ...pre, preview_img: pre.preview_img.filter(image => image.id !== id) }))
        }
    }

    const [loadingDes, setLoadingDes] = useState(false);
    const [loadingTag, setLoadingTag] = useState(false);

    const handleGenerateDescription = async (action, apiKey, model, type) => {

        setLoadingDes(true);

        try {
            let res = await handlerAI({
                action: action,
                apiKey: apiKey,
                model: model,
                prompt: productData.name,
                descriptionType: type,
            })

            console.log("res", res);

            if (res && res.success) {
                setProductData({
                    ...productData,
                    short_description: res.data
                })
            }

        } catch (error) {
            return {
                success: false,
                message: error.message,
            }

        } finally {
            setLoadingDes(false);
        }
    }

    const handleGenerateTags = async (action, apiKey, model, type) => {

        setLoadingTag(true);

        try {
            let res = await handlerAI({
                action: action,
                apiKey: apiKey,
                model: model,
                prompt: productData.name,
                descriptionType: type,
            })

            if (res && res.success) {
                setProductData({
                    ...productData,
                    tags: [
                        ...productData.tags,
                        ...res.data]
                })
            }

        } catch (error) {
            return {
                success: false,
                message: error.message,
            }

        } finally {
            setLoadingTag(false);
        }
    }

    const handlerSetPrice = () => {

        if (!price && price !== 0) {
            message.error("Vui lòng nhập giá sản phẩm");
            return;
        }

        const normalizedPrice = Math.floor(Number(price)); // Chuẩn hóa thành số nguyên

        if (isNaN(normalizedPrice) || normalizedPrice <= 0) {
            message.error("Giá phải là số dương và lớn hơn 0");
            return;
        }

        if (normalizedPrice.toString().length > 8) {
            message.error("Giá không được vượt quá 8 con số");
            return;
        }

        // Cập nhật variants một cách bất biến
        setVariants(prev =>
            prev.map(variant => {
                console.log("variant", variant, price);
                if (!variant.price || variant.price === 0) {
                    console.log("variant", variant, price);
                    return { ...variant, price: Number(price) }; // Tạo bản sao mới và cập nhật giá
                }
                return variant;
            })
        );

        message.success("Set giá thành công");
        setPrice(0);
        setIsModalOpen(false);
    }

    return (
        <>
            {editLoading ? <LoadingSpiner className="mt-[300px]" /> : (
                <div className="p-6 max-w-full mx-auto bg-white dark:bg-[#2E3248] shadow-lg rounded-xl">

                    <div className="flex items-center gap-2 mb-2">
                        <LeftCircleOutlined onClick={() => navigate('/admin/products')} />
                        <h2 className="text-2xl font-bold dark:text-white">{t("sp.updatesp")}</h2>
                    </div>
                    <Row gutter={16}>
                        <Col span={17}>
                            <Form layout="vertical">
                                <Card className="mb-4">
                                    <div className="mb-5">
                                        <label htmlFor="sku" className="block mb-1">{t("sp.masp")}</label>
                                        <Input placeholder={t("sp.nhapmasp")} value={productData.sku} onChange={(e) => setProductData({ ...productData, sku: e.target.value })} />
                                        {validate.sku && <p className="text-red-500">{validate.sku}</p>}
                                    </div>
                                    <div className="mb-5">
                                        <label htmlFor="name" className="block mb-1">{t("sp.tensp")}</label>
                                        <Input placeholder={t("sp.nhaptensp")} value={productData.name} onChange={(e) => setProductData({ ...productData, name: e.target.value })} />
                                        {validate.name && <p className="text-red-500">{validate.name}</p>}
                                    </div>

                                    <div className="mb-5">
                                        <label htmlFor="description" className="block mb-1">{t("sp.motasp")}</label>
                                        <JoditEditor
                                            ref={editor}
                                            value={productData.description}
                                            onBlur={(newContent) => setProductData({ ...productData, description: newContent })}
                                        />
                                        {validate.description && <p className="text-red-500">{validate.description}</p>}
                                    </div>

                                </Card>

                                {/* <Card className="mb-4">
                            <Form.Item label="Loại sản phẩm">
                                <Radio.Group onChange={(e) => setProductType(e.target.value)} value={productType}>
                                    <Radio value="simple">Sản phẩm bình thường</Radio>
                                    <Radio value="variable">Sản phẩm biến thể</Radio>
                                </Radio.Group>
                            </Form.Item>
                        </Card> */}

                                <Card className="mb-4">
                                    {productType === "simple" ?
                                        <div>
                                            <div className="mb-5">
                                                <label htmlFor="price" className="block mb-1">{t("vch.price")}</label>
                                                <InputNumber min={0} precision={0} className="w-full" value={productData.price} placeholder="Nhập giá sản phẩm" onChange={(e) => setProductData({ ...productData, price: e })} />
                                                {validate.price && <p className="text-red-500">{validate.price}</p>}
                                            </div>

                                            <div className="mb-5">
                                                <label htmlFor="stock" className="block mb-1">{t("sp.sl")}</label>
                                                <InputNumber min={0} precision={0} className="w-full" value={productData.stock} placeholder={t("sp.nhapSL")} onChange={(e) => setProductData({ ...productData, stock: e })} />
                                                {validate.stock && <p className="text-red-500">{validate.stock}</p>}
                                            </div>

                                            <Form.Item label={t("sp.giamgia")}>
                                                <Switch
                                                    checked={isSale} // Đảm bảo giá trị là boolean
                                                    onChange={() => setIsSale(!isSale)}
                                                />
                                            </Form.Item>

                                            {isSale && <>
                                                <div className="mb-5">
                                                    <label htmlFor="discount_type" className="block mb-3">{t("sp.loaigg")}</label>
                                                    <Radio.Group checked={productData.sale_price ? "amount" : "percent"} onChange={(e) => setDiscountType(e.target.value)} value={discountType}>
                                                        <Radio value="amount">{t("sp.sotien")}</Radio>
                                                        <Radio value="percent">{t("sp.phantram")}</Radio>
                                                    </Radio.Group>
                                                </div>
                                                {discountType === "amount" ? (
                                                    <div className="mb-5">
                                                        <label htmlFor="sale_price" className="block mb-1">{t("sp.giakm")}</label>
                                                        <InputNumber precision={0} min={0} className="w-full" value={productData.sale_price} placeholder={t("sp.nhapgiakm")} onChange={(e) => setProductData({ ...productData, sale_price: e })} />
                                                        {validate.sale_price && <p className="text-red-500">{validate.sale_price}</p>}
                                                    </div>
                                                ) : (
                                                    <div className="mb-5">
                                                        <label htmlFor="discount_percent" className="block mb-1">{t("sp.phantramgg")}</label>
                                                        <InputNumber precision={0} min={0} max={100} className="w-full" value={productData.sale_percent} placeholder={t("sp.nhapptgg")} onChange={(e) => setProductData({ ...productData, sale_percent: e })} />
                                                        {validate.sale_percent && <p className="text-red-500">{validate.sale_percent}</p>}
                                                    </div>
                                                )}
                                            </>}

                                        </div>
                                        :
                                        <Tabs defaultActiveKey="5">
                                            {/* <TabPane tab="Kho hàng" key="2">
                                        <Form.Item label="Số lượng tồn kho" name="stock">
                                            <InputNumber min={0} className="w-full" placeholder="Nhập số lượng tồn kho" />
                                        </Form.Item>
                                        <Form.Item label="Quản lý kho hàng?" valuePropName="checked">
                                            <Switch />
                                        </Form.Item>
                                    </TabPane> */}
                                            <TabPane tab={t("sp.thuoctinh")} key="3">
                                                <Form layout="vertical">
                                                    <Row gutter={24}>
                                                        <Col span={24}>
                                                            <Form.Item label={t("sp.thuoctinh")}>
                                                                {productAttributes.map((attr, index) => (
                                                                    <Row key={index} gutter={15} className="mb-4">
                                                                        <Col span={11}>
                                                                            <Select
                                                                                value={attr.attribute}
                                                                                onChange={(value) => handleAttributeChange(index, value)}
                                                                                placeholder={t("sp.chonthuoctinh")}
                                                                            >
                                                                                {attributes
                                                                                    .filter(item => !productAttributes.some(attr => attr.attribute === item.name))
                                                                                    .map(attribute => (
                                                                                        <Option key={attribute.id} value={attribute.name}>
                                                                                            {attribute.name}
                                                                                        </Option>
                                                                                    ))}
                                                                            </Select>
                                                                        </Col>
                                                                        <Col span={11}>
                                                                            {attr.attribute && (
                                                                                <Select
                                                                                    mode="multiple"
                                                                                    placeholder={t("sp.chongiatri")}
                                                                                    value={attr.value.map(v => v.value)}
                                                                                    onChange={(value) => handleValueChange(index, value)}
                                                                                >
                                                                                    {attributes
                                                                                        .find(item => item.name === attr.attribute)
                                                                                        ?.values.map(value => (
                                                                                            <Option key={value.id} value={value.value}>
                                                                                                {value.value}
                                                                                            </Option>
                                                                                        ))}
                                                                                </Select>
                                                                            )}
                                                                        </Col>
                                                                        <Col span={2}>
                                                                            <Button
                                                                                type="danger"
                                                                                icon={<MinusCircleOutlined />}
                                                                                onClick={() => handleRemoveAttribute(index)}
                                                                            />
                                                                        </Col>
                                                                    </Row>
                                                                ))}
                                                                <Button type="dashed" onClick={handleAddAttribute} icon={<PlusOutlined />}>
                                                                    {t("sp.themthuoctinh")}
                                                                </Button>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                </Form>
                                            </TabPane>
                                            {productType === "variable" && (
                                                <TabPane tab={t("sp.bienthe")} key="5">
                                                    <Tabs defaultActiveKey="1">
                                                        <TabPane tab={t("sp.taotudong")} key="1">
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <Button onClick={generateVariants} disabled={productAttributes.length === 0} type="primary" icon={<PlusOutlined />}>
                                                                        {t("sp.taobienthetudong")}
                                                                    </Button>
                                                                    <Link to="/admin/product-variants/trash" className="ml-4 text-red-500 font-medium"><DeleteOutlined className="font-medium" /> {t("vch.trashCan")}</Link>
                                                                </div>
                                                                <Button onClick={showModal}>
                                                                    {t("sp.themgia")}
                                                                </Button>
                                                            </div>
                                                            <Collapse className="mt-4">
                                                                {variants.map((variant, index) => (
                                                                    <Panel
                                                                        header={variant.attributes.map(attr => attr.value).join(" - ")}
                                                                        key={index}
                                                                        extra={
                                                                            <div className="flex gap-3">
                                                                                <Switch
                                                                                    defaultChecked
                                                                                    checked={variant.active}
                                                                                    onChange={(value, e) => {
                                                                                        if (e) e.stopPropagation();
                                                                                        setVariants(pre =>
                                                                                            pre.map((v, i) =>
                                                                                                i === index ? { ...v, active: value } : v
                                                                                            )
                                                                                        )
                                                                                    }}
                                                                                />
                                                                                <DeleteOutlined
                                                                                    style={{ fontSize: "20px" }}
                                                                                    onClick={(event) => {
                                                                                        event.stopPropagation();
                                                                                        if (variant.id) {
                                                                                            handlerDeleteSoftVariant(variant.id, variants, index)
                                                                                        } else {
                                                                                            removeVariantByIndex(variants, index)
                                                                                        }
                                                                                    }} />
                                                                                <EyeOutlined
                                                                                    style={{ fontSize: "20px" }} />
                                                                            </div>
                                                                        }>

                                                                        <Form layout="vertical">
                                                                            <Form.Item label="SKU">
                                                                                <Input className="w-full" placeholder={t("sp.nhapsku")} defaultValue={variant.sku} onChange={(e) => setVariants(pre =>
                                                                                    pre.map((v, i) =>
                                                                                        i === index ? { ...v, sku: e.target.value } : v
                                                                                    )
                                                                                )} />
                                                                                {variantErrors[index]?.sku && <p className="text-red-500">{variantErrors[index].sku}</p>}
                                                                            </Form.Item>
                                                                            <Form.Item label={t("vch.price")}>
                                                                                <InputNumber precision={0} min={0} className="w-full" placeholder={t("sp.nhapgiatri")} value={variant.price} onChange={(value) => setVariants(pre =>
                                                                                    pre.map((v, i) =>
                                                                                        i === index ? { ...v, price: value } : v
                                                                                    )
                                                                                )} />
                                                                                {variantErrors[index]?.price && <p className="text-red-500">{variantErrors[index].price}</p>}
                                                                            </Form.Item>
                                                                            <Form.Item label={t("sp.sl")}>
                                                                                <InputNumber precision={0} min={0} className="w-full" placeholder={t("sp.nhapSL")} defaultValue={variant.stock} onChange={(value) => setVariants(pre =>
                                                                                    pre.map((v, i) =>
                                                                                        i === index ? { ...v, stock: value } : v
                                                                                    )
                                                                                )} />
                                                                                {variantErrors[index]?.stock && <p className="text-red-500">{variantErrors[index].stock}</p>}
                                                                            </Form.Item>
                                                                            <Form.Item label={t("vch.image")}>
                                                                                <Upload
                                                                                    listType="picture-card"
                                                                                    fileList={variant.image}
                                                                                    beforeUpload={() => false}
                                                                                    onChange={(info) => {
                                                                                        const newFileList = info.fileList;
                                                                                        setVariants(pre =>
                                                                                            pre.map((v, i) =>
                                                                                                i === index ? { ...v, image: newFileList } : v
                                                                                            )
                                                                                        );
                                                                                    }}
                                                                                    multiple
                                                                                >
                                                                                    <div>
                                                                                        <PlusOutlined />
                                                                                        <div style={{ marginTop: 8 }}>{t("sp.themanh")}</div>
                                                                                    </div>
                                                                                </Upload>
                                                                                <Divider plain>{t("sp.previewImage")}</Divider>
                                                                                {variant.preview.length > 0 &&
                                                                                    <div className="flex gap-2 flex-wrap">
                                                                                        {variant.preview.map((image, index) => (
                                                                                            <div key={image.id} className="relative group">
                                                                                                {/* Ảnh */}
                                                                                                <Image
                                                                                                    width={100}
                                                                                                    height={100}
                                                                                                    src={image.url}
                                                                                                    alt={`Image ${index}`}
                                                                                                    className="rounded-md object-cover"
                                                                                                />

                                                                                                {/* Nút Xoá */}
                                                                                                <button
                                                                                                    onClick={() => handlerDeleteAlbum(image.id, variant.id)}
                                                                                                    className="absolute top-1 right-1 text-md bg-red-500 rounded-sm text-white p-1 opacity-0 group-hover:opacity-100 transition"
                                                                                                >
                                                                                                    <DeleteOutlined />
                                                                                                </button>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                }
                                                                            </Form.Item>
                                                                            <SaleInput variant={variant} index={index} onUpdateSale={handleUpdateSale} variantErrors={variantErrors[index]} />
                                                                        </Form>
                                                                    </Panel>
                                                                ))}
                                                            </Collapse>
                                                        </TabPane>
                                                        <TabPane tab={t("sp.taothucong")} key="2">
                                                            <ManualVariantCreator attributes={productAttributes} onCreateVariant={handleCreateVariant} />
                                                            <Collapse className="mt-4">
                                                                {variants.map((variant, index) => (
                                                                    <Panel
                                                                        header={variant.attributes.map(attr => attr.value).join(" - ")}
                                                                        key={index}
                                                                        extra={
                                                                            <div className="flex gap-3">
                                                                                <Switch
                                                                                    defaultChecked
                                                                                    checked={variant.active}
                                                                                    onChange={(value, e) => {
                                                                                        if (e) e.stopPropagation();
                                                                                        setVariants(pre =>
                                                                                            pre.map((v, i) =>
                                                                                                i === index ? { ...v, active: value } : v
                                                                                            )
                                                                                        )
                                                                                    }}
                                                                                />
                                                                                <DeleteOutlined
                                                                                    style={{ fontSize: "20px" }}
                                                                                    onClick={(event) => {
                                                                                        event.stopPropagation();
                                                                                        if (variant.id) {
                                                                                            handlerDeleteSoftVariant(variant.id, variants, index)
                                                                                        } else {
                                                                                            removeVariantByIndex(variants, index)
                                                                                        }
                                                                                    }} />
                                                                                <EyeOutlined
                                                                                    style={{ fontSize: "20px" }} />
                                                                            </div>
                                                                        }>

                                                                        <Form layout="vertical">
                                                                            <Form.Item label="SKU">
                                                                                <Input className="w-full" placeholder={t("sp.nhapsku")} defaultValue={variant.sku} onChange={(e) => setVariants(pre =>
                                                                                    pre.map((v, i) =>
                                                                                        i === index ? { ...v, sku: e.target.value } : v
                                                                                    )
                                                                                )} />
                                                                                {variantErrors[index] && variantErrors[index].sku && <span className="text-red-500">{variantErrors[index].sku}</span>}
                                                                            </Form.Item>
                                                                            <Form.Item label={t("sp.price")}>
                                                                                <InputNumber precision={0} min={0} className="w-full" placeholder={t("sp.nhapgiatri")} value={variant.price} onChange={(value) => setVariants(pre =>
                                                                                    pre.map((v, i) =>
                                                                                        i === index ? { ...v, price: value } : v
                                                                                    )
                                                                                )} />
                                                                                {variantErrors[index] && variantErrors[index].price && <span className="text-red-500">{variantErrors[index].price}</span>}
                                                                            </Form.Item>
                                                                            <Form.Item label={t("sp.sl")}>
                                                                                <InputNumber precision={0} min={0} className="w-full" placeholder={t("sp.nhapSL")} defaultValue={variant.stock} onChange={(value) => setVariants(pre =>
                                                                                    pre.map((v, i) =>
                                                                                        i === index ? { ...v, stock: value } : v
                                                                                    )
                                                                                )} />
                                                                                {variantErrors[index] && variantErrors[index].stock && <span className="text-red-500">{variantErrors[index].stock}</span>}
                                                                            </Form.Item>
                                                                            <Form.Item label={t("vch.image")}>
                                                                                <Upload
                                                                                    listType="picture-card"
                                                                                    fileList={variant.image}
                                                                                    beforeUpload={() => false}
                                                                                    onChange={(info) => {
                                                                                        const newFileList = info.fileList;
                                                                                        setVariants(pre =>
                                                                                            pre.map((v, i) =>
                                                                                                i === index ? { ...v, image: newFileList } : v
                                                                                            )
                                                                                        );
                                                                                    }}
                                                                                    multiple
                                                                                >
                                                                                    <div>
                                                                                        <PlusOutlined />
                                                                                        <div style={{ marginTop: 8 }}>{t("sp.themanh")}</div>
                                                                                    </div>
                                                                                </Upload>
                                                                                <Divider plain>{t("sp.previewImage")}</Divider>
                                                                                {variant.preview.length > 0 &&
                                                                                    <div className="flex gap-2 flex-wrap">
                                                                                        {variant.preview.map((image, index) => (
                                                                                            <div key={image.id} className="relative group">
                                                                                                {/* Ảnh */}
                                                                                                <Image
                                                                                                    width={100}
                                                                                                    height={100}
                                                                                                    src={image.url}
                                                                                                    alt={`Image ${index}`}
                                                                                                    className="rounded-md object-cover"
                                                                                                />

                                                                                                {/* Nút Xoá */}
                                                                                                <button
                                                                                                    onClick={() => handlerDeleteAlbum(image.id, variant.id)}
                                                                                                    className="absolute top-1 right-1 text-md bg-red-500 rounded-sm text-white p-1 opacity-0 group-hover:opacity-100 transition"
                                                                                                >
                                                                                                    <DeleteOutlined />
                                                                                                </button>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                }
                                                                            </Form.Item>
                                                                            <SaleInput variant={variant} index={index} onUpdateSale={handleUpdateSale} variantErrors={variantErrors[index]} />
                                                                        </Form>
                                                                    </Panel>
                                                                ))}
                                                            </Collapse>
                                                        </TabPane>
                                                    </Tabs>
                                                </TabPane>
                                            )}
                                        </Tabs>
                                    }

                                </Card>

                                <Card className="mb-4">
                                    <p className="text-md font-medium mb-5">{t("sp.thongsokt")}</p>
                                    <Form layout="vertical">
                                        <Row gutter={15} className="mb-4">
                                            <Col span={11}>
                                                <Select
                                                    placeholder={t("sp.chonthuoctinh")}
                                                    value={selectedSpec}
                                                    onChange={(value) => setSelectedSpec(value)}
                                                    style={{ width: "100%" }}
                                                >
                                                    {Object.entries(specifications).map(([id, name]) => {
                                                        if (specs.some(spec => spec.specification_id === id)) return null

                                                        return <Option key={id} value={id}>
                                                            {name}
                                                        </Option>
                                                    })}
                                                </Select>
                                            </Col>
                                            <Col span={11}>
                                                <Input
                                                    placeholder={t("sp.nhapgiatri")}
                                                    value={inputValue}
                                                    onChange={(e) => setInputValue(e.target.value)}
                                                />
                                            </Col>
                                            <Col span={2}>
                                                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddSpec} />
                                            </Col>
                                        </Row>

                                        {specs.map((spec, index) => (
                                            <Row key={index} gutter={15} className="mb-4">
                                                <Col span={11}>
                                                    <Input value={specifications[spec.specification_id]} disabled />
                                                </Col>
                                                <Col span={11}>
                                                    <Input
                                                        value={spec.value}
                                                        onChange={(e) => handleValueChangeSpec(index, e.target.value)}
                                                    />
                                                </Col>
                                                <Col span={2}>
                                                    <Button
                                                        type="danger"
                                                        icon={<MinusCircleOutlined />}
                                                        onClick={() => handleRemoveSpec(index)}
                                                    />
                                                </Col>
                                            </Row>
                                        ))}
                                    </Form>

                                </Card>

                                <Card>
                                    <div className="mb-5">
                                        <div className="flex items-center justify-between mb-2">
                                            <label htmlFor="short_description" className="block mb-1">{t("vch.shortDescription")}</label>
                                            <div className="flex gap-3">
                                                <Button disabled={productData.name === '' || settings.is_usedkey_GPT == 0} onClick={() => handleGenerateDescription("GPT", settings.keyChatGPT, "gpt-3.5-turbo", 'short')}>Chat GPT</Button>
                                                <Button disabled={productData.name === '' || settings.is_used_Key_gemini == 0} onClick={() => handleGenerateDescription("Gemini", settings.keyGemini, "gemini-1.5-pro", 'short')}>Google Gemini</Button>
                                            </div>
                                        </div>
                                        {/* Hiển thị skeleton khi loading */}
                                        {loadingDes ? (
                                            <Skeleton active paragraph={{ rows: 4 }} />
                                        ) : (
                                            <>
                                                <Input.TextArea
                                                    rows={4}
                                                    placeholder={t("sp.nhapmotangan")}
                                                    value={productData.short_description}
                                                    onChange={(e) => setProductData({ ...productData, short_description: e.target.value })}
                                                />
                                                {validate.short_description && (
                                                    <p className="text-red-500">{validate.short_description}</p>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </Card>
                            </Form>
                        </Col>

                        <Col span={7}>
                            <Card className="mb-4">

                                <Form.Item label={t("sp.congkhai")}>
                                    <Switch
                                        checked={!!productData.active} // Đảm bảo giá trị là boolean
                                        onChange={(value) => setProductData((prev) => ({ ...prev, active: value ? 1 : 0 }))}
                                    />
                                </Form.Item>
                                <Button type="primary" className="w-full" onClick={handlerSubmit} loading={loadingEdit}>Cập nhật</Button>
                            </Card>
                            <Card className="mb-4">
                                <h3 className="text-lg font-semibold mb-2">{t("sp.anhdd")}</h3>
                                <div className="flex items-center gap-2">
                                    <Upload
                                        listType="picture-card"
                                        fileList={productData.img_path}
                                        onChange={handleAvatarChange}
                                        onRemove={() => setProductData({ ...productData, img_path: [] })}
                                        beforeUpload={() => false}
                                        maxCount={1}
                                        showUploadList={{ showPreviewIcon: true }}
                                    >
                                        {productData.img_path.length < 1 && (
                                            <div>
                                                <PlusOutlined />
                                                <div style={{ marginTop: 8 }}>{t("sp.chonanh")}</div>
                                            </div>
                                        )}
                                    </Upload>
                                    {productData.img_path.length == 0 && <Image
                                        width={100}
                                        height={100}
                                        src={image}
                                        className="rounded-md object-cover"
                                    />}

                                </div>
                            </Card>
                            {productType === "simple" && <Card className="mb-4">
                                <h3 className="text-lg font-semibold mb-2">{t("sp.albumanh")}</h3>
                                <Upload
                                    listType="picture-card"
                                    fileList={productData.albums}
                                    onChange={handleGalleryChange}
                                    beforeUpload={() => false}
                                    multiple
                                    showUploadList={{ showPreviewIcon: false }}
                                >
                                    <div>
                                        <PlusOutlined />
                                        <div style={{ marginTop: 8 }}>{t("sp.themanh")}</div>
                                    </div>
                                </Upload>

                                <Divider plain>{t("sp.previewImage")}</Divider>
                                {productData.preview_img.length > 0 &&
                                    <div className="flex gap-2 flex-wrap">
                                        {productData.preview_img.map((image, index) => (
                                            <div key={image.id} className="relative group">
                                                {/* Ảnh */}
                                                <Image
                                                    width={100}
                                                    height={100}
                                                    src={image.url}
                                                    alt={`Image ${index}`}
                                                    className="rounded-md object-cover"
                                                />

                                                {/* Nút Xoá */}
                                                <button
                                                    onClick={() => handlerDeleteAlbum(image.id)}
                                                    className="absolute top-1 right-1 text-md bg-red-500 rounded-sm text-white p-1 opacity-0 group-hover:opacity-100 transition"
                                                >
                                                    <DeleteOutlined />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                }
                            </Card>}

                            <Card className="mb-4 shadow-md" bordered={false}>
                                <Form layout="vertical">
                                    {/* Danh mục */}
                                    <Form.Item label={t("sidebar.categories")}>
                                        <Select
                                            mode="multiple"
                                            placeholder={t("sp.chondanhmuc")}
                                            showSearch
                                            optionFilterProp="children"
                                            value={productData.categories}
                                            onChange={(value) => setProductData({ ...productData, categories: value })}
                                            allowClear
                                        >
                                            {
                                                Object.entries(categories).map(([id, name]) => (
                                                    <Option key={id} value={id}>{name}</Option>
                                                ))
                                            }
                                        </Select>
                                        {validate.categories && <p className="text-red-500">{validate.categories}</p>}
                                    </Form.Item>

                                    {/* Tags */}
                                    {/* <Form.Item label="Tags">
                                        <Select
                                            mode="tags"
                                            placeholder="Nhập tags sản phẩm"
                                            value={productData.tags}
                                            showSearch
                                            optionFilterProp="children"
                                            onChange={(value) => setProductData({ ...productData, tags: value })}
                                            allowClear
                                        >
                                            {
                                                Object.entries(tags).map(([id, name]) => (
                                                    <Option key={id} value={id}>{name}</Option>
                                                ))
                                            }
                                        </Select>
                                        {validate.tags && <p className="text-red-500">{validate.tags}</p>}
                                    </Form.Item> */}

                                    {/* Tags */}
                                    <Form.Item label={t("sidebar.brands")}>
                                        <Select
                                            placeholder={t("sp.nhapbrand")}
                                            value={productData.brand}
                                            onChange={(value) => setProductData({ ...productData, brand: value })}
                                            allowClear
                                        >
                                            {
                                                Object.entries(brands).map(([id, name]) => (
                                                    <Option key={id} value={id}>{name}</Option>
                                                ))
                                            }
                                        </Select>
                                        {validate.brand && <p className="text-red-500">{validate.brand}</p>}
                                    </Form.Item>

                                    {/* Tags */}
                                    <div className="mb-5">
                                        <div className="mb-2 flex items-center justify-between">
                                            <label htmlFor="tags" className="block">{t("sidebar.tags")}</label>
                                            <div className="flex gap-3">
                                                <Button size="small" disabled={productData.name === '' || settings.is_usedkey_GPT == 0} onClick={() => handleGenerateTags("GPT", settings.keyChatGPT, "gpt-3.5-turbo", 'tags')}>Chat GPT</Button>
                                                <Button size="small" disabled={productData.name === '' || settings.is_used_Key_gemini == 0} onClick={() => handleGenerateTags("Gemini", settings.keyGemini, "gemini-1.5-pro", 'tags')}>Google Gemini</Button>
                                            </div>
                                        </div>
                                        {loadingTag ? (
                                            <Skeleton.Input active block style={{ height: 32 }} /> // Skeleton cho Select
                                        ) : (
                                            <>
                                                <Select
                                                    mode="tags"
                                                    placeholder={t("sp.nhaptags")}
                                                    value={productData.tags}
                                                    onChange={(value) => setProductData({ ...productData, tags: value })}
                                                    showSearch
                                                    allowClear
                                                    className="w-full"
                                                >
                                                    {Object.entries(tags).map(([id, name]) => (
                                                        <Option key={id} value={id}>
                                                            {name}
                                                        </Option>
                                                    ))}
                                                </Select>
                                                {validate.tags && <p className="text-red-500">{validate.tags}</p>}
                                            </>
                                        )}
                                    </div>
                                </Form>
                            </Card>
                        </Col>
                    </Row>

                    <Modal title="Thêm giá" open={isModalOpen} onOk={handlerSetPrice} onCancel={handleCancel}>
                        <p className="mb-2">{t("sp.themgiaallbienthe")} (₫ VND)</p>
                        <InputNumber precision={0} className="w-full" value={price} onChange={(value) => setPrice(value)} min={0} placeholder="Nhập giá" />
                    </Modal>
                </div >
            )}
        </>

    );
}

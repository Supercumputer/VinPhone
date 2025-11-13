
import { Card, Tag, Space, Button, message, Descriptions, Image, Typography, Table, Badge, Tooltip, Drawer, Form, Input, Row, Col, Upload, Switch, Select, Modal, InputNumber } from 'antd';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { EyeOutlined, ArrowLeftOutlined, PlusOutlined, UploadOutlined, DeleteOutlined, FormOutlined } from '@ant-design/icons';
import saleApi from '../../../api/saleApi';
import Swal from 'sweetalert2';
import { formatCurrency } from '../../../utils/formatCurency';
import { ImageWithFallback } from '../../../components/admin';
import { capitalizeFirstLetter } from '../../../utils/formatText';
import dayjs from 'dayjs';
import confirmAction from '../../../utils/showAlert';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import productApi from '../../../api/productApi';
import { LoadingSpiner } from '../../../components/shared';
import { useTranslation } from 'react-i18next';

const { Title, Text } = Typography;

function DetailSale() {
    const { id } = useParams();
    const { t } = useTranslation('admin');
    const navigate = useNavigate();
    const [sale, setSale] = useState(null);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [form] = Form.useForm();
    const [imageFile, setImageFile] = useState(null);
    const [image, setImage] = useState(null);
    const [fileList, setFileList] = useState([]);
    const [editData, setEditData] = useState(null);
    const [product_id, setProducts] = useState([]);
    const [variants, setVariants] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [messageApi, contextHolder] = message.useMessage();
    const { Option } = Select;
    // State cho phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    useEffect(() => {
        const fetchAllProducts = async () => {
            let allProducts = [];
            let page = 1;
            const limit = 10;
            let totalProducts = 0;
            let hasMore = true;

            try {
                while (hasMore) {
                    const res = await productApi.getAll(page, limit, "", "price_desc");
                    console.log(`📌 Trang ${page} dữ liệu API:`, res);

                    if (res?.success) {
                        allProducts = [...allProducts, ...res.data.products];
                        totalProducts = res.data.total;
                        hasMore = allProducts.length < totalProducts;
                        page++;
                    } else {
                        hasMore = false;
                        messageApi.error("Không thể lấy sản phẩm !");
                    }
                }

                setProducts(allProducts);
                console.log("✅ Tổng số sản phẩm lấy được:", allProducts.length);
            } catch (error) {
                console.error("🚨 Lỗi khi lấy sản phẩm:", error);
                messageApi.error("Lỗi hệ thống khi lấy sản phẩm !");
            }
        };

        fetchAllProducts();
    }, []);

    const handleProductChange = async (value) => {
        setSelectedProduct(value);

        try {
            const response = await productApi.getVariants(value);
            console.log("Dữ liệu API trả về:", response.data);

            if (response.data.variants) {
                setVariants(response.data.variants);
            } else {
                setVariants([]);
            }
        } catch (error) {
            console.error("Lỗi khi lấy danh sách variant:", error);
            setVariants([]);
        }
    };

    const showDrawer = () => {
        setOpen(true);
    };

    const onClose = () => {
        setOpen(false);
        form.resetFields();
        setImage(null);
        setImageFile(null);
    };

    const handleUploadChange = ({ fileList }) => {
        setFileList(fileList);
        if (fileList.length > 0 && fileList[0].originFileObj) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setImage(e.target.result);
            };
            reader.readAsDataURL(fileList[0].originFileObj);
        } else {
            setImage(null);
        }
    };

    const beforeUpload = (file) => {
        const isImage = file.type.startsWith("image/");
        if (!isImage) {
            message.error("Only image files are allowed!");
            return false;
        }
        setImageFile(file);
        return false;
    };

    const fetchSaleDetail = async () => {
        try {
            const res = await saleApi.getById(id);
            if (res && res.success) {
                setSale(res.data);
            } else {
                message.error('Failed to fetch sale detail');
                navigate('/admin/sales');
            }
        } catch (error) {
            message.error('Error fetching sale detail');
            navigate('/admin/sales');
        } finally {
            setLoading(false);
        }
    };

    const productColumns = [
        {
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            width: 50,
            render: (text, record, index) => (currentPage - 1) * pageSize + index + 1,
        },
        {
            title: t("vch.image"),
            dataIndex: 'img_path',
            key: 'img_path',
            width: 80,
            render: (image) => <ImageWithFallback src={image} alt="Product" width={50} style={{ borderRadius: 8 }} />,
        },
        {
            title: t("vch.name"),
            dataIndex: 'name',
            key: 'name',
            width: 200,
            render: (text) => <Text className='text-blue-500 font-medium'>{capitalizeFirstLetter(text)}</Text>,
        },
        {
            title: 'SKU',
            key: 'sku',
            width: 120,
            render: (_, record) => <Text>{record.sku}</Text>,
        },
        {
            title: t("sidebar.attributes"),
            key: 'attributes',
            width: 200,
            render: (_, record) => (
                <>
                    {record.product_variants?.length > 0 ? (
                        record.product_variants.map((variant, index) => (
                            <div key={`${record.id}-attrs-${index}`}>
                                {variant.attributes?.length > 0 ? (
                                    variant.attributes.map((attr, attrIndex) => (
                                        <Tag color="blue" key={`${record.id}-attr-${attrIndex}`}>
                                            {attr.name}
                                        </Tag>
                                    ))
                                ) : (
                                    <Tag>No attributes</Tag>
                                )}
                            </div>
                        ))
                    ) : (
                        <Tag>All attributes</Tag>
                    )}
                </>
            ),
        },
        {
            title: t("vch.discountType"),
            key: 'discount_type',
            width: 120,
            render: (_, record) => (
                <Tag color={record.discount_type === 'percent' ? 'green' : 'red'}>
                    {record.discount_type}
                </Tag>
            ),
        },
        {
            title: t("vch.discountValue"),
            key: 'discount_value',
            width: 120,
            render: (_, record) => <Text>{record.discount_type === 'percent' ? `${Math.round(record.discount_value)}%` : formatCurrency(record.discount_value)}</Text>,
        },
        {
            title: t("vch.action"),
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Space size="middle">
                    <Button
                        color="danger"
                        variant="solid"
                        icon={<DeleteOutlined />}
                        onClick={() => {
                            console.log("📌 ID sản phẩm cần xóa:", record.id);
                            handleRemoveSaleProduct(id, record.id, null);
                        }}
                    ></Button>
                </Space>
            ),
        },
    ];

    useEffect(() => {
        fetchSaleDetail();
    }, [id]);

    const handleRemoveSaleProduct = async (saleId, productId, variantId = null) => {
        console.log("📌 Xóa sản phẩm sale:", { saleId, productId, variantId });

        if (!saleId || !productId) {
            console.error("❌ Lỗi: saleId hoặc productId bị thiếu!", { saleId, productId });
            message.error("Lỗi: Không xác định được sản phẩm hoặc chương trình sale!");
            return;
        }

        Modal.confirm({
            title: "Xác nhận xóa sản phẩm khỏi chương trình sale?",
            content: "Bạn có chắc chắn muốn xóa sản phẩm này không?",
            okText: "Xóa",
            okType: "danger",
            cancelText: "Hủy",
            onOk: async () => {
                try {
                    const res = await saleApi.removeSaleProduct(saleId, productId, variantId);
                    console.log("📌 Kết quả API:", res);

                    if (res?.success) {
                        message.success("Xóa sản phẩm thành công!");
                        fetchSaleDetail();
                    } else {
                        message.error(res?.message || "Xóa thất bại, vui lòng thử lại!");
                    }
                } catch (error) {
                    console.error("❌ Lỗi khi xóa sản phẩm:", error);
                    message.error(error.message || "Lỗi hệ thống, vui lòng thử lại!");
                }
            },
        });
    };

    const handleSubmit = async (values) => {
        if (!values.product_id) {
            message.error("Vui lòng chọn sản phẩm trước khi gửi.");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append("product_id", values.product_id);
            formData.append("discount_type", values.discount_type);
            formData.append("discount_value", values.discount_value);

            if (values.product_variant_id && values.product_variant_id !== "" && values.product_variant_id !== "undefined" && values.product_variant_id !== undefined) {
                formData.append("product_variant_id", values.product_variant_id);
            }

            console.log("Dữ liệu gửi đi:", {
                product_id: values.product_id,
                discount_type: values.discount_type,
                discount_value: values.discount_value,
                product_variant_id: values.product_variant_id || 'null',
            });

            let res;

            if (editData) {
                formData.append("_method", "PUT");
                res = await saleApi.updateProductInSale(id, values.product_id, values.product_variant_id || null, formData);

                for (let [key, value] of formData.entries()) {
                    console.log(`${key}: ${value}`);
                }
            } else {
                res = await saleApi.addProductToSale(id, formData);
            }

            if (res?.success) {
                message.success(res.message || "Thao tác thành công");
                form.resetFields();
                setSelectedProduct(null);
                setVariants([]);
                fetchSaleDetail();
                onClose();
            } else {
                message.error(res?.message || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Lỗi khi thực hiện:", error);
            message.error(error.response?.data?.message || error.message || "Lỗi hệ thống");
        } finally {
            setLoading(false);
        }
    };

    const handleFinishFailed = (errorInfo) => {
        console.log("Validation Failed:", errorInfo);
    };

    if (loading) {
        return <LoadingSpiner className="mt-[300px]" />;
    }

    if (!sale) {
        return <div>Sale not found</div>;
    }

    // Xử lý sự kiện thay đổi trang
    const handleTableChange = (pagination) => {
        setCurrentPage(pagination.current);
        setPageSize(pagination.pageSize);
    };

    // Cắt danh sách sản phẩm để hiển thị theo trang
    const paginatedProducts = sale.products?.slice((currentPage - 1) * pageSize, currentPage * pageSize) || [];

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            {contextHolder}
            <div className="flex justify-between items-center mb-5">
                <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/sales')}>
                    {t("vch.comeBack")}
                </Button>
            </div>

            <Card
                title={
                    <Title level={2} className="!mb-0">
                        {sale.name}
                        <Tag color={sale.active ? 'green' : 'red'} style={{ marginLeft: 10, verticalAlign: 'middle' }}>
                            {sale.active ? t("da.danghd") : t("da.ngunghd")}
                        </Tag>
                    </Title>
                }
                className="mb-6"
            >
                <Descriptions bordered column={2}>
                    <Descriptions.Item label="ID">{sale.id}</Descriptions.Item>
                    <Descriptions.Item label={t("vch.active")}>
                        <Tag color={sale.active ? 'green' : 'red'}>
                        {sale.active ? t("da.danghd") : t("da.ngunghd")}
                        </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t("vch.name")}>{sale.name}</Descriptions.Item>
                    <Descriptions.Item label={t("vch.description")}>
                        {capitalizeFirstLetter(sale.description)}
                    </Descriptions.Item>
                    <Descriptions.Item label={t("vch.startDate")}>
                        {dayjs(sale.start_time).format('DD/MM/YYYY HH:mm')}
                    </Descriptions.Item>
                    <Descriptions.Item label={t("vch.endDate")}>
                        {sale.end_time ? dayjs(sale.end_time).format('DD/MM/YYYY HH:mm') : 'N/A'}
                    </Descriptions.Item>
                </Descriptions>
            </Card>

            <Card
                title={
                    <div className="flex justify-between items-center">
                        <Title level={4} className="!mb-0">
                            {t("vch.productinthissale")} ({sale.products?.length || 0})
                        </Title>
                        <Button type="primary" onClick={showDrawer}>
                            <IonIcon icon={duplicateOutline} className="text-lg" />
                            {t("vch.create")}
                        </Button>
                    </div>
                }
            >
                <Table
                    columns={productColumns}
                    dataSource={paginatedProducts.map((product, index) => ({
                        ...product,
                        key: `${product.id}-${index}`,
                        stt: (currentPage - 1) * pageSize + index + 1,
                    }))}
                    pagination={{
                        current: currentPage,
                        pageSize: pageSize,
                        total: sale.products?.length || 0,
                        pageSizeOptions: ['5', '10', '20', '50'],
                        showSizeChanger: true,
                        showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} mục`,
                        onChange: (page, pageSize) => handleTableChange({ current: page, pageSize }),
                    }}
                    scroll={{ x: 'max-content' }}
                />
            </Card>
            <Drawer
                title={`${editData ? t("vch.edit") : t("vch.create")}`}
                width={600}
                onClose={onClose}
                open={open}
                styles={{
                    body: {
                        paddingBottom: 80,
                    },
                }}
            >
                <Form
                    layout="vertical"
                    form={form}
                    onFinish={handleSubmit}
                    onFinishFailed={handleFinishFailed}
                >
                    <Row gutter={16}>
                        <Col span={24}>
                            <Form.Item
                                name="product_id"
                                label={t("sp.chonsp")}
                                rules={[{ required: true, message: "Vui lòng chọn sản phẩm" }]}
                            >
                                <Select
                                    placeholder={t("sp.chonsp")}
                                    onChange={handleProductChange}
                                    showSearch
                                    optionFilterProp="children"
                                    allowClear
                                >
                                    {Array.isArray(product_id) && product_id.filter(product => product.active === 1).length > 0 ? (
                                        product_id
                                            .filter(product => product.active === 1)
                                            .map(product => (
                                                <Option key={product.id} value={product.id}>
                                                    {product.name}
                                                </Option>
                                            ))
                                    ) : (
                                        <Option disabled>{t("da.koco")}</Option>
                                    )}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    {selectedProduct && (
                        <Form.Item
                            name="product_variant_id"
                            label={t("sp.chonbtsp")}
                            initialValue={undefined}
                        >
                            <Select
                                placeholder={t("sp.kochonbtsp")}
                                allowClear
                                disabled={variants.length === 0}
                            >
                                {variants.length > 0 ? (
                                    variants.map(variant => (
                                        <Option key={variant.id} value={variant.id}>
                                            {variant.attributes.length > 0
                                                ? variant.attributes.map(attr => attr.name).join(', ')
                                                : 'Không có thuộc tính'}
                                            {" - "}{formatCurrency(variant.price)}
                                        </Option>
                                    ))
                                ) : (
                                    <Option disabled>{t("da.koco")}</Option>
                                )}
                            </Select>
                        </Form.Item>
                    )}

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="discount_type"
                                label={t("vch.discountType")}
                                rules={[{ required: true, message: "Vui lòng chọn loại giảm giá" }]}
                            >
                                <Select placeholder={t("sp.chonloaigg")}>
                                    <Option value="percent">{t("vch.percent")}</Option>
                                    <Option value="fixed">{t("vch.amount")}</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="discount_value"
                                label={t("vch.amount")}
                                rules={[
                                    { required: true, message: "Vui lòng nhập giá trị giảm giá" },
                                    { type: 'number', message: "Giá trị phải là số" },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            if (getFieldValue('discount_type') === 'percent') {
                                                if (value >= 0 && value <= 100) {
                                                    return Promise.resolve();
                                                }
                                                return Promise.reject(new Error('Phần trăm giảm giá phải từ 0-100'));
                                            }
                                            if (value >= 0) {
                                                return Promise.resolve();
                                            }
                                            return Promise.reject(new Error('Giá trị giảm không được âm'));
                                        },
                                    }),
                                ]}
                            >
                                <InputNumber
                                    style={{ width: '100%' }}
                                    placeholder="Nhập giá trị giảm giá"
                                    min={0}
                                    precision={0}
                                    max={form.getFieldValue('discount_type') === 'percent' ? 100 : 99999999}
                                />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Button type="primary" htmlType="submit" loading={loading}>
                        {t("vch.submit")}
                    </Button>
                </Form>
            </Drawer>
        </div>
    );
}

export default DetailSale;

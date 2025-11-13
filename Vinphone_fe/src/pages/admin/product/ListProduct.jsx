import { Table, Tag, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Badge, Tooltip, Typography, Switch } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined, EyeOutlined, SortAscendingOutlined, SortDescendingOutlined } from '@ant-design/icons';
const { Search } = Input;
import { usePagination, useFetchData } from '../../../hooks/shared';
import productApi from '../../../api/productApi';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import Swal from 'sweetalert2';
import { createStyles } from 'antd-style';
import confirmAction from '../../../utils/showAlert';
import { formatCurrency } from '../../../utils/formatCurency';
import getRandomColor from '../../../utils/randomColorTag';
import { ImageWithFallback } from '../../../components/admin';
import { capitalizeFirstLetter } from '../../../utils/formatText';
import { useNavigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';

const useStyle = createStyles(({ css, token }) => {
    const { antCls } = token;
    return {
        customTable: css`
        ${antCls}-table {
          ${antCls}-table-container {
            ${antCls}-table-body,
            ${antCls}-table-content {
              scrollbar-width: thin;
              scrollbar-color: #eaeaea transparent;
              scrollbar-gutter: stable;
            }
          }
        }
      `,
    };
});



function ListProduct() {

    const navigate = useNavigate();

    const { t } = useTranslation("admin");
    const items = [
        {
            label: t("vch.deleteItem"),
            key: '1',
            icon: <DeleteOutlined />,
        }
    ];
    const goToProductPage = (path) => {
        navigate(`/admin/products/${path}`); // Điều hướng đến trang sản phẩm
    };

    const columns = [
        {
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            fixed: 'left',
            width: 50,
            render: (text, record, index) => index + 1,
        },
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 50,
            render: (id) => <Typography.Text>{id}</Typography.Text>,
        },
        {
            title: 'Sku',
            dataIndex: 'sku',
            key: 'sku',
            width: 150,
            render: (sku) => <Typography.Text>{sku}</Typography.Text>,
        },
        {
            title: t("vch.image"),
            dataIndex: 'img_path',
            key: 'img_path',
            width: 100,
            render: (image) => <ImageWithFallback src={image} alt="Image" width={50} style={{ borderRadius: 8 }} />,
        },
        {
            title: t("vch.name"),
            dataIndex: 'name',
            key: 'name',
            width: 200,
            render: (text) => <Typography.Text className='text-blue-500 font-medium line-clamp-2'>{capitalizeFirstLetter(text)}</Typography.Text>,
            sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
        },
        {
            title: t("vch.shortDescription"),
            key: 'short_description',
            dataIndex: 'short_description',
            width: 300,
            render: (short_description) => <Typography.Text className='line-clamp-2'>{capitalizeFirstLetter(short_description)}</Typography.Text>,
        },
        {
            title: t("vch.price"),
            key: 'price',
            dataIndex: 'price',
            width: 200,
            render: (price, record) => (
                <Typography.Text strong type="success">
                    {record?.type == 'simple' ? formatCurrency(price) : (record.min_price == record.max_price ? formatCurrency(record.min_price) : `${formatCurrency(record.min_price)} - ${formatCurrency(record.max_price)}`)}
                </Typography.Text>
            ),
        },
        {
            title: t("vch.stock"),
            key: 'stock',
            dataIndex: 'stock',
            width: 100,
            render: (stock) => (
                <Badge
                    count={stock}
                    showZero
                    style={{ backgroundColor: stock > 0 ? '#52c41a' : '#f5222d' }}
                />
            ),
        },
        {
            title: t("sidebar.brands"),
            dataIndex: 'brand',
            key: 'brand',
            width: 150,
            render: (brand) => (
                <Typography.Text strong>
                    {brand?.name}
                </Typography.Text>
            ),
        },
        {
            title: t("sidebar.categories"),
            key: 'categories',
            dataIndex: 'categories',
            width: 200,
            render: (categories) => (
                <>
                    {categories.map((category) => (
                        <Tag color="blue" key={category.id}>{category.name}</Tag>
                    ))}
                </>
            ),
        },
        {
            title: t("vch.tags"),
            key: 'tags',
            dataIndex: 'tags',
            width: 250,
            render: (_, { tags }) => (
                <>
                    {tags.map((tag) => (
                        <Tag color={getRandomColor()} className='mb-1' key={tag.id}>
                            {tag.name}
                        </Tag>
                    ))}
                </>
            ),
        },
        {
            title: t("vch.views"),
            key: 'views',
            dataIndex: 'views',
            width: 150,
            render: (views) => (
                <Tooltip title="Total Views">
                    <EyeOutlined style={{ marginRight: 5, color: '#faad14' }} />
                    {views}
                </Tooltip>
            ),
            sorter: (a, b) => a.views - b.views,
        },
        {
            title: t("vch.type"),
            key: 'type',
            dataIndex: 'type',
            width: 100,
            render: (type) => (
                <Tag color={type === 'simple' ? 'green' : 'orange'}>{capitalizeFirstLetter(type)}</Tag>
            ),
        },
        {
            title: t("vch.createdAt"),
            key: 'created_at',
            dataIndex: 'created_at',
            width: 100,
            render: (created_at) => (
                <Typography.Text>{new Date(created_at).toLocaleDateString()}</Typography.Text>
            ),
        },
        {
            title: t("vch.active"),
            key: 'active',
            dataIndex: 'active',
            width: 100,
            render: (active, record) => (
                <Switch
                    checked={active}
                    onChange={async (checked) => {

                        try {
                            let res = await productApi.productUpdateStatus({ active: checked ? 1 : 0 }, record.id);

                            if (res && res.success) {
                                message.success("Update status successfully!");
                                fetchData(pagination.current, pagination.pageSize);
                            } else {
                                message.error("Failed to update status");
                            }

                        } catch (error) {
                            message.error("Failed to update status");
                        }
                    }}
                />
            ),

        },
        {
            title: t("vch.actions"),
            key: 'action',
            fixed: 'right',
            width: 100,
            render: (_, record) => (
                <Space size="middle">
                    <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDeleteSoft(record.id)}></Button>
                    <Button color="warning" onClick={() => goToProductPage(`edit/${record.id}`)} variant="solid" icon={<FormOutlined />}></Button>
                </Space>
            ),
        }
    ];

    const handleMenuClick = async (e) => {

        switch (e.key) {

            case '1':
                await handlerDeleteMultiple(selectedRowKeys);
                break;
            case '2':
        }

    };

    const menuProps = {
        items,
        onClick: handleMenuClick,
    };

    const handlerDeleteMultiple = async (ids) => {

        if (ids.length === 0) {
            message.error(t("vch.tbDeleteAll"));
            return;
        }

        await confirmAction({
            title: t("vch.areYouSure"),
            text: t("vch.thisActionCannot"),
            confirmButtonText: t("vch.yesDelete"),
            onConfirm: async () => {
                try {

                    let res = await productApi.deleteMulti(ids.join(','));

                    if (res && res.success) {

                        Swal.fire({
                            title: t("vch.delete"),
                            text: t("vch.hasBeenDelete"),
                            icon: "success"
                        });

                        fetchData(pagination.current, pagination.pageSize);

                    } else {
                        Swal.fire({
                            title: t("vch.error"),
                            text: t("vch.wentWrong"),
                            icon: "error"
                        });
                    }
                } catch (error) {
                    Swal.fire({
                        title: t("vch.error"),
                        text: t("vch.wentWrong"),
                        icon: "error"
                    });
                }
            }
        });

    }

    const defaultCheckedList = columns.map((item) => item.key);

    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const { pagination, setPagination } = usePagination(0, 10);
    const { data, loading: brandLoading, error, fetchData } = useFetchData(productApi.getAll, [], setPagination);
    const [filterName, setFilterName] = useState('name');
    const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listProduct || defaultCheckedList);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const firstRender = useRef(true); // Dùng để chặn lần render đầu tiên
    const { styles } = useStyle();

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const handlerSearch = (value) => {
        fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
    }

    const options = columns.map(({ key, title }) => ({
        label: title,
        value: key,
    }));

    const newColumns = columns.map((item) => ({
        ...item,
        hidden: !checkedList.includes(item.key),
    }));

    const handlerDeleteSoft = async (id) => {

        await confirmAction({
            title: t("vch.areYouSure"),
            text: t("vch.thisActionCannot"),
            confirmButtonText: t("vch.yesDelete"),
            onConfirm: async () => {
                try {

                    let res = await productApi.deleteSoft(id);

                    if (res && res.success) {

                        Swal.fire({
                            title: t("vch.delete"),
                            text: t("vch.hasBeenDelete"),
                            icon: "success"
                        });

                        fetchData(pagination.current, pagination.pageSize);

                    } else {
                        Swal.fire({
                            title: t("vch.error"),
                            text: t("vch.wentWrong"),
                            icon: "error"
                        });
                    }
                } catch (error) {
                    Swal.fire({
                        title: t("vch.error"),
                        text: t("vch.wentWrong"),
                        icon: "error"
                    });
                }
            }
        });
    }

    useEffect(() => {
        fetchData(pagination.current, pagination.pageSize);
    }, []);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false; // Chặn lần render đầu tiên
            return;
        }
        fetchData(pagination.current, pagination.pageSize);
    }, [pagination.current, pagination.pageSize]);

    const sorts = [
        { value: "price", label: t("vch.price") },
        { value: "views", label: t("vch.views") },
        { value: "created_at", label: t("vch.createdAt") },
 
    ];

    const [sortField, setSortField] = useState(null);
    const [sortOrder, setSortOrder] = useState("asc"); // "asc" hoặc "desc"

    const handleSortChange = (value) => {
        setSortField(value);
        fetchData(pagination.current, pagination.pageSize, null, `${sortField}_${sortOrder}`);
    };

    const toggleSortOrder = () => {
        const newOrder = sortOrder === "asc" ? "desc" : "asc";
        setSortOrder(newOrder);

        if (sortField) {
            fetchData(pagination.current, pagination.pageSize, null, `${sortField}_${newOrder}`);
        }
    };

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>

            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t("order.dssp")}</h1>

            <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
                {/* 🔹 Bộ lọc và tìm kiếm */}
                <div className="flex gap-3">
                    <Dropdown menu={menuProps}>
                        <Button>
                            <Space>
                                {t("vch.actions")} <DownOutlined />
                            </Space>
                        </Button>
                    </Dropdown>

                    <Select
                        defaultValue={t("vch.filter")}
                        options={options.filter((item) => !["id", "stt", "img_path", "action", "price"].includes(item.value))}
                        onChange={setFilterName}
                        className="w-[150px]"
                    />

                    <Search
                        placeholder={t("vch.inputSearch")}
                        onSearch={handlerSearch}
                        className="w-[200px]"
                        allowClear
                    />

                    <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToProductPage('trash')}>
                        {t("vch.trashCan")}
                    </Button>
                </div>

                {/* 🔹 Chức năng nâng cao */}
                <div className="flex gap-3">
                    {/* Sắp xếp */}
                    <Select
                        placeholder={t("vch.sortBy")}
                        options={sorts}
                        onChange={handleSortChange}
                        className="w-[150px]"
                    />
                    <Tooltip title={sortOrder === "asc" ? t("vch.SortDescending") : t("vch.SortAscending")}>
                        <Button onClick={toggleSortOrder} type="default">
                            {sortOrder === "asc" ? <SortAscendingOutlined /> : <SortDescendingOutlined />}
                        </Button>
                    </Tooltip>

                    {/* Cấu hình & Tạo sản phẩm */}
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
                    <Button type="primary" onClick={() => goToProductPage('create')}>
                        <IonIcon icon={duplicateOutline} className="text-lg" /> {t("vch.create")}
                    </Button>

                </div>
            </div>

            <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
                <Checkbox.Group
                    value={checkedList}
                    options={options}
                    onChange={(value) => {
                        setCheckedList(value);
                        let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
                        checkedList.listProduct = value;
                        localStorage.setItem('checkedList', JSON.stringify(checkedList));
                    }}
                    className='grid grid-cols-2 gap-5'
                />
            </Modal>

            <Table
                className={styles.customTable}
                loading={brandLoading}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    }
                }}
                columns={newColumns}
                dataSource={data.products?.map((product) => ({
                    ...product,
                    key: product.id, // Thêm key cho từng item
                }))}
                scroll={{
                    x: 'max-content',
                }}
                pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    total: pagination.total,
                    showSizeChanger: true,
                    pageSizeOptions: ['5', '10', '20', '50'],
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
                    showQuickJumper: true,
                    onChange: (page, pageSize) => {
                        setPagination({ current: page, pageSize }); // Cập nhật pageSize khi chọn
                    },
                }}
            />

        </div>
    )
}

export default ListProduct

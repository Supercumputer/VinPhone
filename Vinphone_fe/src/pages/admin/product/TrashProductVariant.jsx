import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownloadOutlined, DownOutlined, RollbackOutlined, UserOutlined, SettingOutlined, DeleteOutlined, UndoOutlined } from '@ant-design/icons';
const { Search } = Input;
import { usePagination, useFetchData } from '../../../hooks/shared';

import Swal from 'sweetalert2';
import { createStyles } from 'antd-style';
import productVariantApi from '../../../api/productVariantApi';
import {formatCurrency} from '../../../utils/formatCurency';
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



function TrashProduct() {
    const { t } = useTranslation("admin");
    const items = [
        {
            label: t("vch.restoreItem"),
            key: '1',
            icon: <UserOutlined />,
        },
        {
            label: t("vch.deleteItem"),
            key: '2',
            icon: <UserOutlined />,
        },
    
    
    ];
    const columns = [
        {
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            fixed: 'left',
            render: (text, record, index) => index + 1,
        },
        {
            title: 'SKU',
            dataIndex: 'sku',
            key: 'sku',
        },
        {
            title: t("sp.productId"),
            dataIndex: 'product_id',
            key: 'product_id',
        },

        {
            title: t("vch.price"),
            key: 'price',
            dataIndex: 'price',
            render: (price) => (
                <Typography.Text strong type="success">
                    {formatCurrency(price)}
                </Typography.Text>
            ),
        },
        {
            title: t("vch.stock"),
            key: 'stock',
            dataIndex: 'stock',
            render: (stock) => stock
        },
        {
            title: t("sp.saleprice"),
            key: 'sale_price',
            dataIndex: 'sale_price',
            render: (sale_price) => sale_price ? sale_price : 'null'

        },
        {
            title: t("sp.salepercent"),
            key: 'sale_percent',
            dataIndex: 'sale_percent',
            render: (sale_percent) => sale_percent ? sale_percent : 'null'
        },
        {
            title: t("vch.action"),
            key: 'action',
            fixed: 'right',
            width: 100,
            render: (_, record) => (
                <Space size="middle">
                    <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDestroyProductVariant(record.id)}></Button>
                    <Button color="warning" variant="solid" icon={<UndoOutlined />} onClick={() => handlerRestoreProductVariant(record.id)}></Button>
                </Space>
            ),
        },
    ];

    const defaultCheckedList = columns.map((item) => item.key);

    const { pagination, setPagination } = usePagination(0, 10);

    const { data, loading: brandLoading, error, fetchData } = useFetchData(productVariantApi.getAllTrash, [], setPagination);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [filterName, setFilterName] = useState('name');
    const [checkedList, setCheckedList] = useState(defaultCheckedList);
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

    const handleMenuClick = async (e) => {

        switch (e.key) {
            case '1':
                await handlerRestoreMultiple(selectedRowKeys);
                break;
            case '2':
                await handlerDeleteMultiple(selectedRowKeys);
                break;
            case '3':
        }

    };

    const menuProps = {
        items,
        onClick: handleMenuClick,
    };

    const handlerDestroyProductVariant = async (id) => {
        try {

            Swal.fire({
                title: t("vch.areYouSure"),
                text: t("vch.thisActionCannot"),
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: t("vch.yesDelete")
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await productVariantApi.delete(id);

                    if (res && res.success) {
                        message.success(t("vch.hasBeenDelete"));
                    } else {
                        message.error(t("vch.wentWrong"));
                    }

                    fetchData(pagination.current, pagination.pageSize);

                }
            });

        } catch (error) {
            message.error(t("vch.wentWrong"));
        }
    }

    const handlerDeleteMultiple = async (ids) => {
        try {

            if (ids.length === 0) {
                message.error(t("vch.tbDeleteAll"));
                return;
            }

            Swal.fire({
                title: t("vch.areYouSure"),
                text: t("vch.thisActionCannot"),
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: t("vch.yesDelete")
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await productVariantApi.destroyMulti(ids.join(','));

                    if (res && res.success) {
                        message.success(t("vch.hasBeenDelete"));
                    } else {
                        message.error(t("vch.wentWrong"));
                    }

                    fetchData(pagination.current, pagination.pageSize);

                }
            });

        } catch (error) {
            message.error(t("vch.wentWrong"));
        }
    }

    const handlerRestoreMultiple = async (ids) => {
        try {

            if (ids.length === 0) {
                message.error(t("vch.tbDeleteAll"));
                return;
            }

            let res = await productVariantApi.restoreMulti(ids.join(','));

            if (res && res.success) {
                message.success(t("vch.hasBeenDelete"));
            } else {
                message.error(t("vch.wentWrong"));
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error(t("vch.wentWrong"));
        }
    }

    const handlerRestoreProductVariant = async (id) => {
        try {

            let res = await productVariantApi.restore(id);

            if (res && res.success) {
                message.success(t("vch.restoredSucc"));
            } else {
                message.error(t("vch.faileRestore"));
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error(t("vch.faileRestore"));
        }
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

    console.log(data);


    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t("sp.dsbienthe")}</h1>
            <div className='flex justify-between mb-5'>
                <div className='flex gap-2'>
                    <Dropdown menu={menuProps}>
                        <Button>
                            <Space>
                            {t("vch.actions")}
                                <DownOutlined />
                            </Space>
                        </Button>
                    </Dropdown>

                    <Space.Compact>
                        <Select defaultValue={t("vch.filter")} options={options.filter((item) => !['id', 'stt', 'img_path', 'action'].includes(item.value))} onChange={(value) => setFilterName(value)} className='w-[150px]' />
                        <Search
                            placeholder={t("vch.inputSearch")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{
                                width: 200,
                            }}
                        />
                    </Space.Compact>

                    <Button type="primary" icon={<RollbackOutlined />} href="/admin/products">
                    {t("vch.comeBack")}
                    </Button>

                </div>
                <div className='flex gap-2'>
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />

                    {/* <Button type="primary" icon={<DownloadOutlined />}>
                        Import
                    </Button> */}
                </div>
            </div>
            <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
                <Checkbox.Group
                    value={checkedList}
                    options={options}
                    onChange={(value) => {
                        setCheckedList(value);
                    }}
                    className='flex flex-col gap-5'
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
                dataSource={data?.map((product) => ({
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

export default TrashProduct

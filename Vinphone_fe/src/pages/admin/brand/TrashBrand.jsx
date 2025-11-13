import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Switch, Form } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownloadOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined, UndoOutlined, RollbackOutlined, RetweetOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import brandApi from '../../../api/brandApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { ImageWithFallback } from '../../../components/admin';
import { useNavigate } from 'react-router-dom';

const { Search } = Input;



function ListBrand() {

    const { t } = useTranslation('admin');

    const items = [
        {
            label: t("vch.restoreItem"),
            key: '1',
            icon: <RetweetOutlined />,
        },
        {
            label: t("vch.deleteItem"),
            key: '2',
            icon: <DeleteOutlined />,
        },
    ];
    const columns = [
        {
            title: 'Stt',
            dataIndex: 'stt',
            key: 'stt',
            render: (text, record, index) => index + 1,
        },
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: t("vch.image"),
            dataIndex: "image",
            key: "image",
            align: "center",
            render: (image) => (
                <ImageWithFallback src={image} alt="Brand Image" width={60} />
            ),
        },
        {
            title: t("sidebar.brands"),
            dataIndex: 'name',
            key: 'name',
            render: (text) => <b style={{ color: "#1890ff" }}>{text}</b>,
            sorter: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
        },

        {
            title: t("vch.description"),
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: t("vch.createdAt"),
            dataIndex: 'created_at',
            key: 'created_at',
        },
        {
            title: t("vch.deleteAt"),
            dataIndex: 'deleted_at',
            key: 'deleted_at',
        },
        {
            title: t("vch.active"),
            dataIndex: 'active',
            key: 'active',
            render: (active, record) => <Switch checked={active} onChange={(active) => handlerToggleActive(record.id, active)} />
        },
        {
            title: t("vch.action"),
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDestroyBrand(record.id)}></Button>
                    <Button color="warning" variant="solid" icon={<UndoOutlined />} onClick={() => handlerRestoreBrand(record.id)}></Button>
                </Space>
            ),
        },
    ];

    const { pagination, setPagination } = usePagination(0, 10);

    const { data, loading: brandLoading, error, fetchData } = useFetchData(brandApi.getAllTrash, [], setPagination);

    const handlerDestroyBrand = async (id) => {
        try {

            Swal.fire({
                title: t("vch.areYouSure"),
                text: t("vch.thisActionCannot"),
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText:  t("vch.yesDelete")
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await brandApi.delete(id);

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
                message.error('Please select at least one item to delete!');
                return;
            }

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

                    let res = await brandApi.destroyMulti(ids.join(','));

                    if (res && res.success) {
                        message.success('Deleted successfully!');
                    } else {
                        message.error('Failed to delete!');
                    }

                    fetchData(pagination.current, pagination.pageSize);

                }
            });

        } catch (error) {
            message.error('Failed to delete!');
        }
    }

    const handlerRestoreMultiple = async (ids) => {
        try {

            if (ids.length === 0) {
                message.error('Please select at least one item to delete!');
                return;
            }

            let res = await brandApi.restoreMulti(ids.join(','));

            if (res && res.success) {
                message.success('Deleted successfully!');
            } else {
                message.error('Failed to delete!');
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error('Failed to delete!');
        }
    }

    const handlerRestoreBrand = async (id) => {
        try {

            let res = await brandApi.restore(id);

            if (res && res.success) {
                message.success('Restored successfully!');
            } else {
                message.error('Failed to restore!');
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error('Failed to restore!');
        }
    }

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

    const handlerToggleActive = async (id, active) => {
        try {

            let res = await brandApi.activeToggle(id, { active: active ? 1 : 0 });

            if (res && res.success) {
                message.success('Updated successfully!');
            } else {
                message.error('Failed to update!');
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error('Failed to update!');
        }
    }

    const defaultCheckedList = columns.map((item) => item.key);

    const [checkedList, setCheckedList] = useState(defaultCheckedList);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterName, setFilterName] = useState('name');
    const [form] = Form.useForm();
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);

    const firstRender = useRef(true); // Dùng để chặn lần render đầu tiên

    const showModal = () => {
        setIsModalOpen(true);
    };

    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const options = columns.map(({ key, title }) => ({
        label: title,
        value: key,
    }));

    const newColumns = columns.map((item) => ({
        ...item,
        hidden: !checkedList.includes(item.key),
    }));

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

    const handlerSearch = (value) => {
        fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
    }

    const navigate = useNavigate();

    const goToBrandPage = (path) => {
        navigate(`/admin/brands/${path}`); // Điều hướng đến trang sản phẩm
    };

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('brands.title')} - {t("vch.trashCan")}</h1>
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
                        <Select defaultValue={t("vch.filter")} options={options.filter((item) => ['name', 'description', 'active'].includes(item.value))} onChange={(value) => setFilterName(value)} className='w-[150px]' />
                        <Search
                            placeholder={t("vch.inputSearch")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{
                                width: 200,
                            }}
                        />
                    </Space.Compact>

                    <Button type="primary" icon={<RollbackOutlined />} onClick={() => goToBrandPage("")}>
                    {t("vch.comeBack")}
                    </Button>

                </div>
                <div className='flex gap-2'>
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />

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
                loading={brandLoading}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    }
                }}
                columns={newColumns}
                dataSource={data.brands?.map((brand) => ({
                    ...brand,
                    key: brand.id, // Thêm key cho từng item
                }))}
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

export default ListBrand

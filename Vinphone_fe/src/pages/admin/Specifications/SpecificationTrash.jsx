import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Switch, Form } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownloadOutlined, EditOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined, UndoOutlined, RollbackOutlined, RetweetOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import specicationApi from '../../../api/specificationApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const { Search } = Input;

function TrashSpecification() {

    const navigate = useNavigate();
    const { t } = useTranslation('admin');

    const goToSpecificationPage = () => {
        navigate(`/admin/specifications`);
    };

    const columns = [
        { title: "STT", dataIndex: "stt", key: "stt", render: (_, __, index) => index + 1 },
        { title: t("vch.name"), dataIndex: "name", key: "name" },
        { title: t("vch.duongdantinh"), dataIndex: "slug", key: "slug" },
        { title: t("vch.description"), dataIndex: "description", key: "description" },
        {
            title: t("vch.action"),
            key: "action",
            render: (_, record) => (
                <Space>
                    <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDestroySpecification(record.id)}></Button>
                    <Button color="warning" variant="solid" icon={<UndoOutlined />} onClick={() => handlerRestoreSpecification(record.id)}></Button>
                </Space>
            ),
        },
    ];

    const { pagination, setPagination } = usePagination(0, 10);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const { data, loading: specifificationsLoading, error, fetchData } = useFetchData(specicationApi.getAllTrash, [], setPagination);

    const handlerDestroySpecification = async (id) => {
        try {

            Swal.fire({
                title: t("vch.areYouSure"),
                text: t("vch.thisActionCannot"),
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText:t("vch.yesDelete")
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await specicationApi.delete(id);

                    if (res && res.success) {
                        message.success(t("vch.deleteSucc"));
                    } else {
                        message.error(t("vch.deleteFail"));
                    }

                    fetchData(pagination.current, pagination.pageSize);

                }
            });

        } catch (error) {
            message.error(t("vch.deleteFail"));
        }
    }

    const handlerDeleteMultiple = async (ids) => {
        try {

            if (ids.length === 0) {
                message.error(t("vch.tbDeleteAll"));
                return;
            }

            Swal.fire({
                title:  t("vch.areYouSure"),
                text: t("vch.thisActionCannot"),
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText:t("vch.yesDelete")
            }).then(async (result) => {
                if (result.isConfirmed) {

                    let res = await specicationApi.destroyMulti(ids.join(','));

                    if (res && res.success) {
                        message.success(t("vch.deleteSucc"));
                    } else {
                        message.error(t("vch.deleteFail"));
                    }

                    fetchData(pagination.current, pagination.pageSize);

                }
            });

        } catch (error) {
            message.error(t("vch.deleteFail"));
        }
    }

    const handlerRestoreMultiple = async (ids) => {
        try {

            if (ids.length === 0) {
                message.error(t("vch.tbDeleteAll"));
                return;
            }

            let res = await specicationApi.restoreMulti(ids.join(','));

            if (res && res.success) {
                message.success(t("vch.deleteSucc"));
            } else {
                message.error(t("vch.deleteFail"));
            }

            fetchData(pagination.current, pagination.pageSize);

        } catch (error) {
            message.error(t("vch.deleteFail"));
        }
    }

    const defaultCheckedList = columns.map((item) => item.key);

    const [checkedList, setCheckedList] = useState(defaultCheckedList);
    const [isModalOpen, setIsModalOpen] = useState(false);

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

    const handlerRestoreSpecification = async (id) => {
        try {

            let res = await specicationApi.restore(id);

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
        fetchData(pagination.current, pagination.pageSize, `&name=${value}`);
    }

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('sp.dstsmorongdx')}</h1>
            <div className='flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white'>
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

                        <Search
                            placeholder={t("vch.inputSearch")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{
                                width: 200,
                            }}
                        />
                    </Space.Compact>

                    <Button type="primary" icon={<RollbackOutlined />} onClick={goToSpecificationPage}>
                    {t("vch.comeBack")}
                    </Button>

                </div>
                <div className='flex gap-2'>
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />

                </div>
            </div>

            <Modal title={t("vch.viewColumns")}  open={isModalOpen} onCancel={handleCancel} footer={null}>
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
                loading={specifificationsLoading}
                columns={newColumns}
                dataSource={data.specifications?.map((specification) => ({
                    ...specification,
                    key: specification.id, // Thêm key cho từng item
                }))}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    }
                }}
                pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    total: pagination.total,
                    showSizeChanger: true,
                    pageSizeOptions: ['5', '10'],
                    showQuickJumper: true,
                    onChange: (page, pageSize) => {
                        setPagination({ current: page, pageSize }); // Cập nhật pageSize khi chọn
                    },
                }}
            />

        </div>
    )
}

export default TrashSpecification
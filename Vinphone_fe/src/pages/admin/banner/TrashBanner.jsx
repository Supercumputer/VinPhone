import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Switch, Form } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { DownloadOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined, UndoOutlined, RollbackOutlined, RetweetOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import bannerApi from '../../../api/bannerApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const { Search } = Input;



function ListBanner() {
   

    const { t } = useTranslation('admin');
    const positionOptions = [
        { label: t("sp.bannerdt"), value: "banner_header" }, // Banner nằm ở đầu trang web
        { label: t("sp.bannerctc"), value: "banner_home_main" }, // Banner lớn nhất, trung tâm trên trang chủ
        { label: t("sp.bannertctc"), value: "banner_home_top" }, // Banner trên cùng của trang chủ
        { label: t("sp.bannergtc"), value: "banner_home_middle" }, // Banner nằm ở phần giữa trang chủ
        { label: t("sp.bannerdctc"), value: "banner_home_bottom" }, // Banner ở cuối trang chủ
        { label: t("sp.bannerctch"), value: "banner_shop_main" }, // Banner chính trên trang cửa hàng
        { label: t("sp.bannerbttc"), value: "banner_home_left" }, // Banner nằm ở bên trái trang chủ
        { label: t("sp.bannerbptc"), value: "banner_home_right" }, // Banner nằm ở bên phải trang chủ
        { label: t("sp.bannerpgtc"), value: "banner_home_popup" }, // Banner popup hiển thị giữa trang chủ
        { label: t("sp.bannerct"), value: "banner_footer" } // Banner ở cuối trang web (footer)
    ];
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
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            render: (text, record, index) => index + 1,
        },
        {
            title: t("sp.title"),
            dataIndex: 'title',
            key: 'title',
            render: (text) => text ? text : 'Không có',
        },
        {
            title: t('vch.image'),
            dataIndex: 'image',
            key: 'image',
            render: (image) => (
                <Image
                    src={image}
                    alt="Image"
                    width={50}
                    style={{ borderRadius: 8 }}
                />
            ),
        },
        {
            title: t('vch.link'),
            dataIndex: 'link',
            key: 'link',
            ellipsis: true,
            render: (text) => {
                const shortened = text.length > 40
                    ? `${text.substring(0, 20)}...${text.substring(text.length - 10)}`
                    : text;
                return (
                    <span title={text} style={{ wordBreak: 'break-word' }}>
                        {shortened}
                    </span>
                );
            }
        },
        {
            title: t("sp.vitri") ,
            dataIndex: "position",
            key: "position",
            render: (position) => {
                const option = positionOptions.find(opt => opt.value === position);
                return option ? option.label : position;
            },
        },
        {
            title: t("sp.douutien"),
            dataIndex: "priority",
            key: "priority",
        },
        {
            title: t("vch.startDate"),
            dataIndex: "start_date",
            key: "start_date",
        },
        {
            title: t("vch.endDate"),
            dataIndex: "end_date",
            key: "end_date",
        },
        {
            title: t("vch.active"),
            dataIndex: "active",
            key: "active",
            render: (active, record) => (
                <Switch
                    checked={active}
                    onChange={(active) => handlerToggleActive(record.id, active)}
                />
            ),
        },
        {
            title: t('vch.action'),
            key: 'action',
            render: (_, record) => (
                <Space size="middle">
                    <Button color="danger" variant="solid" icon={<DeleteOutlined />} onClick={() => handlerDestroyBanner(record.id)}></Button>
                    <Button color="warning" variant="solid" icon={<UndoOutlined />} onClick={() => handlerRestoreBanner(record.id)}></Button>
                </Space>
            ),
        },
    ];

    const { pagination, setPagination } = usePagination(0, 10);
    const { data, loading: bannerLoading, error, fetchData } = useFetchData(bannerApi.getAllTrash, [], setPagination);

    const handlerDestroyBanner = async (id) => {
        try {
            Swal.fire({
                title: "Bạn có chắc chắn?",
                text: "Hành động này không thể hoàn tác!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Vâng, xóa vĩnh viễn!"
            }).then(async (result) => {
                if (result.isConfirmed) {
                    let res = await bannerApi.delete(id);
                    if (res && res.success) {
                        message.success('Xóa vĩnh viễn thành công!');
                    } else {
                        message.error('Xóa vĩnh viễn thất bại!');
                    }
                    fetchData(pagination.current, pagination.pageSize);
                }
            });
        } catch (error) {
            message.error('Xóa vĩnh viễn thất bại!');
        }
    };

    const handlerDeleteMultiple = async (ids) => {
        try {
            if (ids.length === 0) {
                message.error('Vui lòng chọn ít nhất một mục để xóa!');
                return;
            }
            Swal.fire({
                title: "Bạn có chắc chắn?",
                text: "Hành động này không thể hoàn tác!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Vâng, xóa vĩnh viễn!"
            }).then(async (result) => {
                if (result.isConfirmed) {
                    let res = await bannerApi.destroyMulti(ids.join(','));
                    if (res && res.success) {
                        message.success('Xóa vĩnh viễn thành công!');
                    } else {
                        message.error('Xóa vĩnh viễn thất bại!');
                    }
                    fetchData(pagination.current, pagination.pageSize);
                }
            });
        } catch (error) {
            message.error('Xóa vĩnh viễn thất bại!');
        }
    };

    const handlerRestoreMultiple = async (ids) => {
        try {
            if (ids.length === 0) {
                message.error('Vui lòng chọn ít nhất một mục để khôi phục!');
                return;
            }
            let res = await bannerApi.restoreMulti(ids.join(','));
            if (res && res.success) {
                message.success('Khôi phục thành công!');
            } else {
                message.error('Khôi phục thất bại!');
            }
            fetchData(pagination.current, pagination.pageSize);
        } catch (error) {
            message.error('Khôi phục thất bại!');
        }
    };

    const handlerRestoreBanner = async (id) => {
        try {
            let res = await bannerApi.restore(id);
            if (res && res.success) {
                message.success('Khôi phục thành công!');
            } else {
                message.error('Khôi phục thất bại!');
            }
            fetchData(pagination.current, pagination.pageSize);
        } catch (error) {
            message.error('Khôi phục thất bại!');
        }
    };

    const handleMenuClick = async (e) => {
        switch (e.key) {
            case '1':
                await handlerRestoreMultiple(selectedRowKeys);
                break;
            case '2':
                await handlerDeleteMultiple(selectedRowKeys);
                break;
            case '3':
                break;
        }
    };

    const menuProps = {
        items,
        onClick: handleMenuClick,
    };

    const handlerToggleActive = async (id, active) => {
        try {
            let res = await bannerApi.update(id, { active: active ? 1 : 0 });
            if (res && res.success) {
                message.success('Cập nhật thành công!');
            } else {
                message.error('Cập nhật thất bại!');
            }
            fetchData(pagination.current, pagination.pageSize);
        } catch (error) {
            message.error('Cập nhật thất bại!');
        }
    };

    const defaultCheckedList = columns.map((item) => item.key);
    const [checkedList, setCheckedList] = useState(JSON.parse(localStorage.getItem('checkedList'))?.listBanner || defaultCheckedList);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterName, setFilterName] = useState('link');
    const [filterPosition, setFilterPosition] = useState('');
    const [form] = Form.useForm();
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);

    const firstRender = useRef(true);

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
            firstRender.current = false;
            return;
        }
        fetchData(pagination.current, pagination.pageSize);
    }, [pagination.current, pagination.pageSize]);

    const handlerSearch = (value) => {
        let query = '';
        if (value) {
            query += `&${filterName}=${value}`;
        }
        if (filterPosition) {
            query += `&position=${filterPosition}`;
        }
        fetchData(pagination.current, pagination.pageSize, query);
    };

    const navigate = useNavigate();
    const goToBannerPage = (path) => {
        navigate(`/admin/banners/${path}`);
    };

    return (
        <div className='bg-white p-5 dark:bg-[#2E3248]'>
            <h1 className='text-2xl font-semibold mb-5 dark:text-white'>{t('banners.title')} - {t("vch.trashCan")}</h1>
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
                        <Select
                            defaultValue={t("vch.filter")}
                            options={options.filter((item) => ['link', 'active'].includes(item.value))}
                            onChange={(value) => setFilterName(value)}
                            className='w-[150px]'
                        />
                        <Search
                            placeholder={t("vch.inputSearch")}
                            onSearch={(value) => handlerSearch(value)}
                            style={{ width: 200 }}
                        />
                    </Space.Compact>
                    <Button type="primary" icon={<RollbackOutlined />} onClick={() => goToBannerPage("")}>
                    {t("vch.comeBack")}
                    </Button>
                </div>
                <div className='flex gap-2'>
                    <Select
                        placeholder={t("sp.loctheovt")}
                        style={{ width: 200 }}
                        options={positionOptions}
                        value={filterPosition}
                        onChange={(value) => {
                            setFilterPosition(value);
                            handlerSearch('');
                        }}
                        allowClear
                    />
                    <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
                </div>
            </div>
            <Modal title={t("vch.viewColumns")} open={isModalOpen} onCancel={handleCancel} footer={null}>
                <Checkbox.Group
                    value={checkedList}
                    options={options}
                    onChange={(value) => {
                        setCheckedList(value);
                        let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
                        checkedList.listBanner = value;
                        localStorage.setItem('checkedList', JSON.stringify(checkedList));
                    }}
                    className='grid grid-cols-2 gap-5'
                />
            </Modal>
            <Table
                loading={bannerLoading}
                rowSelection={{
                    type: 'checkbox',
                    onChange: (selectedRowKeys, selectedRows) => {
                        setSelectedRowKeys(selectedRowKeys);
                    }
                }}
                columns={newColumns}
                dataSource={data.banners?.map((banner) => ({
                    ...banner,
                    key: banner.id,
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
                        setPagination({ current: page, pageSize });
                    },
                }}
            />
        </div>
    );
}

export default ListBanner;
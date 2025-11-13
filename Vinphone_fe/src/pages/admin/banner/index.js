export { default as ListBanner } from './ListBanner';
export { default as TrashBanner } from './TrashBanner';


// import { Table, Space, Button, Dropdown, message, Modal, Checkbox, Input, Select, Image, Col, Switch, Drawer, Form, Row, Upload, DatePicker, Tooltip } from 'antd';
// import { useEffect, useRef, useState } from 'react';
// import { DownloadOutlined, UploadOutlined, DownOutlined, UserOutlined, SettingOutlined, FormOutlined, DeleteOutlined } from '@ant-design/icons';
// import { useTranslation } from 'react-i18next';
// import { duplicateOutline } from 'ionicons/icons';
// import { IonIcon } from '@ionic/react';
// import bannerApi from '../../../api/bannerApi';
// import { usePagination, useFetchData } from '../../../hooks/shared';
// import Swal from 'sweetalert2';
// import dayjs from 'dayjs';
// import { ImageWithFallback } from '../../../components/admin';
// const { Search } = Input;

// const items = [
//     {
//         label: 'Delete item selected',
//         key: '1',
//         icon: <UserOutlined />,
//     },
// ];

// const positionOptions = [
//     { label: 'Banner Đầu Trang', value: 'banner_header' },
//     { label: 'Banner Chính Trang Chủ', value: 'banner_home_main' },
//     { label: 'Banner Trên Cùng Trang Chủ', value: 'banner_home_top' },
//     { label: 'Banner Giữa Trang Chủ', value: 'banner_home_middle' },
//     { label: 'Banner Dưới Cùng Trang Chủ', value: 'banner_home_bottom' },
//     { label: 'Banner Chính Trang Cửa Hàng', value: 'banner_shop_main' },
//     { label: 'Banner Bên Trái Trang Chủ', value: 'banner_home_left' },
//     { label: 'Banner Bên Phải Trang Chủ', value: 'banner_home_right' },
//     { label: 'Banner Popup Giữa Trang Chủ', value: 'banner_home_popup' },
//     { label: 'Banner Chân Trang', value: 'banner_footer' },
// ];

// function ListBanner() {
//     const columns = [
//         {
//             title: 'Stt',
//             dataIndex: 'stt',
//             key: 'stt',
//             render: (text, record, index) => index + 1,
//         },
//         {
//             title: 'Title',
//             dataIndex: 'title',
//             key: 'title',
//             render: (text) => (text ? text : 'Không có'),
//         },
//         {
//             title: 'Hình ảnh',
//             dataIndex: 'image',
//             key: 'image',
//             render: (image) => <ImageWithFallback src={image} alt="Brand Image" width={60} />,
//         },
//         {
//             title: 'Link',
//             dataIndex: 'link',
//             key: 'link',
//             ellipsis: true,
//             render: (text) => {
//                 const shortened =
//                     text.length > 40 ? `${text.substring(0, 20)}...${text.substring(text.length - 10)}` : text;
//                 return (
//                     <span title={text} style={{ wordBreak: 'break-word' }}>
//                         {shortened}
//                     </span>
//                 );
//             },
//         },
//         {
//             title: 'Vị trí',
//             dataIndex: 'position',
//             key: 'position',
//         },
//         {
//             title: 'Độ ưu tiên',
//             dataIndex: 'priority',
//             key: 'priority',
//         },
//         {
//             title: 'Ngày bắt đầu',
//             dataIndex: 'start_date',
//             key: 'start_date',
//         },
//         {
//             title: 'Ngày kết thúc',
//             dataIndex: 'end_date',
//             key: 'end_date',
//         },
//         {
//             title: 'Active',
//             dataIndex: 'active',
//             key: 'active',
//             render: (active, record) => (
//                 <Switch
//                     checked={active}
//                     onChange={(active) => handlerToggleActive(record.id, active, record.start_date, record.end_date)}
//                 />
//             ),
//         },
//         {
//             title: 'Action',
//             key: 'action',
//             render: (_, record) => (
//                 <Space size="middle">
//                     <Button
//                         color="danger"
//                         variant="solid"
//                         icon={<DeleteOutlined />}
//                         onClick={() => handlerDeleteSoft(record.id)}
//                     />
//                     <Button
//                         color="warning"
//                         variant="solid"
//                         icon={<FormOutlined />}
//                         onClick={() => {
//                             setEditData(record);
//                             showDrawer();
//                             form.setFieldsValue(record);
//                             setImage(record.image);
//                         }}
//                     />
//                 </Space>
//             ),
//         },
//     ];

//     const { pagination, setPagination } = usePagination(0, 10);
//     const { data, loading: bannerLoading, error, fetchData } = useFetchData(bannerApi.getAll, [], setPagination);
//     const [bannerData, setBannerData] = useState({ banners: [] }); // State để quản lý dữ liệu banners

//     const handlerDeleteSoft = async (id) => {
//         try {
//             Swal.fire({
//                 title: 'Are you sure?',
//                 text: "You won't be able to revert this!",
//                 icon: 'warning',
//                 showCancelButton: true,
//                 confirmButtonColor: '#3085d6',
//                 cancelButtonColor: '#d33',
//                 confirmButtonText: 'Yes, delete it!',
//             }).then(async (result) => {
//                 if (result.isConfirmed) {
//                     let res = await bannerApi.deleteSoft(id);
//                     if (res && res.success) {
//                         message.success('Deleted successfully!');
//                     } else {
//                         message.error('Failed to delete!');
//                     }
//                     fetchData(pagination.current, pagination.pageSize);
//                 }
//             });
//         } catch (error) {
//             message.error('Failed to delete!');
//         }
//     };

//     const handlerDeleteMultiple = async (ids) => {
//         try {
//             if (ids.length === 0) {
//                 message.error('Please select at least one item to delete!');
//                 return;
//             }
//             let res = await bannerApi.deleteMulti(ids.join(','));
//             if (res && res.success) {
//                 message.success('Deleted successfully!');
//             } else {
//                 message.error('Failed to delete!');
//             }
//             fetchData(pagination.current, pagination.pageSize);
//         } catch (error) {
//             message.error('Failed to delete!');
//         }
//     };

//     const handleMenuClick = async (e) => {
//         switch (e.key) {
//             case '1':
//                 await handlerDeleteMultiple(selectedRowKeys);
//                 break;
//             default:
//                 break;
//         }
//     };

//     const menuProps = {
//         items,
//         onClick: handleMenuClick,
//     };

//     const handlerToggleActive = async (id, active, currentStartDate, currentEndDate) => {
//         try {
//             const activeValue = active ? '1' : '0';
//             const currentDate = new Date().toISOString().split('T')[0];

//             if (!currentEndDate) {
//                 let res = await bannerApi.update(id, { active: activeValue });
//                 if (res && res.success) {
//                     message.success('Cập nhật thành công!');
//                     // Cập nhật state thay vì fetch lại
//                     setBannerData((prev) => ({
//                         ...prev,
//                         banners: prev.banners.map((banner) =>
//                             banner.id === id ? { ...banner, active: activeValue === '1' } : banner
//                         ),
//                     }));
//                 } else {
//                     message.error('Cập nhật thất bại!');
//                 }
//                 return;
//             }

//             if (
//                 (new Date(currentStartDate) < new Date(currentDate) &&
//                     new Date(currentEndDate) >= new Date(currentDate)) ||
//                 (activeValue === '0' && new Date(currentEndDate) >= new Date(currentDate))
//             ) {
//                 // Trường hợp hợp lệ
//             } else if (activeValue === '1') {
//                 if (
//                     !currentStartDate ||
//                     new Date(currentStartDate) < new Date(currentDate) ||
//                     !currentEndDate ||
//                     new Date(currentEndDate) < new Date(currentDate)
//                 ) {
//                     message.error('Bạn cần sửa lại ngày bắt đầu và ngày kết thúc trước khi bật banner!');
//                     return;
//                 }
//             } else if (activeValue === '0' && new Date(currentEndDate) < new Date(currentDate)) {
//                 message.error('Không thể tắt banner khi ngày kết thúc đã qua!');
//                 return;
//             }

//             let res = await bannerApi.update(id, { active: activeValue });
//             if (res && res.success) {
//                 message.success('Cập nhật thành công!');
//                 // Cập nhật state thay vì fetch lại
//                 setBannerData((prev) => ({
//                     ...prev,
//                     banners: prev.banners.map((banner) =>
//                         banner.id === id ? { ...banner, active: activeValue === '1' } : banner
//                     ),
//                 }));
//             } else {
//                 message.error('Cập nhật thất bại!');
//             }
//         } catch (error) {
//             console.error('Lỗi cập nhật:', error);
//             message.error('Cập nhật thất bại!');
//         }
//     };

//     const defaultCheckedList = columns.map((item) => item.key);
//     const { t } = useTranslation('admin');
//     const [open, setOpen] = useState(false);
//     const [checkedList, setCheckedList] = useState(
//         JSON.parse(localStorage.getItem('checkedList'))?.listBanner || defaultCheckedList
//     );
//     const [isModalOpen, setIsModalOpen] = useState(false);
//     const [filterName, setFilterName] = useState('name');
//     const [filterPosition, setFilterPosition] = useState(null);
//     const [form] = Form.useForm();
//     const [imageFile, setImageFile] = useState(null);
//     const [loading, setLoading] = useState(false);
//     const [editData, setEditData] = useState(null);
//     const [image, setImage] = useState(null);
//     const [fileList, setFileList] = useState([]);
//     const [selectedRowKeys, setSelectedRowKeys] = useState([]);
//     const firstRender = useRef(true);

//     const handleUploadChange = ({ fileList }) => {
//         setFileList(fileList);
//         if (fileList.length > 0 && fileList[0].originFileObj) {
//             const reader = new FileReader();
//             reader.onload = (e) => {
//                 setImage(e.target.result);
//             };
//             reader.readAsDataURL(fileList[0].originFileObj);
//         } else {
//             setImage(null);
//         }
//     };

//     const showModal = () => {
//         setIsModalOpen(true);
//     };

//     const handleCancel = () => {
//         setIsModalOpen(false);
//     };

//     const showDrawer = () => {
//         setOpen(true);
//     };

//     const onClose = () => {
//         setOpen(false);
//         form.resetFields();
//         setImage(null);
//         setImageFile(null);
//     };

//     const options = columns.map(({ key, title }) => ({
//         label: title,
//         value: key,
//     }));

//     const newColumns = columns.map((item) => ({
//         ...item,
//         hidden: !checkedList.includes(item.key),
//     }));

//     useEffect(() => {
//         fetchData(pagination.current, pagination.pageSize);
//     }, []);

//     useEffect(() => {
//         if (firstRender.current) {
//             firstRender.current = false;
//             return;
//         }
//         fetchData(pagination.current, pagination.pageSize);
//     }, [pagination.current, pagination.pageSize]);

//     useEffect(() => {
//         // Đồng bộ dữ liệu từ useFetchData vào state cục bộ
//         setBannerData(data);
//     }, [data]);

//     const handlerSearch = (value) => {
//         let query = `&${filterName}=${value}`;
//         if (filterPosition) {
//             query += `&position=${filterPosition}`;
//         }
//         fetchData(pagination.current, pagination.pageSize, query);
//     };

//     const handleFinishFailed = (errorInfo) => {
//         console.log('Validation Failed:', errorInfo);
//     };

//     const handleSubmit = async (values) => {
//         if (!imageFile && !editData) {
//             message.error('Please upload an image before submitting');
//             return;
//         }

//         setLoading(true);
//         try {
//             const formData = new FormData();
//             formData.append('title', values.title);
//             formData.append('link', values.link);
//             formData.append('position', values.position);
//             formData.append('priority', values.priority);
//             formData.append('start_date', dayjs(values.start_date).format('YYYY-MM-DD'));
//             formData.append('active', values.active ? 1 : 0);
//             if (values.end_date) {
//                 formData.append('end_date', dayjs(values.end_date).format('YYYY-MM-DD'));
//             }
//             if (imageFile instanceof File) {
//                 formData.append('image', imageFile);
//             }

//             let res;
//             if (editData) {
//                 formData.append('_method', 'PUT');
//                 res = await bannerApi.updateFull(editData.id, formData);
//             } else {
//                 res = await bannerApi.create(formData);
//             }

//             if (res && res.success) {
//                 message.success(res.message);
//                 form.resetFields();
//                 setImageFile(null);
//                 fetchData(pagination.current, pagination.pageSize);
//             } else {
//                 message.error(res.message);
//             }
//         } catch (error) {
//             message.error(error.message);
//         } finally {
//             setLoading(false);
//             onClose();
//         }
//     };

//     const beforeUpload = (file) => {
//         const isImage = file.type.startsWith('image/');
//         if (!isImage) {
//             message.error('Only image files are allowed!');
//             return false;
//         }
//         setImageFile(file);
//         return false;
//     };

//     return (
//         <div className="bg-white p-5 dark:bg-[#2E3248]">
//             <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t('banners.title')}</h1>
//             <div className="flex justify-between mb-5">
//                 <div className="flex gap-2">
//                     <Dropdown menu={menuProps}>
//                         <Button>
//                             <Space>
//                                 Actions
//                                 <DownOutlined />
//                             </Space>
//                         </Button>
//                     </Dropdown>
//                     <Space.Compact>
//                         <Select
//                             defaultValue="Filter"
//                             assortedOptions={options.filter((item) => ['link', 'active'].includes(item.value))}
//                             onChange={(value) => setFilterName(value)}
//                             className="w-[150px]"
//                         />
//                         <Search
//                             placeholder="input search text"
//                             onSearch={(value) => handlerSearch(value)}
//                             style={{ width: 200 }}
//                         />
//                     </Space.Compact>
//                     <Select
//                         placeholder="Chọn vị trí"
//                         allowClear
//                         style={{ width: 200 }}
//                         options={positionOptions}
//                         onChange={(value) => {
//                             setFilterPosition(value);
//                             fetchData(pagination.current, pagination.pageSize, value ? `&position=${value}` : '');
//                         }}
//                     />
//                     <Button type="primary" icon={<DeleteOutlined />} href="banners/trash">
//                         Thùng rác
//                     </Button>
//                 </div>
//                 <div className="flex gap-2">
//                     <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
//                     <Button type="primary" onClick={showDrawer}>
//                         <IonIcon icon={duplicateOutline} className="text-lg" />
//                         Create
//                     </Button>
//                     <Button type="primary" icon={<DownloadOutlined />}>
//                         Import
//                     </Button>
//                 </div>
//             </div>

//             <Modal title="View columns" open={isModalOpen} onCancel={handleCancel} footer={null}>
//                 <Checkbox.Group
//                     value={checkedList}
//                     options={options}
//                     onChange={(value) => {
//                         setCheckedList(value);
//                         let checkedList = JSON.parse(localStorage.getItem('checkedList')) || {};
//                         checkedList.listBanner = value;
//                         localStorage.setItem('checkedList', JSON.stringify(checkedList));
//                     }}
//                     className="grid grid-cols-2 gap-5"
//                 />
//             </Modal>

//             <Table
//                 loading={bannerLoading}
//                 rowSelection={{
//                     type: 'checkbox',
//                     onChange: (selectedRowKeys, selectedRows) => {
//                         setSelectedRowKeys(selectedRowKeys);
//                     },
//                 }}
//                 columns={newColumns}
//                 dataSource={bannerData.banners?.map((banner) => ({
//                     ...banner,
//                     key: banner.id,
//                 }))}
//                 pagination={{
//                     current: pagination.current,
//                     pageSize: pagination.pageSize,
//                     total: pagination.total,
//                     showSizeChanger: true,
//                     pageSizeOptions: ['5', '10', '20', '50'],
//                     showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
//                     showQuickJumper: true,
//                     onChange: (page, pageSize) => {
//                         setPagination({ current: page, pageSize });
//                     },
//                 }}
//             />

//             <Drawer
//                 title={`${editData ? 'Edit' : 'Create'} a new banner`}
//                 width={600}
//                 onClose={onClose}
//                 open={open}
//                 styles={{ body: { paddingBottom: 80 } }}
//             >
//                 <Form
//                     layout="vertical"
//                     onFinish={handleSubmit}
//                     onFinishFailed={handleFinishFailed}
//                     form={form}
//                     initialValues={{ active: false }}
//                 >
//                     <Row gutter={16}>
//                         <Col span={12}>
//                             <Form.Item
//                                 name="image"
//                                 label="Banner Image"
//                                 rules={[{ required: true, message: 'Please upload an image' }]}
//                             >
//                                 <Upload
//                                     listType="picture"
//                                     beforeUpload={beforeUpload}
//                                     maxCount={1}
//                                     fileList={fileList}
//                                     onChange={handleUploadChange}
//                                 >
//                                     <Button icon={<UploadOutlined />}>Click to Upload</Button>
//                                 </Upload>
//                             </Form.Item>
//                             {image && imageFile === null && (
//                                 <Image src={image} alt="Banner Image" width={150} className="mb-5" />
//                             )}
//                         </Col>
//                     </Row>
//                     <Form.Item name="title" label="Title">
//                         <Input placeholder="Enter title" />
//                     </Form.Item>
//                     <Row gutter={16}>
//                         <Col span={24}>
//                             <Form.Item
//                                 name="link"
//                                 label="Link"
//                                 rules={[{ required: true, message: 'Please enter link' }]}
//                             >
//                                 <Input.TextArea rows={2} placeholder="Enter link" />
//                             </Form.Item>
//                         </Col>
//                     </Row>
//                     <Row gutter={16}>
//                         <Col span={24}>
//                             <Form.Item
//                                 name="position"
//                                 label="Vị trí"
//                                 rules={[{ required: true, message: 'Chọn vị trí!' }]}
//                             >
//                                 <Select options={positionOptions} placeholder="Chọn vị trí hiển thị" />
//                             </Form.Item>
//                         </Col>
//                     </Row>
//                     <Row gutter={16}>
//                         <Col span={24}>
//                             <Form.Item
//                                 name="priority"
//                                 label="Độ ưu tiên"
//                                 rules={[
//                                     ({ getFieldValue }) => ({
//                                         validator(_, value) {
//                                             if (value === undefined || value === null) {
//                                                 return Promise.reject('Vui lòng nhập độ ưu tiên!');
//                                             }
//                                             if (!Number.isInteger(Number(value)) || Number(value) < 1) {
//                                                 return Promise.reject('Độ ưu tiên phải là số nguyên ≥ 1!');
//                                             }
//                                             return Promise.resolve();
//                                         },
//                                     }),
//                                 ]}
//                             >
//                                 <Input type="number" min={1} placeholder="Nhập số" />
//                             </Form.Item>
//                         </Col>
//                     </Row>
//                     <Form.Item
//                         name="start_date"
//                         label="Ngày bắt đầu"
//                         rules={[
//                             ({ getFieldValue }) => ({
//                                 validator(_, value) {
//                                     if (!value) return Promise.reject('Chọn ngày bắt đầu!');
//                                     const isValid = dayjs(value, 'YYYY-MM-DD', true).isValid();
//                                     if (!isValid) return Promise.reject('Định dạng ngày không hợp lệ!');
//                                     const selectedDate = dayjs(value);
//                                     if (selectedDate.isBefore(dayjs(), 'day')) {
//                                         return Promise.reject(
//                                             'Ngày bắt đầu không được nhỏ hơn ngày hiện tại!'
//                                         );
//                                     }
//                                     return Promise.resolve();
//                                 },
//                             }),
//                         ]}
//                     >
//                         <Input type="date" placeholder="YYYY-MM-DD" />
//                     </Form.Item>
//                     <Form.Item
//                         name="end_date"
//                         label="Ngày kết thúc"
//                         dependencies={['start_date']}
//                         rules={[
//                             ({ getFieldValue }) => ({
//                                 validator(_, value) {
//                                     if (!value) return Promise.resolve();
//                                     const isValid = dayjs(value, 'YYYY-MM-DD', true).isValid();
//                                     if (!isValid) return Promise.reject('Định dạng ngày không hợp lệ!');
//                                     const startDate = getFieldValue('start_date');
//                                     if (startDate && dayjs(value).isBefore(dayjs(startDate))) {
//                                         return Promise.reject('Ngày kết thúc phải lớn hơn ngày bắt đầu!');
//                                     }
//                                     return Promise.resolve();
//                                 },
//                             }),
//                         ]}
//                     >
//                         <Input type="date" placeholder="YYYY-MM-DD" />
//                     </Form.Item>
//                     <Form.Item name="active" label="Active" valuePropName="checked">
//                         <Switch />
//                     </Form.Item>
//                     <Button type="primary" htmlType="submit" loading={loading}>
//                         Submit
//                     </Button>
//                 </Form>
//             </Drawer>
//         </div>
//     );
// }

// export default ListBanner;
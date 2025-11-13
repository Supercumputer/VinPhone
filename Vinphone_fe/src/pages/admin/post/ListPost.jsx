import {
  Table,
  Space,
  Button,
  Dropdown,
  message,
  Modal,
  Checkbox,
  Input,
  Select,
  Image,
  Switch,
  Drawer,
  Form,
  Upload,
  Typography,
  Tooltip,
  Tag,
} from 'antd';
import { useEffect, useRef, useState } from 'react';
import {
  DownOutlined,
  SettingOutlined,
  FormOutlined,
  DeleteOutlined,
  EyeOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { duplicateOutline } from 'ionicons/icons';
import { IonIcon } from '@ionic/react';
import postApi from '../../../api/postApi';
import postCategoryApi from '../../../api/postCategoryApi';
import tagApi from '../../../api/tagApi';
import { usePagination, useFetchData } from '../../../hooks/shared';
import Swal from 'sweetalert2';
import confirmAction from '../../../utils/showAlert';
import { createStyles } from 'antd-style';
import CustomJoditEditor from './CustomJoditEditor';
import { useNavigate } from 'react-router-dom'; // Thêm import useNavigate
import getRandomColor from '../../../utils/randomColorTag';

const { Search } = Input;
const { Option } = Select;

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



function ListPost() {
  const { t } = useTranslation('admin');
  const items = [
    {
      label: t("vch.deleteItem"),
      key: '1',
      icon: <DeleteOutlined />,
    },
  ];
  const navigate = useNavigate();
  const { styles } = useStyle();
  const [form] = Form.useForm();
  const [post_category, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [filterName, setFilterName] = useState('title');
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');
  const firstRender = useRef(true);
  const [messageApi, contextHolder] = message.useMessage();

  const { pagination, setPagination } = usePagination(0, 10);
  const { data, loading: postLoading, fetchData } = useFetchData(postApi.getAllAdmin, [], setPagination);

  const goToPostPage = (path) => {
    navigate(`/admin/posts/${path}`);
  };

  const fetchCategories = async () => {
    try {
      const res = await postCategoryApi.getAll();
      if (res?.success) {
        setCategories(res.data.post_categories);
      } else {
        messageApi.error('Không thể lấy danh mục bài viết!');
      }
    } catch (error) {
      messageApi.error('Lỗi khi lấy danh mục bài viết!');
    }
  };

  const fetchTags = async () => {
    try {
      const res = await tagApi.getAll();
      if (res?.success && Array.isArray(res.data.tags)) {
        setTags(res.data.tags.filter((tag) => tag?.id && tag?.name && tag?.type === 'post'));
      } else {
        messageApi.error('Không thể lấy danh sách thẻ!');
        setTags([]);
      }
    } catch (error) {
      messageApi.error('Lỗi khi lấy danh sách thẻ!');
    }
  };
  console.log('post', data);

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
      title: t("sp.tieude"),
      dataIndex: 'title',
      key: 'title',
      width: 200,
      render: (text) => (
        <Typography.Text className="text-blue-500 font-medium line-clamp-2">{text}</Typography.Text>
      ),
      sorter: (a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()),
    },
    {
      title: t("vch.image"),
      dataIndex: 'image',
      key: 'image',
      width: 80,
      render: (image) => (
        <Image src={image} alt="Hình ảnh bài viết" width={50} style={{ borderRadius: 8 }} />
      ),
    },
    {
      title: t("sp.danhmucbv"),
      dataIndex: 'post_category.name',
      key: 'post_category.name',
      width: 150,
      render: (name) => (
        <Typography.Text>{name || 'Không có danh mục'}</Typography.Text>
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
      dataIndex: 'active',
      key: 'active',
      width: 100,
      render: (active, record) => (
        <Switch
          checked={active}
          onChange={(checked) => handlerToggleActive(record.id, checked)}
        />
      ),
    },
    {
      title: t("vch.action"),
      key: 'action',
      fixed: 'right',
      width: 150,
      render: (_, record) => (
        <Space size="middle">
          <Button
            color="danger"
            variant="solid"
            icon={<DeleteOutlined />}
            onClick={() => handlerDeleteSoft(record.id)}
          />
          <Button
            color="warning"
            variant="solid"
            icon={<FormOutlined />}
            onClick={() => {
              setEditData(record);
              showDrawer();
              setImage(record.image);
              form.setFieldsValue({
                ...record,
                post_category_id: record.post_category?.id,
                tags: record.tags ? record.tags.map((tag) => tag.name) : [],
              });
              setSelectedTags(record.tags ? record.tags.map((tag) => tag.name) : []);
            }}
          />
          <Button
            color="cyan"
            variant="solid"
            icon={<EyeOutlined />}
            onClick={() => goToPostPage(record.id)}
          />
        </Space>
      ),
    },
  ];

  const defaultCheckedList = columns.map((item) => item.key);
  const [checkedList, setCheckedList] = useState(
    JSON.parse(localStorage.getItem('checkedList'))?.listPost || defaultCheckedList
  );

  const newColumns = columns.map((item) => ({
    ...item,
    hidden: !checkedList.includes(item.key),
  }));

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));


  const handlerSearch = (value) => {
    fetchData(pagination.current, pagination.pageSize, `&${filterName}=${value}`);
  };



  const handlerDeleteSoft = async (id) => {
    await confirmAction({
      title: 'Bạn có chắc chắn?',
      text: 'Bài viết sẽ được chuyển vào thùng rác!',
      confirmButtonText: 'Vâng, xóa nó!',
      onConfirm: async () => {
        try {
          const res = await postApi.deleteSoft(id);
          if (res?.success) {
            Swal.fire({
              title: 'Đã xóa!',
              text: 'Bài viết đã được chuyển vào thùng rác.',
              icon: 'success',
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: 'Lỗi!',
              text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
              icon: 'error',
            });
          }
        } catch (error) {
          Swal.fire({
            title: 'Lỗi!',
            text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
            icon: 'error',
          });
        }
      },
    });
  };

  const handlerDeleteMultiple = async (ids) => {
    if (ids.length === 0) {
      messageApi.error('Vui lòng chọn ít nhất một mục để xóa!');
      return;
    }
    await confirmAction({
      title: 'Bạn có chắc chắn?',
      text: 'Các bài viết sẽ được chuyển vào thùng rác!',
      confirmButtonText: 'Vâng, xóa chúng!',
      onConfirm: async () => {
        try {
          const res = await postApi.deleteMulti(ids.join(','));
          if (res?.success) {
            Swal.fire({
              title: 'Đã xóa!',
              text: 'Các bài viết đã chọn đã được chuyển vào thùng rác.',
              icon: 'success',
            });
            fetchData(pagination.current, pagination.pageSize);
          } else {
            Swal.fire({
              title: 'Lỗi!',
              text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
              icon: 'error',
            });
          }
        } catch (error) {
          Swal.fire({
            title: 'Lỗi!',
            text: 'Đã xảy ra lỗi. Vui lòng thử lại.',
            icon: 'error',
          });
        }
      },
    });
  };

  const handlerToggleActive = async (id, active) => {
    try {
      const res = await postApi.update(id, { active: active ? 1 : 0 });
      if (res?.success) {
        messageApi.success('Cập nhật trạng thái thành công!');
        fetchData(pagination.current, pagination.pageSize);
      } else {
        messageApi.error('Không thể cập nhật trạng thái!');
      }
    } catch (error) {
      messageApi.error('Không thể cập nhật trạng thái!');
    }
  };

  const handleMenuClick = async (e) => {
    switch (e.key) {
      case '1':
        await handlerDeleteMultiple(selectedRowKeys);
        break;
      default:
        break;
    }
  };

  const menuProps = {
    items,
    onClick: handleMenuClick,
  };

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const showDrawer = () => {
    setOpen(true);
  };

  const onClose = () => {
    setOpen(false);
    setEditData(null);
    setImage(null);
    setImageFile(null);
    setFileList([]);
    setSelectedTags([]);
    form.resetFields();
  };

  const handleSubmit = async (values) => {
    if (!imageFile && !editData?.image) {
      messageApi.error('Vui lòng tải lên hình ảnh trước khi gửi!');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('content', values.content);
      formData.append('active', values.active ? 1 : 0);
      formData.append('post_category_id', Number(values.post_category_id));
      formData.append('user_id', Number(values.user_id || 1));

      if (imageFile) {
        formData.append('image', imageFile);
      }

      let tagsOld = [];
      let tagsNew = [];
      selectedTags.forEach((tagName) => {
        const foundTag = tags.find((tag) => tag.name === tagName);
        if (foundTag) {
          tagsOld.push(foundTag.id);
        } else {
          tagsNew.push(tagName);
        }
      });

      tagsOld.forEach((tagId) => formData.append('tags[]', tagId));
      tagsNew.forEach((tagName) => formData.append('tagsNew[]', tagName));

      let res;
      if (editData) {
        formData.append('_method', 'PUT');
        res = await postApi.updateFull(editData.id, formData);
      } else {
        res = await postApi.create(formData);
      }

      if (res?.success) {
        messageApi.success(res.message || 'Thao tác thành công!');
        form.resetFields();
        setSelectedTags([]);
        await fetchData(pagination.current, pagination.pageSize);
        await fetchTags();
        onClose();
      } else {
        messageApi.error(res.message || 'Đã xảy ra lỗi!');
      }
    } catch (error) {
      messageApi.error(error.response?.data?.message || 'Không thể thực hiện thao tác');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishFailed = (errorInfo) => {
    console.log('Validation Failed:', errorInfo);
  };

  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      messageApi.error('Chỉ được phép tải lên file ảnh!');
      return false;
    }
    setImageFile(file);
    return false;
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

  const handleTagChange = (value) => {
    setSelectedTags(value);
    form.setFieldsValue({ tags: value });
  };

  useEffect(() => {
    fetchCategories();
    fetchTags();
  }, []);

  useEffect(() => {
    if (!data.posts) {
      fetchData(pagination.current, pagination.pageSize);
    }
  }, [fetchData, pagination.current, pagination.pageSize, data.posts]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    fetchData(pagination.current, pagination.pageSize);
  }, [pagination.current, pagination.pageSize]);

  return (
    <div className="bg-white p-5 dark:bg-[#2E3248]">
      {contextHolder}
      <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t('posts.title')}</h1>
      <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
        <div className="flex gap-3">
          <Dropdown menu={menuProps}>
            <Button>
              <Space>
              {t("vch.actions")}<DownOutlined />
              </Space>
            </Button>
          </Dropdown>
          <Select
            defaultValue={t("vch.filter")} 
            options={options.filter((item) => !['stt', 'image', 'action'].includes(item.value))}
            onChange={setFilterName}
            className="w-[150px]"
          />
          <Search
            placeholder={t("vch.inputSearch")}
            onSearch={handlerSearch}
            className="w-[200px]"
            allowClear
          />
          <Button type="primary" icon={<DeleteOutlined />} onClick={() => goToPostPage('trash')}>
          {t("vch.trashCan")}
          </Button>
        </div>
        <div className="flex gap-3">
          <Button type="primary" icon={<SettingOutlined />} onClick={showModal} />
          <Button
            type="primary"
            onClick={() => {
              setEditData(null);
              form.resetFields();
              setSelectedTags([]);
              setImage(null);
              setFileList([]);
              showDrawer();
            }}
          >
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
            checkedList.listPost = value;
            localStorage.setItem('checkedList', JSON.stringify(checkedList));
          }}
          className="grid grid-cols-2 gap-5"
        />
      </Modal>

      <Table
        className={styles.customTable}
        loading={postLoading}
        rowSelection={{
          type: 'checkbox',
          onChange: (selectedRowKeys) => {
            setSelectedRowKeys(selectedRowKeys);
          },
        }}
        columns={newColumns}
        dataSource={data.posts?.map((post) => ({
          ...post,
          key: post.id,
        }))}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ['5', '10', '20', '50'],
          showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} mục`,
          showQuickJumper: true,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      <Drawer
        title={`${editData ? t("vch.edit") : t("vch.create")}`}
        width={600}
        onClose={onClose}
        open={open}
        styles={{ body: { paddingBottom: 80 } }} // Đảm bảo sử dụng styles.body
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          onFinishFailed={handleFinishFailed}
        >
          <Form.Item
            name="post_category_id"
            label={t("sp.danhmucbv")}
            rules={[{ required: true, message: t("sp.chondmbv") }]}
          >
            <Select placeholder={t("sp.chondmbv")}>
              {post_category.length > 0 ? (
                post_category.map((category) => (
                  <Option key={category.id} value={category.id}>
                    {category.name}
                  </Option>
                ))
              ) : (
                <Option disabled>{t("sp.kocodmbv")}</Option>
              )}
            </Select>
          </Form.Item>

          <Form.Item
            name="title"
            label={t("sp.tieude")}
            rules={[{ required: true, message: t("sp.nhaptieude") }]}
          >
            <Input placeholder={t("sp.tieude")} />
          </Form.Item>

          <Form.Item
            name="content"
            label={t("sp.noidung")}
            rules={[{ required: true, message: t("sp.nhapnoidung") }]}
          >
            <CustomJoditEditor />
          </Form.Item>

          <Form.Item
            name="image"
            label={t("vch.image")}
            rules={[{ required: !editData, message: t("sp.vuilongna") }]}
          >
            <Upload
              listType="picture"
              beforeUpload={beforeUpload}
              maxCount={1}
              fileList={fileList}
              onChange={handleUploadChange}
            >
              <Button icon={<UploadOutlined />}>{t("sp.chonanh")}</Button>
            </Upload>
            {image && !imageFile && <Image src={image} alt="Hình ảnh bài viết" width={150} className="mb-5" />}
          </Form.Item>

          <Form.Item name="active" label={t("vch.active")} valuePropName="checked" initialValue={false}>
            <Switch />
          </Form.Item>

          <Form.Item name="tags" label={t("vch.tags")}>
            <Select
              mode="tags"
              placeholder={t("sp.nhapthetags")}
              value={selectedTags}
              onChange={handleTagChange}
              style={{ width: '100%' }}
              tokenSeparators={[',']}
            >
              {tags.length > 0 ? (
                tags
                  .filter((tag) => tag.type === 'post')
                  .map((tag) => (
                    <Option key={tag.id} value={tag.name}>
                      {tag.name}
                    </Option>
                  ))
              ) : (
                <Option disabled>{t("sp.kocothetn")}</Option>
              )}
            </Select>
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={loading}>
            {t("vch.submit")}
          </Button>
        </Form>
      </Drawer>
    </div>
  );
}

export default ListPost;
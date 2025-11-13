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
    Typography,
    Tooltip,
    Tag,
  } from 'antd';
  import { useEffect, useRef, useState } from 'react';
  import {
    DownOutlined,
    SettingOutlined,
    DeleteOutlined,
    RollbackOutlined,
    SortAscendingOutlined,
    SortDescendingOutlined,
  } from '@ant-design/icons';
  import { useTranslation } from 'react-i18next';
  import postApi from '../../../api/postApi';
  import { usePagination, useFetchData } from '../../../hooks/shared';
  import Swal from 'sweetalert2';
  import { useNavigate } from 'react-router-dom';
  import confirmAction from '../../../utils/showAlert';
  import { createStyles } from 'antd-style';
  import getRandomColor from '../../../utils/randomColorTag';
  
  
  const { Search } = Input;
  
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
  

  
  function TrashPost() {
    const { t } = useTranslation('admin');
    const items = [
      {
        label: t("vch.restoreItem"),
        key: '1',
        icon: <RollbackOutlined />,
      },
      {
        label: t("vch.deleteItem"),
        key: '2',
        icon: <DeleteOutlined />,
      },
    ];
    const navigate = useNavigate();
    const { styles } = useStyle();
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterName, setFilterName] = useState('title');
    const [sortField, setSortField] = useState(null);
    const [sortOrder, setSortOrder] = useState('asc');
    const firstRender = useRef(true);
  
    const { pagination, setPagination } = usePagination(0, 10);
    const { data, loading: postLoading, fetchData } = useFetchData(postApi.getAllTrash, [], setPagination);
  
    const goToPostPage = (path) => {
      navigate(`/admin/posts/${path}`);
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
        dataIndex: 'post_category',
        key: 'post_category.name',
        width: 150,
        render: (post_category) => (
          <Typography.Text>{post_category?.name || 'Không có danh mục'}</Typography.Text>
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
        key: 'action',
        fixed: 'right',
        width: 100,
        render: (_, record) => (
          <Space size="middle">
            <Button
              color="danger"
              variant="solid"
              icon={<DeleteOutlined />}
              onClick={() => handlerDestroyPost(record.id)}
            />
            <Button
              color="warning"
              variant="solid"
              icon={<RollbackOutlined />}
              onClick={() => handlerRestorePost(record.id)}
            />
          </Space>
        ),
      },
    ];
  
    const defaultCheckedList = columns.map((item) => item.key);
    const [checkedList, setCheckedList] = useState(
      JSON.parse(localStorage.getItem('checkedList'))?.listPostTrash || defaultCheckedList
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
  
  
    const handlerDestroyPost = async (id) => {
      await confirmAction({
        title: 'Bạn có chắc chắn?',
        text: 'Hành động này không thể hoàn tác!',
        confirmButtonText: 'Vâng, xóa vĩnh viễn!',
        onConfirm: async () => {
          try {
            const res = await postApi.delete(id);
            if (res?.success) {
              Swal.fire({
                title: 'Đã xóa!',
                text: 'Bài viết đã được xóa vĩnh viễn.',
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
  
    const handlerRestorePost = async (id) => {
      try {
        const res = await postApi.restore(id);
        if (res?.success) {
          message.success('Khôi phục thành công!');
          fetchData(pagination.current, pagination.pageSize);
        } else {
          message.error('Không thể khôi phục!');
        }
      } catch (error) {
        message.error('Không thể khôi phục!');
      }
    };
  
    const handlerDeleteMultiple = async (ids) => {
      if (ids.length === 0) {
        message.error('Vui lòng chọn ít nhất một mục để xóa!');
        return;
      }
      await confirmAction({
        title: 'Bạn có chắc chắn?',
        text: 'Hành động này không thể hoàn tác!',
        confirmButtonText: 'Vâng, xóa vĩnh viễn!',
        onConfirm: async () => {
          try {
            const res = await postApi.destroyMulti(ids.join(','));
            if (res?.success) {
              Swal.fire({
                title: 'Đã xóa!',
                text: 'Các bài viết đã chọn đã được xóa vĩnh viễn.',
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
  
    const handlerRestoreMultiple = async (ids) => {
      if (ids.length === 0) {
        message.error('Vui lòng chọn ít nhất một mục để khôi phục!');
        return;
      }
      await confirmAction({
        title: 'Bạn có chắc chắn?',
        text: 'Bạn muốn khôi phục các bài viết đã chọn?',
        confirmButtonText: 'Vâng, khôi phục!',
        onConfirm: async () => {
          try {
            const res = await postApi.restoreMulti(ids.join(','));
            if (res?.success) {
              Swal.fire({
                title: 'Đã khôi phục!',
                text: 'Các bài viết đã chọn đã được khôi phục.',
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
  
    const handleMenuClick = async (e) => {
      switch (e.key) {
        case '1':
          await handlerRestoreMultiple(selectedRowKeys);
          break;
        case '2':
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
  
    return (
      <div className="bg-white p-5 dark:bg-[#2E3248]">
        <h1 className="text-2xl font-semibold mb-5 dark:text-white">{t('posts.title')} - {t("vch.trashCan")}</h1>
        <div className="flex justify-between items-center mb-5 p-4 bg-white rounded-lg shadow dark:bg-[#25293C] dark:text-white">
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
              options={options.filter((item) => ['title', 'post_category.name'].includes(item.value))}
              onChange={(value) => setFilterName(value)}
              className="w-[150px]"
            />
            <Search
              placeholder={t("vch.inputSearch")}
              onSearch={handlerSearch}
              className="w-[200px]"
              allowClear
            />
            <Button type="primary" icon={<RollbackOutlined />} onClick={() => goToPostPage('')}>
            {t("vch.comeBack")}
            </Button>
          </div>
          <div className="flex gap-3">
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
              checkedList.listPostTrash = value;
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
      </div>
    );
  }
  
  export default TrashPost;
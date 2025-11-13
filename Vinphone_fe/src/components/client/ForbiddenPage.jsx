export const ForbiddenPage = () => {
    return (
        <div className="flex flex-col items-center justify-center h-screen">
            {/* <div color="danger" variant="solid" icon={<DeleteOutlined />}></div> */}
            <h1 className="text-4xl font-bold">403 - Forbidden</h1>
            <p className="text-lg">Bạn không có quyền truy cập trang này.</p>
        </div>
    );
};

export default ForbiddenPage;
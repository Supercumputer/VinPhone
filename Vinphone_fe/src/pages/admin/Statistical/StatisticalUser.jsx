import { useState, useEffect } from "react";
import { Tabs, Card, Statistic, Row, Col, Select, DatePicker, Button, Table, InputNumber, Modal, Input as AntInput, Form, Input } from "antd";
import { ArrowUpOutlined, ArrowDownOutlined } from "@ant-design/icons";
import { Bar, Pie } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import dayjs from "dayjs";
import statiscalApi from "../../../api/statiscalApi"; // Giả sử bạn đã cấu hình API này
import voucherApi from "../../../api/voucherApi";
import message from "antd/es/message";
import { useTranslation } from 'react-i18next';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const { Option } = Select;
const { RangePicker } = DatePicker;

// Màu sắc cho biểu đồ Pie
const COLORS = [
    "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF",
    "#FF9F40", "#C9CBDF", "#E7E9ED", "#7CB342", "#F06292",
    "#BA68C8", "#4DD0E1", "#FFD54F", "#9575CD", "#4DB6AC",
];

function StatisticalUser() {
    const { t } = useTranslation('admin');
    const [activeTab, setActiveTab] = useState("1");
    const [timeRange, setTimeRange] = useState("month");
    const [times, setTimes] = useState({
        startDate: dayjs().startOf("month"),
        endDate: dayjs().endOf("month"),
    });
    const [isChartLoading, setIsChartLoading] = useState(false);
    const [showRegisteredTab2, setShowRegisteredTab2] = useState(true);
    const [showRegisteredTab3, setShowRegisteredTab3] = useState(true);
    const [listData, setListData] = useState({});
    const [selectedEmailsTable1, setSelectedEmailsTable1] = useState([]);
    const [selectedEmailsTable2, setSelectedEmailsTable2] = useState([]);
    const [selectedRowKeysTable1, setSelectedRowKeysTable1] = useState([]); // Dùng email làm key
    const [selectedRowKeysTable2, setSelectedRowKeysTable2] = useState([]); // Dùng email làm key
    const [isModalVisible, setIsModalVisible] = useState(false);

    const [emailContent, setEmailContent] = useState("");
    const [isEmailModalVisible, setIsEmailModalVisible] = useState(false);
    const [emailForm] = Form.useForm();

    const [isVoucherModalVisible, setIsVoucherModalVisible] = useState(false); // Trạng thái hiển thị modal voucher
    const [selectedVoucher, setSelectedVoucher] = useState(null); // Voucher được chọn
    const [vouchers, setVouchers] = useState([]); // Danh sách voucher từ API
    const [sending, setSending] = useState(false); // Trạng thái gửi voucher
    const [form] = Form.useForm(); // Form cho modal voucher

    const [data, setData] = useState({
        lockedAccountsData: [],
        highValueOrdersDataUsers: [],
        highValueOrdersDataGuests: [],
        frequentPurchasesDataUsers: [],
        frequentPurchasesDataGuests: [],
        genderData: [],
        topSpendingUsers: [],
        topSpendingGuests: [],
        frequentPurchaseUsers: [],
        frequentPurchaseGuests: [],
        totalLockedAccounts: 0,
        totalHighValueAccounts: 0,
        totalFrequentPurchaseAccounts: 0,
        totalAccounts: 0,
        countTopSpendingUsers: 0,
        countTopSpendingGuests: 0,
        countFrequentPurchaseUsers: 0,
        countFrequentPurchaseGuests: 0,
    });

    // Xử lý thay đổi khoảng thời gian
    const handleTimeChange = (value) => {
        setTimeRange(value);
        let startDate, endDate, timeRange;

        switch (value) {
            case "day":
                startDate = dayjs().startOf("day");
                endDate = dayjs().endOf("day");
                timeRange = "day";
                break;
            case "week":
                const today = dayjs();
                const weekday = today.day();
                startDate = today
                    .subtract(weekday === 0 ? 6 : weekday - 1, "day")
                    .startOf("day");
                endDate = startDate.add(6, "day").endOf("day");
                timeRange = "week";
                break;
            case "month":
                startDate = dayjs().startOf("month");
                endDate = dayjs().endOf("month");
                timeRange = "month";
                break;
            case "year":
                startDate = dayjs().startOf("year");
                endDate = dayjs().endOf("year");
                timeRange = "year";
                break;
            case "custom":
                timeRange = "custom";
                return;
            default:
                return;
        }

        updateDataBasedOnTime(startDate, endDate, timeRange);
    };

    // Xử lý thay đổi phạm vi ngày tùy chỉnh
    const handleCustomRangeChange = (dates) => {
        if (dates) {
            updateDataBasedOnTime(dates[0], dates[1], "custom");
        }
    };

    // rowSelection cho bảng 1
    const rowSelectionTable1 = {
        selectedRowKeys: selectedRowKeysTable1,
        onChange: (selectedRowKeys, selectedRows) => {
            const emails = selectedRows.map((row) => row.email).filter((email) => email);
            setSelectedEmailsTable1([...new Set(emails)]);
            setSelectedRowKeysTable1(selectedRowKeys);
        },
        onSelect: (record, selected) => {
            if (!selected) {
                setSelectedEmailsTable1((prev) => prev.filter((email) => email !== record.email));
                setSelectedRowKeysTable1((prev) => prev.filter((key) => key !== record.email));
            }
        },
        onSelectAll: (selected, selectedRows) => {
            if (selected) {
                const emails = selectedRows.map((row) => row.email).filter((email) => email);
                const keys = selectedRows.map((row) => row.email);
                setSelectedEmailsTable1([...new Set(emails)]);
                setSelectedRowKeysTable1(keys);
            } else {
                setSelectedEmailsTable1([]);
                setSelectedRowKeysTable1([]);
            }
        },
    };

    // rowSelection cho bảng 2
    const rowSelectionTable2 = {
        selectedRowKeys: selectedRowKeysTable2,
        onChange: (selectedRowKeys, selectedRows) => {
            const emails = selectedRows.map((row) => row.email).filter((email) => email);
            setSelectedEmailsTable2([...new Set(emails)]);
            setSelectedRowKeysTable2(selectedRowKeys);
        },
        onSelect: (record, selected) => {
            if (!selected) {
                setSelectedEmailsTable2((prev) => prev.filter((email) => email !== record.email));
                setSelectedRowKeysTable2((prev) => prev.filter((key) => key !== record.email));
            }
        },
        onSelectAll: (selected, selectedRows) => {
            if (selected) {
                const emails = selectedRows.map((row) => row.email).filter((email) => email);
                const keys = selectedRows.map((row) => row.email);
                setSelectedEmailsTable2([...new Set(emails)]);
                setSelectedRowKeysTable2(keys);
            } else {
                setSelectedEmailsTable2([]);
                setSelectedRowKeysTable2([]);
            }
        },
    };

    // Hiển thị modal gửi email
    const showEmailModal = () => {
        setIsEmailModalVisible(true);
    };

    // Xử lý gửi email
    const handleEmailModalOk = async () => {
        try {
            const values = await emailForm.validateFields();
            const emails = [...new Set([...selectedEmailsTable1, ...selectedEmailsTable2])];

            if (emails.length === 0) {
                message.error(t("email.noUsersSelected"));
                return;
            }

            // Gửi email qua API
            const response = await statiscalApi.sendEmailToMultipleUsers(emails, {
                subject: values.subject,
                content: values.content,
            });

            if (response.success) {
                message.success(t("email.emailSentSuccess"));
                setIsEmailModalVisible(false);
                emailForm.resetFields();
                setSelectedEmailsTable1([]);
                setSelectedEmailsTable2([]);
                setSelectedRowKeysTable1([]);
                setSelectedRowKeysTable2([]);
            } else {
                message.error(response.message || t("email.emailSentFailed"));
            }
        } catch (error) {
            console.error("Lỗi khi gửi email:", error);
            message.error(error.response?.data?.message || t("email.errorSendingEmail"));
        }
    };

    // Hủy modal email
    const handleEmailModalCancel = () => {
        setIsEmailModalVisible(false);
        emailForm.resetFields();
    };

    // Xử lý khi nhấn OK trong Modal
    const handleModalOk = () => {
        console.log("Gửi email tới:", [...new Set([...selectedEmailsTable1, ...selectedEmailsTable2])]);
        console.log("Nội dung email:", emailContent);

        setIsModalVisible(false);
        setEmailContent("");
        setSelectedEmailsTable1([]);
        setSelectedEmailsTable2([]);
        setSelectedRowKeysTable1([]);
        setSelectedRowKeysTable2([]);
    };

    // Xử lý khi nhấn Cancel trong Modal
    const handleModalCancel = () => {
        setIsModalVisible(false);
        setEmailContent("");
    };

    // Cập nhật dữ liệu dựa trên thời gian chọn
    const updateDataBasedOnTime = async (
        startDate = dayjs().startOf("month"),
        endDate = dayjs().endOf("month"),
        timeRange = "month"
    ) => {
        setIsChartLoading(true);

        try {
            const from = startDate.format("YYYY-MM-DD");
            const to = endDate.format("YYYY-MM-DD");

            setTimes({ from, to });

            let res = await statiscalApi.statisticsUsers({ params: { from, to, timeRange } });

            if (!res.success) {
                throw new Error("Không thể tải dữ liệu thống kê");
            }

            setData({
                ...data,
                lockedAccountsData: res.data.lockedAccountsData,
                highValueOrdersDataUsers: res.data.highValueOrdersDataUsers,
                highValueOrdersDataGuests: res.data.highValueOrdersDataGuests,
                frequentPurchasesDataUsers: res.data.frequentPurchasesDataUsers,
                frequentPurchasesDataGuests: res.data.frequentPurchasesDataGuests,
                genderData: res.data.genderData,
                topSpendingUsers: res.data.topSpendingUsers,
                topSpendingGuests: res.data.topSpendingGuests,
                frequentPurchaseUsers: res.data.frequentPurchaseUsers,
                frequentPurchaseGuests: res.data.frequentPurchaseGuests,
                totalLockedAccounts: res.data.totalLockedAccounts,
                totalHighValueAccounts: res.data.totalHighValueAccounts,
                totalFrequentPurchaseAccounts: res.data.totalFrequentPurchaseAccounts,
                totalAccounts: res.data.totalAccounts,
                countTopSpendingUsers: res.data.countTopSpendingUsers,
                countTopSpendingGuests: res.data.countTopSpendingGuests,
                countFrequentPurchaseUsers: res.data.countFrequentPurchaseUsers,
                countFrequentPurchaseGuests: res.data.countFrequentPurchaseGuests,
            });

            if (activeTab == '2' || activeTab == '3') {
                await callApi(from, to, activeTab === "2" ? 1 : 2);
            }

            setSelectedEmailsTable1([]);
            setSelectedEmailsTable2([]);
            setSelectedRowKeysTable1([]);
            setSelectedRowKeysTable2([]);

        } catch (error) {
            console.error("Lỗi khi tải dữ liệu thống kê:", error);
        } finally {
            setIsChartLoading(false);
        }
    };

    // Tải dữ liệu ban đầu
    useEffect(() => {
        updateDataBasedOnTime();
    }, []);

    // Xử lý thay đổi tab
    const onTabChange = (key) => {
        setActiveTab(key);
        // Xóa tất cả trạng thái liên quan đến lựa chọn
        setSelectedEmailsTable1([]);
        setSelectedEmailsTable2([]);
        setSelectedRowKeysTable1([]);
        setSelectedRowKeysTable2([]);

        let type = null;
        if (key === "2") {
            type = 1;
        }
        if (key === "3") {
            type = 2;
        }
        if (key) {
            callApi(times.from, times.to, type);
        }
    };

    // Chart.js configuration for Bar charts
    const barChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top",
            },
            tooltip: {
                backgroundColor: "#333",
                titleFont: { size: 14 },
                bodyFont: { size: 12 },
            },
        },
        scales: {
            x: {
                grid: { display: false },
            },
            y: {
                grid: { color: "#e5e5e5" },
                beginAtZero: true,
            },
        },
    };

    // Chart.js configuration for Pie chart
    const pieChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top",
            },
            tooltip: {
                backgroundColor: "#333",
                titleFont: { size: 14 },
                bodyFont: { size: 12 },
            },
        },
    };

    // Data for Locked Accounts Bar Chart
    const lockedAccountsChartData = {
        labels: data.lockedAccountsData.map((item) => item.deactivation_reason),
        datasets: [
            {
                label: t("sp.sl"),
                data: data.lockedAccountsData.map((item) => item.count),
                backgroundColor: "#8884d8",
                borderColor: "#8884d8",
                borderWidth: 1,
            },
        ],
    };

    // Data for High Value Orders Bar Chart
    const highValueOrdersChartData = {
        labels: (showRegisteredTab2 ? data.highValueOrdersDataUsers : data.highValueOrdersDataGuests).map(
            (item) => item.range
        ),
        datasets: [
            {
                label: t("sp.sl"),
                data: (showRegisteredTab2 ? data.highValueOrdersDataUsers : data.highValueOrdersDataGuests).map(
                    (item) => item.count
                ),
                backgroundColor: showRegisteredTab2 ? "#4CAF50" : "#FF69B4",
                borderColor: showRegisteredTab2 ? "#4CAF50" : "#FF69B4",
                borderWidth: 1,
            },
        ],
    };

    // Data for Frequent Purchases Bar Chart
    const frequentPurchasesChartData = {
        labels: (showRegisteredTab3 ? data.frequentPurchasesDataUsers : data.frequentPurchasesDataGuests).map(
            (item) => item.purchases
        ),
        datasets: [
            {
                label: t("sp.sl"),
                data: (showRegisteredTab3 ? data.frequentPurchasesDataUsers : data.frequentPurchasesDataGuests).map(
                    (item) => item.count
                ),
                backgroundColor: showRegisteredTab3 ? "#4CAF50" : "#FF69B4",
                borderColor: showRegisteredTab3 ? "#4CAF50" : "#FF69B4",
                borderWidth: 1,
            },
        ],
    };

    // Data for Gender Pie Chart
    const genderChartData = {
        labels: data.genderData.map((item) => item.name),
        datasets: [
            {
                label: t("tk.tyle"),
                data: data.genderData.map((item) => item.value),
                backgroundColor: COLORS,
                borderColor: COLORS,
                borderWidth: 1,
            },
        ],
    };

    // Gọi API để lấy danh sách thống kê
    const callApi = async (from, to, type, limit = 10) => {
        try {
            setListData({});
            let res = await statiscalApi.getListSatisticsUsers({ params: { from, to, type, limit } });
            console.log("Dữ liệu API:", res);
            if (res && res.success) {
                setListData(res.data);
            }
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu thống kê:", error);
        }
    };

    // Cấu hình cột cho bảng danh sách người dùng
    const columns = [
        {
            title: "STT",
            dataIndex: "stt",
            key: "stt",
            render: (text, record, index) => index + 1,
        },
        {
            title: t("tk.khachhang"),
            dataIndex: "name",
            key: "name",
            render: (text, record) => (
                <div className="flex flex-col">
                    <span>{record.name}</span>
                    <span>{record.email}</span>
                    <span>{record.phone}</span>
                </div>
            ),
        },
        {
            title: t("tk.tongct"),
            dataIndex: "total_spent",
            key: "total_spent",
            render: (total) => (total ? `${(total / 1000000).toFixed(2)} triệu` : "N/A"),
        },
    ];

    // Cấu hình cột cho bảng danh sách người dùng
    const columns2 = [
        {
            title: "STT",
            dataIndex: "stt",
            key: "stt",
            render: (text, record, index) => index + 1,
        },
        {
            title: t("tk.khachhang"),
            dataIndex: "name",
            key: "name",
            render: (text, record) => (
                <div className="flex flex-col">
                    <span>{record.name}</span>
                    <span>{record.email}</span>
                    <span>{record.phone}</span>
                </div>
            ),
        },
        {
            title: t("tk.sodh"),
            dataIndex: "order_count",
            key: "order_count",
            render: (count) => count || "N/A",
        },
    ];

    const fetchVouchers = async () => {
        try {
            const response = await voucherApi.getAll(); // Giả sử API trả về danh sách voucher
            if (response.success && Array.isArray(response.data.vouchers)) {
                setVouchers(response.data.vouchers);
            } else {
                setVouchers([]);
            }
        } catch (error) {
            console.error("Lỗi khi lấy danh sách voucher:", error);
            setVouchers([]);
        }
    };

    useEffect(() => {
        fetchVouchers(); // Gọi API khi component mount
    }, []);

    const showVoucherModal = () => {
        if (!vouchers || vouchers.length === 0) {
            message.error(t("voucher.noVouchersAvailable"));
            return;
        }
        setIsVoucherModalVisible(true);
    };

    // Xử lý gửi voucher
    const handleVoucherModalOk = async () => {
        try {
            setSending(true);
            const values = await form.validateFields();
            const emails = [...new Set([...selectedEmailsTable1, ...selectedEmailsTable2])];

            if (emails.length === 0) {
                message.error(t("voucher.noUsersSelected"));
                return;
            }

            // Gửi voucher qua API
            const response = await voucherApi.sendVoucherToMultipleUsers(
                emails,
                {voucherId: values.voucherId, note: values.note || ""}
            );

            if (response.success) {
                message.success(t("voucher.voucherSentSuccess"));
                setSelectedEmailsTable1([]);
                setSelectedEmailsTable2([]);
                setSelectedRowKeysTable1([]);
                setSelectedRowKeysTable2([]);
                setIsVoucherModalVisible(false);
                form.resetFields();
            } else {
                message.error(response.message || t("voucher.voucherSentFailed"));
            }
        } catch (error) {
            console.error("Lỗi khi gửi voucher:", error);
            if (error.errorFields) {
                message.error(t("voucher.requiredVoucher"));
            } else {
                message.error(t("voucher.errorSendingVoucher"));
            }
        } finally {
            setSending(false);
        }
    };

    // Xử lý hủy modal
    const handleVoucherModalCancel = () => {
        setIsVoucherModalVisible(false);
        setSelectedVoucher(null);
        form.resetFields();
    };
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold dark:text-white">{t("tk.tktaikhoan")}</h2>
                <div className="flex space-x-4">
                    <Select defaultValue={timeRange} onChange={handleTimeChange} style={{ width: 120 }}>
                        <Option value="day">{t("da.homnay")}</Option>
                        <Option value="week">{t("da.tuannay")}</Option>
                        <Option value="month">{t("da.thangnay")}</Option>
                        <Option value="year">{t("da.namnay")}</Option>
                        <Option value="custom">{t("da.tuychon")}</Option>
                    </Select>
                    {timeRange === "custom" && <RangePicker onChange={handleCustomRangeChange} />}
                </div>
            </div>

            <Tabs activeKey={activeTab} onChange={onTabChange} type="card">
                {/* Tab 1: Tài khoản bị khóa */}
                <Tabs.TabPane tab={t("tk.tkdabikhoa")} key="1">
                    <Row gutter={[16, 16]}>
                        <Col span={12}>
                            <Card bordered={false} loading={isChartLoading} style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
                                <Statistic
                                    title={t("tk.tongtkbikhoa")}
                                    value={data.totalLockedAccounts}
                                    suffix={t("tk.taikhoan")}
                                    valueStyle={{ color: "#cf1322" }}
                                    prefix={<ArrowDownOutlined />}
                                />
                            </Card>
                        </Col>
                        <Col span={12}>
                            <Card
                                bordered={false}
                                title={t("tk.phantichldktk")}
                                loading={isChartLoading}
                                style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                            >
                                <div style={{ height: "300px" }}>
                                    <Bar data={lockedAccountsChartData} options={barChartOptions} />
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </Tabs.TabPane>

                {/* Tab 2: Tài khoản có giá trị đơn hàng lớn */}
                <Tabs.TabPane tab={t("tk.tkcotonggtdhl")} key="2">
                    <Row gutter={[16, 16]}>
                        <Col span={12}>
                            <Card bordered={false} loading={isChartLoading} style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
                                <Statistic
                                    title={t("tk.tongsotkv")}
                                    value={showRegisteredTab2 ? data.countTopSpendingUsers : data.countTopSpendingGuests}
                                    suffix={t("tk.taikhoan")}
                                    valueStyle={{ color: "#3f8600" }}
                                    prefix={<ArrowUpOutlined />}
                                />
                                {/* <p style={{ marginTop: "8px", color: "#888" }}>
                                {t("tk.gttbmdh")} 15 triệu đồng
                                </p> */}
                            </Card>
                        </Col>
                        <Col span={12}>
                            <Card
                                bordered={false}
                                title={`${showRegisteredTab2 ? t("tk.dacotk") : t("tk.chuacotk")}`}
                                loading={isChartLoading}
                                style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                                extra={
                                    <Button
                                        type="primary"
                                        size="small"
                                        onClick={() => setShowRegisteredTab2(!showRegisteredTab2)}
                                    >
                                       {showRegisteredTab2 ? t("tk.chuyencctk") : t("tk.chuyendctk")}
                                    </Button>
                                }
                            >
                                <div style={{ height: "300px" }}>
                                    <Bar data={highValueOrdersChartData} options={barChartOptions} />
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </Tabs.TabPane>

                {/* Tab 3: Tài khoản có lượt mua hàng nhiều */}
                <Tabs.TabPane tab={t("tk.tkcoluotmhn")} key="3">
                    <Row gutter={[16, 16]}>
                        <Col span={12}>
                            <Card bordered={false} loading={isChartLoading} style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
                                <Statistic
                                    title={t("tk.tongtktt")}
                                    value={showRegisteredTab3 ? data.countFrequentPurchaseUsers : data.countFrequentPurchaseGuests}
                                    suffix={t("tk.taikhoan")}
                                    valueStyle={{ color: "#3f8600" }}
                                    prefix={<ArrowUpOutlined />}
                                />
                                {/* <p style={{ marginTop: "8px", color: "#888" }}>
                                {t("tk.trungbinhsdh")} 7 đơn/tài khoản
                                </p> */}
                            </Card>
                        </Col>
                        <Col span={12}>
                            <Card
                                bordered={false}
                                title={`${showRegisteredTab3 ? t("tk.dacotk"): t("tk.chuacotk")}`}
                                loading={isChartLoading}
                                style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                                extra={
                                    <Button
                                        type="primary"
                                        size="small"
                                        onClick={() => setShowRegisteredTab3(!showRegisteredTab3)}
                                    >
                                        {showRegisteredTab3 ? t("tk.chuyencctk") : t("tk.chuyendctk")}
                                    </Button>
                                }
                            >
                                <div style={{ height: "300px" }}>
                                    <Bar data={frequentPurchasesChartData} options={barChartOptions} />
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </Tabs.TabPane>

                {/* Tab 4: Tài khoản theo giới tính */}
                <Tabs.TabPane tab={t("tk.tktheogioit")} key="4">
                    <Row gutter={[16, 16]}>
                        <Col span={12}>
                            <Card bordered={false} loading={isChartLoading} style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
                                <Statistic
                                    title={t("tk.tstk")}
                                    value={data.totalAccounts}
                                    suffix={t("tk.taikhoan")}
                                    valueStyle={{ color: "#1890ff" }}
                                />
                                {/* <p style={{ marginTop: "8px", color: "#888" }}>
                                {t("us.male")}: 60%, {t("us.female")}: 35%, {t("account.chuaxd")}: 5%
                                </p> */}
                            </Card>
                        </Col>
                        <Col span={12}>
                            <Card
                                bordered={false}
                                title={t("tk.pbtheogt")}
                                loading={isChartLoading}
                                style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                            >
                                <div style={{ height: "300px" }}>
                                    <Pie data={genderChartData} options={pieChartOptions} />
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </Tabs.TabPane>
            </Tabs>

            {/* Phần hiển thị bảng */}
            <div className={`${activeTab === "2" || activeTab === "3" ? "block" : "hidden"}`}>
                <div className="mt-4 bg-white dark:bg-[#2E3248] dark:text-white rounded-md shadow-md flex justify-between items-center">
                    <h1 className="border-b p-5">
                        Top <InputNumber defaultValue={5} onChange={async (e) => {
                            await callApi(times.from, times.to, activeTab === "2" ? 1 : 2, e);
                        }} min={5} /> {t("tk.taikhoan")}
                    </h1>
                    <div>
                        <Button
                            type="primary"
                            className="mr-5"
                            disabled={selectedEmailsTable1.length === 0 && selectedEmailsTable2.length === 0}
                            onClick={showEmailModal}
                        >
                            {t("tk.guim")}
                        </Button>
                        <Button
                            type="primary"
                            className="mr-5"
                            disabled={selectedEmailsTable1.length === 0 && selectedEmailsTable2.length === 0}
                            onClick={showVoucherModal}
                        >
                            {t("tk.guiv")}
                        </Button>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="p-3 bg-white rounded-md shadow-md dark:bg-[#2E3248] dark:text-white">
                        <h1 className="mb-3 border-b pb-2">{t("tk.dacotk")}</h1>
                        <Table
                            key={`table1-${activeTab}`}
                            rowSelection={rowSelectionTable1}
                            columns={activeTab === "2" ? columns : columns2}
                            dataSource={
                                activeTab === "2" ? listData.topSpendingUsers : listData.frequentPurchaseUsers
                            }
                            pagination={false}
                            rowKey={(record) => `table1-${record.email}`} // Dùng email làm key
                        />
                    </div>
                    <div className="p-3 bg-white rounded-md shadow-md dark:bg-[#2E3248] dark:text-white">
                        <h1 className="mb-3 border-b pb-2">{t("tk.chuacotk")}</h1>
                        <Table
                            key={`table2-${activeTab}`}
                            rowSelection={rowSelectionTable2}
                            columns={activeTab === "2" ? columns : columns2}
                            dataSource={
                                activeTab === "2" ? listData.topSpendingGuests : listData.frequentPurchaseGuests
                            }
                            pagination={false}
                            rowKey={(record) => `table2-${record.email}`} // Dùng email làm key
                        />
                    </div>
                </div>
            </div>

            {/* Modal để nhập nội dung email */}
            <Modal
                title={t("email.sendEmailTitle")}
                open={isEmailModalVisible}
                onOk={handleEmailModalOk}
                onCancel={handleEmailModalCancel}
                okText={t("email.send")}
                cancelText={t("email.cancel")}
            >
                <Form form={emailForm} layout="vertical">
                    <p>
                        <strong>{t("email.sendTo")}:</strong>{" "}
                        {[...new Set([...selectedEmailsTable1, ...selectedEmailsTable2])].join(", ")}
                    </p>
                    <Form.Item
                        name="subject"
                        label={t("email.subject")}
                        rules={[{ required: true, message: t("email.requiredSubject") }]}
                    >
                        <AntInput placeholder={t("email.enterSubject")} />
                    </Form.Item>
                    <Form.Item
                        name="content"
                        label={t("email.content")}
                        rules={[{ required: true, message: t("email.requiredContent") }]}
                    >
                        <AntInput.TextArea
                            rows={4}
                            placeholder={t("email.enterContent")}
                        />
                    </Form.Item>
                </Form>
            </Modal>

            {/* Modal để gửi voucher */}
            <Modal
                title={t("voucher.sendVoucherTitle")}
                open={isVoucherModalVisible}
                onOk={handleVoucherModalOk}
                onCancel={handleVoucherModalCancel}
                confirmLoading={sending}
                okText={t("voucher.send")}
                cancelText={t("voucher.cancel")}
            >
                <Form form={form} layout="vertical">
                    <p>
                        <strong>{t("voucher.sendTo")}:</strong>{" "}
                        {[...new Set([...selectedEmailsTable1, ...selectedEmailsTable2])].join(", ")}
                    </p>
                    <Form.Item
                        name="voucherId"
                        label={t("voucher.selectVoucher")}
                        rules={[{ required: true, message: t("voucher.requiredVoucher") }]}
                    >
                        <Select placeholder={t("voucher.selectVoucher")}>
                            {Array.isArray(vouchers) && vouchers.length > 0 ? (
                                vouchers
                                    .filter((voucher) => voucher.id !== null && voucher.id !== undefined)
                                    .map((voucher) => (
                                        <Select.Option key={voucher.id} value={voucher.id}>
                                            {voucher.code || "N/A"} - {t("voucher.discount")}:{" "}
                                            {voucher.discount_value || "0"}{" "}
                                            {voucher.discount_type === "fixed" ? "VND" : "%"}
                                        </Select.Option>
                                    ))
                            ) : (
                                <Select.Option disabled>{t("voucher.notFoundVoucher")}</Select.Option>
                            )}
                        </Select>
                    </Form.Item>
                    <Form.Item name="note" label={t("voucher.note")}>
                        <Input.TextArea
                            placeholder={t("voucher.enterNote")}
                            rows={4}
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}

export default StatisticalUser;
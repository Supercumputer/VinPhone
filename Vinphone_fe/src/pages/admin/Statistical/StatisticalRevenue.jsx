import { useState, useEffect } from "react";
import { Card, Statistic, Row, Col, Select, DatePicker, message } from "antd";
import { DollarOutlined } from "@ant-design/icons";
import { Chart as ChartJS, LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend } from "chart.js";
import { Line } from "react-chartjs-2";
import dayjs from "dayjs";
import statiscalApi from "../../../api/statiscalApi";
import { formatCurrency } from "../../../utils/formatCurency";
import { useTranslation } from "react-i18next";
// Đăng ký các thành phần của Chart.js
ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

const { Option } = Select;
const { RangePicker } = DatePicker;

// Màu sắc cho biểu đồ
const COLORS = {
    totalRevenue: "#1890ff", // Màu xanh dương cho Tổng doanh thu
    totalReturn: "#ff4d4f", // Màu đỏ cho Tổng hoàn trả
};

function StatisticalRevenue() {
    const { t } = useTranslation('admin');
    const [timeRange, setTimeRange] = useState("month");
    const [isChartLoading, setIsChartLoading] = useState(false);
    const [data, setData] = useState({
        totalRevenue: 0,
        totalReturn: 0,
        totalRevenueAfterReturn: 0,
        labels: [],
        revenueByTime: [],
        returnsByTime: [],
    });

    // Xử lý thay đổi khoảng thời gian
    const handleTimeChange = (value) => {
        setTimeRange(value);
        let startDate, endDate;

        switch (value) {
            case "day":
                startDate = dayjs().startOf("day");
                endDate = dayjs().endOf("day");
                break;
            case "week":
                const today = dayjs();
                const weekday = today.day();
                startDate = today
                    .subtract(weekday === 0 ? 6 : weekday - 1, "day")
                    .startOf("day");
                endDate = startDate.add(6, "day").endOf("day");
                break;
            case "month":
                startDate = dayjs().startOf("month");
                endDate = dayjs().endOf("month");
                break;
            case "year":
                startDate = dayjs().startOf("year");
                endDate = dayjs().endOf("year");
                break;
            case "custom":
                return;
            default:
                return;
        }

        updateDataBasedOnTime(startDate, endDate, value);
    };

    // Xử lý thay đổi phạm vi ngày tùy chỉnh
    const handleCustomRangeChange = (dates) => {
        if (dates) {
            updateDataBasedOnTime(dates[0], dates[1], "custom");
        }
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

            const res = await statiscalApi.statisticsRevenues({
                params: { from, to, timeRange },
            });

            if (!res.success) {
                message.error("Lỗi khi tải dữ liệu thống kê");
                return;
            }

            console.log("Dữ liệu thống kê:", res);

            setData({
                totalRevenue: res.data.totalRevenue,
                totalReturn: res.data.totalReturn,
                totalRevenueAfterReturn: res.data.totalRevenue - res.data.totalReturn,
                labels: res.data.labels,
                revenueByTime: res.data.revenueByTime,
                returnsByTime: res.data.returnsByTime,
            });
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu thống kê:", error);
            message.error("Lỗi khi tải dữ liệu thống kê");
        } finally {
            setIsChartLoading(false);
        }
    };

    // Tải dữ liệu ban đầu
    useEffect(() => {
        updateDataBasedOnTime();
    }, []);

    // Dữ liệu cho biểu đồ Tổng doanh thu (LineChart)
    const revenueChartData = {
        labels: data.labels,
        datasets: [
            {
                label: t("da.doanhthu") + "(VND)",
                data: data.revenueByTime,
                borderColor: COLORS.totalRevenue,
                backgroundColor: COLORS.totalRevenue + "40",
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
            },
        ],
    };

    // Dữ liệu cho biểu đồ Tổng hoàn trả (LineChart)
    const returnChartData = {
        labels: data.labels,
        datasets: [
            {
                label: t("sidebar.orderFeedback") + "(VND)",
                data: data.returnsByTime,
                borderColor: COLORS.totalReturn,
                backgroundColor: COLORS.totalReturn + "40",
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top",
                labels: {
                    font: {
                        size: 12,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#333",
                },
            },
            tooltip: {
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                titleFont: {
                    size: 14,
                    family: "'Roboto', sans-serif",
                },
                bodyFont: {
                    size: 12,
                    family: "'Roboto', sans-serif",
                },
                callbacks: {
                    label: (context) => `${context.dataset.label}: ${formatCurrency(context.raw)}`,
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: t("sp.sotien")+"(VND)",
                    font: {
                        size: 12,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                },
                ticks: {
                    font: {
                        size: 10,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                    callback: (value) => formatCurrency(value),
                },
                grid: {
                    color: "rgba(0, 0, 0, 0.05)",
                },
            },
            x: {
                title: {
                    display: true,
                    text: t("tk.thoigian"),
                    font: {
                        size: 12,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                },
                ticks: {
                    font: {
                        size: 10,
                        family: "'Roboto', sans-serif",
                    },
                    color: "#666",
                    maxRotation: 45,
                    minRotation: 45,
                    autoSkip: true,
                },
                grid: {
                    display: false,
                },
            },
        },
        animation: {
            duration: 1000,
            easing: "easeInOutQuart",
        },
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold dark:text-white">
                    {t("sidebar.statisticalRevenue")}
                </h2>
                <div className="flex space-x-4">
                    <Select
                        defaultValue={timeRange}
                        onChange={handleTimeChange}
                        style={{ width: 120 }}
                    >
                        <Option value="day">{t("da.homnay")}</Option>
                        <Option value="week">{t("da.tuannay")}</Option>
                        <Option value="month">{t("da.thangnay")}</Option>
                        <Option value="year">{t("da.namnay")}</Option>
                        <Option value="custom">{t("da.tuychon")}</Option>
                    </Select>
                    {timeRange === "custom" && (
                        <RangePicker onChange={handleCustomRangeChange} />
                    )}
                </div>
            </div>

            <Row gutter={[24, 24]}>
                {/* Tổng doanh thu */}
                <Col span={24} className="flex justify-between gap-4">
                    <Card
                        className="flex-1"
                        bordered={false}
                        loading={isChartLoading}
                     
                    >
                        <Statistic
                            title={t("st.tdt")}
                            value={data.totalRevenue}
                            valueStyle={{ fontSize: "24px", fontWeight: "bold" }}
                            prefix={<DollarOutlined />}
                            formatter={(value) => formatCurrency(value)}
                        />
                    </Card>
                    <Card
                        className="flex-1"
                        bordered={false}
                        loading={isChartLoading}
                        
                    >
                        <Statistic
                            title={t("st.tht")}
                            value={data.totalReturn}
                            valueStyle={{ fontSize: "24px", fontWeight: "bold" }}
                            prefix={<DollarOutlined />}
                            formatter={(value) => formatCurrency(value)}
                        />
                    </Card>
                    <Card
                        className="flex-1"
                        bordered={false}
                        loading={isChartLoading}
                        
                    >
                        <Statistic
                            title={t("st.tdtsht")}
                            value={data.totalRevenueAfterReturn}
                            valueStyle={{ fontSize: "24px", fontWeight: "bold" }}
                            prefix={<DollarOutlined />}
                            formatter={(value) => formatCurrency(value)}
                        />
                    </Card>
                </Col>

                {/* Biểu đồ Tổng doanh thu theo thời gian (LineChart) */}
                <Col span={12}>
                    <Card
                        bordered={false}
                        title={t("st.tdt")}
                        loading={isChartLoading}
                       
                        headStyle={{
                            fontSize: "16px",
                            fontWeight: "bold",
                            
                            borderBottom: "1px solid #e8e8e8",
                        }}
                    >
                        <div style={{ height: "350px" }}>
                            <Line data={revenueChartData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { display: true, text: t("st.tdttime") } } }} />
                        </div>
                    </Card>
                </Col>

                {/* Biểu đồ Tổng hoàn trả theo thời gian (LineChart) */}
                <Col span={12}>
                    <Card
                        bordered={false}
                        title={t("st.tht")}
                        loading={isChartLoading}
                       
                        headStyle={{
                            fontSize: "16px",
                            fontWeight: "bold",
                           
                            borderBottom: "1px solid #e8e8e8",
                        }}
                    >
                        <div style={{ height: "350px" }}>
                            <Line data={returnChartData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { display: true, text: t("st.thttime") } } }} />
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}

export default StatisticalRevenue;
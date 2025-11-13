import { Button, Drawer, Tabs } from "antd";
import { RightOutlined } from "@ant-design/icons";
import { useState, useEffect, useRef } from "react";

const ProductParameters = ({ specifications }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("spec-1");
  const sectionsRef = useRef({});

  const showDrawer = () => setIsVisible(true);
  const closeDrawer = () => setIsVisible(false);

  // 🔥 Danh sách Tabs từ specifications
  const items = specifications?.map((spec) => ({
    key: `spec-${spec.id}`,
    label: spec.name,
  }));

  // 📌 Xử lý click tab
  const handleTabClick = (key) => {
    const section = document.getElementById(key);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveTab(key);
  };

  return (
    <div className="border border-gray-300 p-4 mt-8 rounded-lg">
      <div className="flex items-center justify-between my-2">
        <h4 className="text-lg font-semibold">Thông số nổi bật</h4>

        <Button
          type="danger"
          className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg"
          onClick={showDrawer}
        >
          <p>Tất cả thông số</p>
          <RightOutlined style={{ fontSize: "18px" }} />
        </Button>

        <Drawer
          title="Thông số sản phẩm"
          placement="right"
          onClose={closeDrawer}
          open={isVisible}
          width={600}
        >
          <div className="bg-white h-full overflow-y-auto">
            {/* 🔥 Tabs sẽ tự động cập nhật khi scroll */}
            <div className="sticky top-0 z-10 bg-white shadow-md">
              <Tabs
                activeKey={activeTab}
                onTabClick={handleTabClick}
                items={items}
              />
            </div>

            {/* 🔥 Nội dung thông số (có auto scroll tracking) */}
            <div className="mt-4 px-4">
              {specifications?.map((spec) => (
                <section
                  key={spec.id}
                  id={`spec-${spec.id}`}
                  ref={(el) => (sectionsRef.current[`spec-${spec.id}`] = el)}
                  className="mb-6 scroll-mt-20"
                >
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">
                    {spec.name}
                  </h2>
                  <div className="space-y-3">
                    {typeof spec.value === "object" ? (
                      Object.entries(spec.value).map(([key, value]) => (
                        <div
                          key={key}
                          className="grid grid-cols-2 gap-4 border-b pb-2"
                        >
                          <p className="text-gray-500">{key}</p>
                          <p className="font-medium text-gray-800">{value}</p>
                        </div>
                      ))
                    ) : (
                      <div className="grid grid-cols-2 gap-4 border-b pb-2">
                        <p className="text-gray-500">{spec.name}</p>
                        <p className="font-medium text-gray-800">
                          {spec.value}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </Drawer>
      </div>

      {/* 🔥 Hiển thị các thông số nổi bật */}
      <div className="grid grid-cols-2 gap-4 pt-4">
        {specifications?.slice(0, 6).map((spec) => (
          <div key={spec.id} className="flex items-center gap-4">
            <div className="flex-1">
              <h5 className="text-sm text-gray-600">{spec.name}</h5>
            </div>
            <h4 className="text-base font-semibold">
              {typeof spec.value === "object"
                ? Object.values(spec.value).join(", ")
                : spec.value}
            </h4>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductParameters;

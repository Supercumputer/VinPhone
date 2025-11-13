import { useEffect, useState } from "react";
import { Checkbox, Slider, Collapse, Switch, Radio, Tag } from "antd";
import attributeApi from "../../api/attributeApi";
import { useSelector, useDispatch } from "react-redux";
import { setFilterValues } from "../../redux/filterProduct";
import { useDebounce } from "../../hooks/shared";
const { Panel } = Collapse;

const priceOptions = [
  { label: "Dưới 2 triệu", value: "under2m" },
  { label: "2 - 3 triệu", value: "2to3m" },
  { label: "3 - 5 triệu", value: "3to5m" },
  { label: "5 - 10 triệu", value: "5to10m" },
  { label: "Trên 10 triệu", value: "over10m" },
];

const priceRanges = {
  "under2m": [0, 2000000],
  "2to3m": [2000000, 3000000],
  "3to5m": [3000000, 5000000],
  "5to10m": [5000000, 10000000],
  // "over10m": [10000000, 20000000]
  "over10m": [10000000, 50000000]
};

const PhoneFilter = () => {

  const [usePriceSlider, setUsePriceSlider] = useState(false);
  const [activeKeys, setActiveKeys] = useState(["1"]);
  const [attributeFilter, setAttributeFilter] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState("");
  const [selectedPriceRange, setSelectedPriceRange] = useState([0, 50000000]);

  const dispatch = useDispatch();

  const { filterValues } = useSelector((state) => state.filterProduct);
  const debouncedFilterValues = useDebounce(selectedPriceRange, 500);

  useEffect(() => {
    (async () => {
      let res = await attributeApi.getAttributeFilter();
      if (res && res.success) {
        setAttributeFilter(res.data);
      }
    })();
  }, []);

  // Xử lý bật/tắt panel
  const handleCollapseChange = (keys) => {
    setActiveKeys(keys);
  };

  // Cập nhật giá trị thuộc tính động (checkbox)
  const handleAttributeChange = (attributeKey, checkedValues) => {
    // setFilterValues((prev) => ({
    //   ...prev,
    //   attributes: {
    //     ...prev.attributes,
    //     [attributeKey]: checkedValues
    //   }
    // }));

    dispatch(setFilterValues({
      attributes: {
        ...filterValues.attributes,
        [attributeKey]: checkedValues
      }
    }))

  };

  const handlePriceRadioChange = (e) => {

    const value = e.target.value;

    setSelectedPrice(value);

    setSelectedPriceRange(priceRanges[value]);

    dispatch(setFilterValues({
      priceRange: priceRanges[value]
    }))

    // setFilterValues((prev) => ({
    //   ...prev,
    //   priceRange: priceRanges[value]
    // }));
  };

  const handlePriceRangeChange = (value) => {

    setSelectedPriceRange(value);

    // setFilterValues((prev) => ({
    //   ...prev,
    //   priceRange: value
    // }));

  };

  useEffect(() => {
    if (filterValues.priceRange == debouncedFilterValues) {
      return
    }

    dispatch(setFilterValues({
      priceRange: debouncedFilterValues
    }))

  }, [debouncedFilterValues]);

  const handleSwitchChange = (checked) => {
    setUsePriceSlider(checked);
    if (checked) {
      setSelectedPrice(""); // Xóa radio khi bật slider
    } else {
      setSelectedPriceRange([0, 50000000]); // Reset slider khi tắt
    }
  };

  // Hàm xóa điều kiện giá
  const handleClearPrice = () => {
    setSelectedPrice("");
    setSelectedPriceRange([0, 50000000]);
    setUsePriceSlider(false);
    dispatch(setFilterValues({ priceRange: [0, 50000000] }));
  };

  // Hàm xóa một giá trị thuộc tính
  const handleClearAttribute = (attributeKey, value) => {
    const updatedValues = filterValues.attributes[attributeKey].filter(
      (val) => val !== value
    );
    dispatch(
      setFilterValues({
        attributes: {
          ...filterValues.attributes,
          [attributeKey]: updatedValues,
        },
      })
    );
  };

  // Hàm lấy label của giá từ selectedPrice hoặc selectedPriceRange
  const getPriceLabel = () => {
    if (selectedPrice) {
      const option = priceOptions.find((opt) => opt.value === selectedPrice);
      return option ? option.label : "";
    }
    if (
      selectedPriceRange[0] !== 0 ||
      selectedPriceRange[1] !== 50000000
    ) {
      return `${selectedPriceRange[0].toLocaleString()} - ${selectedPriceRange[1].toLocaleString()} VND`;
    }
    return "";
  };

  // Thu thập các điều kiện đã chọn
  const selectedFilters = [];
  const priceLabel = getPriceLabel();
  if (priceLabel) {
    selectedFilters.push({ key: "price", label: priceLabel });
  }
  Object.entries(filterValues.attributes || {}).forEach(([key, values]) => {
    values.forEach((value) => {
      selectedFilters.push({ key, label: value, value });
    });
  });

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Bộ lọc tìm kiếm</h2>

      {/* Hiển thị các điều kiện đã chọn */}
      {selectedFilters.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {selectedFilters.map((filter, index) => (
              <Tag
                key={`${filter.key}-${filter.label}-${index}`}
                closable
                onClose={() => {
                  if (filter.key === "price") {
                    handleClearPrice();
                  } else {
                    handleClearAttribute(filter.key, filter.value);
                  }
                }}
                className="flex items-center"
              >
                {filter.label}
              </Tag>
            ))}
          </div>
        </div>
      )}

      <Collapse
        activeKey={activeKeys}
        onChange={handleCollapseChange}
        className="!border-none !shadow-none"
      >
        {/* Khoảng giá */}
        <Panel header={<div className="font-medium text-base">Khoảng giá (VNĐ)</div>} key="1" className="!bg-white">
          <div className="mb-4">
            {/* <p className="mb-2">Chọn khoảng giá theo:</p> */}
            <Switch checked={usePriceSlider} onChange={handleSwitchChange} />
            <span className="ml-2">{usePriceSlider ? "Slider" : "Checkbox"}</span>
          </div>

          {!usePriceSlider ? (
            <Radio.Group value={selectedPrice} onChange={handlePriceRadioChange} className="flex flex-col gap-2">
              {priceOptions.map((option) => (
                <Radio key={option.value} value={option.value}>
                  {option.label}
                </Radio>
              ))}
            </Radio.Group>
          ) : (
            <>
              <Slider
                range
                min={0}
                max={50000000}
                step={1000000}
                value={selectedPriceRange}
                onChange={handlePriceRangeChange}
                tooltip={{ formatter: (value) => `${value.toLocaleString()} VND` }}
                className="mt-4"
                trackStyle={{ backgroundColor: "#E30019" }}
                handleStyle={{ borderColor: "#E30019" }}
              />
              <div className="mt-2 text-sm text-gray-500">
                Giá: {selectedPriceRange[0].toLocaleString()} VND - {selectedPriceRange[1].toLocaleString()} VND
              </div>
            </>
          )}
        </Panel>

        {attributeFilter?.map((attribute, index) => (
          <Panel
            header={<div className="font-medium text-base">{attribute.label}</div>}
            key={index + 2}
            className="!bg-white"
          >
            <Checkbox.Group
              options={attribute.value}
              value={filterValues.attributes[attribute.label] || []}
              onChange={(checkedValues) =>
                handleAttributeChange(attribute.label, checkedValues)
              }
              className="flex flex-wrap gap-2"
            />
          </Panel>
        ))}
      </Collapse>

      {/* <button
        className="w-full text-center bg-red-500 py-2 text-md text-white rounded-md mt-4"
        onClick={handleApplyFilters}
      >
        Áp dụng bộ lọc
      </button> */}
    </div>
  );
};

export default PhoneFilter;

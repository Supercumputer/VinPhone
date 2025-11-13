import PropTypes from "prop-types";
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import { logoVinphone_2 } from "../../assets/images";

const redSpinIcon = <LoadingOutlined style={{ fontSize: 36, color: "white" }} spin />;

const Loading = ({ fullscreen = false }) => {
  return (
    <div
      className={`${
        fullscreen
          ? "fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 animate-fadeIn"
          : "flex items-center justify-center min-h-[200px]"
      }`}
    >
      <div className="flex items-center gap-5 p-2 bg-[#E30019] shadow-xl rounded-lg animate-pulse">
        <Spin size="large" indicator={redSpinIcon} />
        <img src={logoVinphone_2} alt="Loading Logo" className="h-12 w-auto object-contain" />
      </div>
    </div>
  );
};

Loading.propTypes = {
  fullscreen: PropTypes.bool,
};

export default Loading;

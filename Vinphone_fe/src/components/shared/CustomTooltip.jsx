import React, { useEffect, useState } from "react";
import Tippy from "@tippyjs/react/headless";
import { useLocation } from "react-router-dom";

const CustomTooltip = ({ children, content, placement = "top", interactive = false }) => {
  const [visible, setVisible] = useState(false);
  const location = useLocation(); // Theo dõi URL

  useEffect(() => {
    setVisible(false);
  }, [location.pathname]);

  return (
    <Tippy
      visible={visible}
      interactive={interactive}
      placement={placement}
      onClickOutside={() => setVisible(false)}
      render={(attrs) => (
        <div className="w-full" {...attrs}>
          {content}
        </div>
      )}
    >
      <span onClick={() => setVisible(true)}>
        {children}
      </span>
    </Tippy>
  );
};

export default CustomTooltip;

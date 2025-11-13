import {
  Input,
  Switch,
  Collapse,
  Select,
  InputNumber,
  message,
  AutoComplete,
  ColorPicker,
} from "antd";
import React, { useEffect, useState } from "react";
import settingApi from "../../api/settingApi";
import { useTranslation } from "react-i18next";

const { Panel } = Collapse;

function Setting({ setSaveSettings }) {
  const { t } = useTranslation('admin');
  const [setting, setSetting] = useState({
    keyChatGPT: null,
    keyGemini: null,
    is_fall_effect: 0,
    is_usedkey_GPT: 0,
    is_used_Key_gemini: 0,
    phone_store: null,
    address_store: null,
    email_store: null,
    effect_min: 0,
    effect_max: 0,
    effect_quantity: 0,
    effect_size: 0,
    effect_link: null,
    tawk_link: null,
    is_used_tawk: 0,
    is_zalo: 0,
    link_zalo: null,
    color_theme: null,
    is_voucher: 0,
  });

  useEffect(() => {
    setSaveSettings(setting);
  }, [setting]);

  useEffect(() => {
    (async () => {
      try {
        let res = await settingApi.setting();
        if (res && res.success) {
          setSetting(res.data);
        }
      } catch (error) {
        message.error("Lỗi khi tải cài đặt!");
      }
    })();
  }, []);

  const options = [
    {
      value:
        "https://img.pikbest.com/origin/10/51/78/pIkbEsT3hpIkbEsTuQN.png!bw700",
      label: "Hoa anh đào",
    },
    {
      value:
        "https://cdn.creazilla.com/cliparts/70041/snowflake-clipart-original.png",
      label: "Bông tuyết",
    },
    {
      value:
        "https://png.pngtree.com/png-vector/20230526/ourmid/pngtree-autumn-leaf-with-aesthetic-gradation-color-vector-png-image_7107915.png",
      label: "Lá vàng rơi",
    },
    {
      value:
        "https://png.pngtree.com/png-clipart/20220109/original/pngtree-yellow-apricot-blossom-branch-png-image_7022386.png",
      label: "Hoa mai",
    },
    {
      value:
        "https://vector6.com/wp-content/uploads/2022/02/png0000584-ong-gia-noel-xe-keo-tuan-loc-giang-sinh-file-png.png",
      label: "Giáng sinh",
    },
    {
      value:
        "https://png.pngtree.com/png-clipart/20230515/original/pngtree-hello-summer-design-png-image_9161638.png",
      label: "Mùa hè",
    },
  ];

  return (
    <div>
      {/* Key Chat GPT */}
      <div className="mb-4">
      <h4 className="font-medium mb-2">{t("st.smv")}</h4>
      <Switch
          disabled={false}
          checked={setting.is_voucher == "1"}
          onChange={(checked) => {
            setSetting({ ...setting, is_voucher: checked ? "1" : "0" });
          }}
        />
      </div>
      <div className="mb-4">
        <h4 className="font-medium mb-2">{t("st.mkc")}</h4>
        <div className="flex gap-2 items-center">
          <Input
            placeholder={t("st.nmkc")}
            className="w-full"
            value={setting.keyChatGPT}
            onChange={(e) =>
              setSetting({ ...setting, keyChatGPT: e.target.value })
            }
          />
          <Switch
            defaultChecked
            checked={setting.is_usedkey_GPT == "1"}
            onChange={(checked) => {
              setSetting({ ...setting, is_usedkey_GPT: checked ? "1" : "0" });
            }}
          />
        </div>
      </div>

      {/* Key Gemini */}
      <div className="mb-4">
        <h4 className="font-medium mb-2">{t("st.mkg")}</h4>
        <div className="flex gap-2 items-center">
          <Input
            placeholder={t("st.nmkg")}
            className="w-full"
            value={setting.keyGemini}
            onChange={(e) =>
              setSetting({ ...setting, keyGemini: e.target.value })
            }
          />
          <Switch
            defaultChecked
            checked={setting.is_used_Key_gemini == "1"}
            onChange={(checked) => {
              setSetting({
                ...setting,
                is_used_Key_gemini: checked ? "1" : "0",
              });
            }}
          />
        </div>
      </div>

      
      {/* Hiệu ứng hoa rơi */}
      <div className="mb-4">
        <h4 className="font-medium mb-2">{t("st.huhr")}</h4>
        <Switch
          disabled={false}
          checked={setting.is_fall_effect == "1"}
          onChange={(checked) => {
            setSetting({ ...setting, is_fall_effect: checked ? "1" : "0" });
          }}
        />
        {setting.is_fall_effect == "1" && (
          <div className="mt-4 pl-4 border-l-2 border-gray-200">
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                {t("st.lhu")}
              </label>
              <AutoComplete
                style={{ width: "100%" }}
                options={options}
                placeholder="Chọn hoặc nhập hiệu ứng"
                filterOption={(inputValue, option) =>
                  option.label.toLowerCase().includes(inputValue.toLowerCase())
                }
                onChange={(value) => {
                  setSetting({ ...setting, effect_link: value });
                }}
                value={setting.effect_link}
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                {t("st.tdr")}
              </label>
              <div className="flex gap-4 items-center">
                <p className="text-sm">{t("st.nn")}</p>
                <InputNumber
                  min={1}
                  max={100}
                  defaultValue={1}
                  value={Number(setting.effect_min)}
                  style={{ width: "100px" }}
                  placeholder="Min"
                  onChange={(value) => {
                    setSetting({ ...setting, effect_min: value });
                  }}
                />
                <p className="text-sm">{t("st.ll")}</p>
                <InputNumber
                  min={1}
                  max={100}
                  defaultValue={10}
                  value={Number(setting.effect_max)}
                  style={{ width: "100px" }}
                  placeholder="Max"
                  onChange={(value) => {
                    setSetting({ ...setting, effect_max: value });
                  }}
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">{t("vch.stock")}</label>
              <InputNumber
                min={10}
                max={100}
                defaultValue={20}
                value={Number(setting.effect_quantity)}
                onChange={(value) => {
                  setSetting({ ...setting, effect_quantity: value });
                }}
                style={{ width: "100%" }}
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                {t("st.kt")}
              </label>
              <InputNumber
                min={10}
                max={100}
                value={Number(setting.effect_size)}
                onChange={(value) => {
                  setSetting({ ...setting, effect_size: value });
                }}
                defaultValue={20}
                style={{ width: "100%" }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mb-4">
        <h4 className="font-medium mb-2">{t("st.subiz")}</h4>
        <Switch
          checked={setting.is_used_tawk == "1"}
          onChange={(checked) =>
            setSetting({ ...setting, is_used_tawk: checked ? "1" : "0" })
          }
        />
        {setting.is_used_tawk == "1" && (
          <div className="mt-4 pl-4 border-l-2 border-gray-200">
            <label className="block text-sm mb-2">{t("st.idsubiz")}</label>
            <Input
              placeholder={t("st.nidsz")}
              value={setting.tawk_link}
              onChange={(e) =>
                setSetting({ ...setting, tawk_link: e.target.value })
              }
            />
          </div>
        )}
      </div>

      <div className="mb-4">
        <h4 className="font-medium mb-2">{t("st.zalo")}</h4>
        <Switch
          disabled={false}
          checked={setting.is_zalo == "1"}
          onChange={(checked) => {
            setSetting({ ...setting, is_zalo: checked ? "1" : "0" });
          }}
        />
        {setting.is_zalo == "1" && (
          <div className="mt-4 pl-4 border-l-2 border-gray-200">
            <label className="block text-sm mb-2">{t("st.ddZalo")}</label>
            <Input
              placeholder={t("st.nddZalo")}
              className="w-full"
              value={setting.link_zalo}
              onChange={(e) =>
                setSetting({ ...setting, link_zalo: e.target.value })
              }
            />

          </div>
        )}
      </div>

      <div className="mb-4">
        <h4 className="font-medium mb-2">{t("st.cothem")}</h4>
        <div className="mt-4 pl-4 border-l-2 border-gray-200">
          <ColorPicker defaultValue="#1677ff" value={setting.color_theme} onChange={(color) => setSetting({ ...setting, color_theme: color.toHexString() })} showText />
        </div>
      </div>

      {/* Thông tin cửa hàng */}
      <div className="mb-4">
        <h4 className="font-medium mb-2">{t("st.ttch")}</h4>
        <div className="mt-4 pl-4 border-l-2 border-gray-200">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("st.dchi")}</label>
            <Input
              placeholder={t("st.ndchi")}
              value={setting.address_store}
              onChange={(e) =>
                setSetting({ ...setting, address_store: e.target.value })
              }
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              {t("st.sdt")}
            </label>
            <Input
              placeholder={t("st.nsdt")}
              value={setting.phone_store}
              onChange={(e) =>
                setSetting({ ...setting, phone_store: e.target.value })
              }
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("st.email")}</label>
            <Input
              placeholder={t("st.nemail")}
              value={setting.email_store}
              onChange={(e) =>
                setSetting({ ...setting, email_store: e.target.value })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Setting;

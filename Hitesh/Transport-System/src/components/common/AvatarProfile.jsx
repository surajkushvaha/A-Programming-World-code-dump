import React, { useRef } from "react";
import { TieredMenu } from "primereact/tieredmenu";
import { Avatar } from "primereact/avatar";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { allApiWithHeaderToken } from "@api/api";

const AvatarProfile = ({ size, shape, userDetails }) => {
  const menu = useRef(null);
  const { t } = useTranslation("msg");
  const navigate = useNavigate();
  const items = [
    {
      label: t("logout"),
      icon: "ri-logout-circle-r-line",
      command: () => {
        navigate('/')
        localStorage.clear();
      },
    },
  ];

  return (
    <div className="card justify-content-center flex text-TextPrimaryColor">
      <div className="me-4 flex items-center">
        <div className="text-[0.8rem]">{userDetails?.firstName} {userDetails?.lastName}</div>
      </div>
      <Avatar
        image="https://primefaces.org/cdn/primereact/images/avatar/amyelsner.png"
        className="mr-2"
        size={size}
        shape={shape}
        onClick={(e) => menu.current.toggle(e)}
      />
      <TieredMenu
        model={items}
        popup
        ref={menu}
        breakpoint="767px"
        className="w-44 p-0 text-[0.8rem] bg-BgTertiaryColor"
      />
    </div>
  );
};

export default AvatarProfile;

import InputTextComponent from "@common/InputTextComponent";
import AvatarProfile from "@common/AvatarProfile";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const Topbar = () => {
  const { t } = useTranslation("msg");
  const userDetails = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  const eFormHandler=()=>{
    navigate('/e-form')
  }

  const reportHandler=()=>{
    navigate('reports')
  }

  const navigateToDashboard=()=>{
    navigate('/dashboard')
  }

  return (
    <div className="flex h-16 w-full items-center gap-4 bg-BgTertiaryColor px-5">
      <div className="text-TextPrimaryColor w-full flex">
        <div onClick={navigateToDashboard} className="hover:cursor-pointer">{t('transport_invoice_management_system')}</div>
        <div className="flex gap-10 ms-20">
          <div className="hover:cursor-pointer" onClick={eFormHandler}>< i class="ri-survey-line"></i> {t('e_form_master')}</div>
          <div className="hover:cursor-pointer" onClick={reportHandler}>< i class="ri-line-chart-fill"></i> {t('report')}
          </div>
        </div>
      </div>
      <div className="grid w-full grid-cols-12 gap-2">
        <div className="col-span-8 flex items-center">
        </div>
        <div className="col-span-4 flex justify-end text-TextPrimaryColor">
          <AvatarProfile shape="circle" userDetails={userDetails} />
        </div>
      </div>
    </div>
  );
};

export default Topbar;

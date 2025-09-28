// components
import { Topbar} from "@components";
import Stats from "@components/Report/Stats";
import ReportList from "@components/Report/ReportList";

// utils
import { Routes, Route } from "react-router-dom";

const DashboardPage = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-BgPrimaryColor">
      <div className="w-full">
        <Topbar/>
        <Routes>
          <Route path="/" element={<Stats />}/>
          <Route path="/reports" element={<ReportList />}/>
        </Routes>
      </div>
    </div>
  );
};

export default DashboardPage;

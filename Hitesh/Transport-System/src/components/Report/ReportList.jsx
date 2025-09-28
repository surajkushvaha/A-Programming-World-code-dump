// hooks
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// components
import DataTable from "@common/DataTable";
import ButtonComponent from "@common/ButtonComponent";
import Confirmbox from "@common/Confirmbox";
import { allApiWithHeaderToken } from "@api/api";

const dummyData = [
  {
    istpNo: "ISTP123456",
    nameOfTransporter: "ABC Logistics",
    transporterId: "TRANS7890",
    mobileNumberOfTransporter: "9876543210",
    transporterAddressDetails: "1234 Elm Street, Springfield, IL 62701",
    qtyTransported: "1000 tons",
    nameOfMineral: "Iron Ore",
    destinationDistrict: "Kanpur",
    distance: "250 km",
    transitPassGeneratedOnDate: "2024-08-01",
    transitPassValidUptoDate: "2024-08-10",
    loadingFromDistrict: "Jhansi",
    loadingFromState: "Madhya Pradesh",
    originTransitPassNo: "OTP987654",
    originTransitPassGenerationDate: "2024-07-30",
    entryDistrictOfUttarPradesh: "Agra",
    enteredDestinationDistrictInIstp: "Kanpur",
    travellingDuration: "5 hours",
    registerNumber: "UP32AB1234",
    diNumberOfDriver: "DIDR456789",
    typeOfVehicle: "Truck",
    nameOfDriver: "Ramesh Kumar",
    mobileNumberOfDriver: "9123456789"
}
]

const ReportList = () => {
  const navigate = useNavigate();
  const [isConfirm, setIsConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [pageNo, setPageNo] = useState("2");
  const [limit, setlimit] = useState("10");

  const [data, setData] = useState([]);

  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex">
        <ButtonComponent
          icon="ri-pencil-line"
          className="text-[1rem]"
          onClick={() => editReport(rowData)}
        />
        <ButtonComponent
          icon="ri-delete-bin-line"
          className="text-[1rem]"
          onClick={() => confirmDeleteReport(rowData)}
        />
        <ButtonComponent
          className="text-[0.8rem] bg-[#1f1f70] text-white px-6 py-2"
          label="Print"
          onClick={() => printReport(rowData)}
        />
      </div>
    );
  };

  const columns = [
    { header: "Actions", body: actionBodyTemplate },
    { field: "istpNo", header: "ISTP No." },
    { field: "nameOfTransporter", header:"Name Of Transporter" },
    { field: "transporterId", header: "Transporter Id" },
    { field: "mobileNo", header: "Mobile Number Of Transporter" },
    { header: "Transporter Details[Address]" , body: (item)=> <>{item?.addressDtlsResponseDto?.addressLine1 + " " + item?.addressDtlsResponseDto?.addressLine2}</>},
    { field: "qtyTransportedInCubicMtr", header: "QTY Transported in Cubic Meter" },
    { field: "nameOfMineral", header: "Name Of Mineral" },
    { field: "destinationDistrict", header: "Destination District" },
    { field: "distanceInKm", header:"Distance(Approx in K.M.)" },
    { field: "transitPassGeneratedOn", header:"Transit Pass Generated On" },
    { field: "transitPassValidOn", header:"Transit Pass Valid Upto" },
    { field: "loadingFromOriginDistrict", header: "Loading From(Origin District)" },
    { field: "loadingFromOriginState", header: "Loading From(Origin State)" },
    { field: "originTransitPassNo", header: "Origin Transit Pass No" },
    { field: "originTransitPassGeneratedDate", header: "Origin Transit Pass Generation Date" },
    { field: "entryDistrictOfUttarPradesh", header: "Entry District of Uttar Pradesh" },
    { field: "enteredDestinationDistrictInIstp", header: "Entered Destination District in ISTP" },
    { field: "travellingDuration", header: "Travelling Duration" },
    { header: "Register Number", body: (item)=> <>{item?.vehicleDtlsResponseDto?.registeredNo}</>},
    { header: "Dl Number of Driver", body: (item)=> <>{item?.vehicleDtlsResponseDto?.driverLicenseNo}</> },
    { header: "Type of Vehicle", body: (item)=> <>{item?.vehicleDtlsResponseDto?.typeOfVehicle}</> },
    { header: "Name of driver", body: (item)=> <>{item?.vehicleDtlsResponseDto?.nameOfDriver}</> },
    { header: "Mobile Number Of Driver", body: (item)=> <>{item?.vehicleDtlsResponseDto?.mobileNoOfDriver}</> }
  ];

  const editReport = (item) => {
    navigate(`/edit-report/${item?.transportDtlsId}`);
  };

  const confirmDeleteReport = (item) => {
    setIsConfirm(!isConfirm);
    setDeleteId(item?.transportDtlsId);
  };

  const printReport = (item) =>{
    navigate(`/view-report/${item?.transportDtlsId}`);
  }

  const closeDialogbox = () => {
    setDeleteId(null);
    setIsConfirm(!isConfirm);
  };

  const confirmDialogbox = () => {
    setIsConfirm(!isConfirm);
    allApiWithHeaderToken(`deleteTransportDtlsById`, {id: deleteId} , "post")
      .then((response) => {
        console.log("R",response)
        fetchCompanyList();
      })
      .catch((err) => {
        console.log("err", err);
      });
  };

  const fetchCompanyList = () => {
    let body = {
      pageNo : pageNo,
      limit : limit,
      searchtext : ""
    }
    // To get all users stored in json
    allApiWithHeaderToken("getAllTransportDtls", body, "post")
      .then((response) => {
        if(response?.data?.status === "SUCCESS"){
          setData(response?.data?.data);
        }
      })
      .catch((err) => {
        console.log("err", err);
      });
  };

  useEffect(() => {
    fetchCompanyList();
  }, []);

  return (
    <div className="text-TextPrimaryColor p-8">
      <Confirmbox
        isConfirm={isConfirm}
        closeDialogbox={closeDialogbox}
        confirmDialogbox={confirmDialogbox}
      />
      <div className="mt-4 flex justify-end bg-BgSecondaryColor border rounded border-BorderColor p-2">
        FIlters
      </div>
      <div className="mt-4">
        <DataTable
          className="bg-BgPrimaryColor border rounded border-BorderColor"
          columns={columns}
          data={data}
          showGridlines={true}
        />
      </div>
    </div>
  );
};

export default ReportList;

// components
import ButtonComponent from "@common/ButtonComponent";
import InputTextComponent from "@common/InputTextComponent";
import { allApiWithHeaderToken } from "@api/api";

// external libraries
import { useFormik } from "formik";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

const EForm = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({});
  const { id } = useParams();

  useEffect(()=>{
     if(id){
            allApiWithHeaderToken(`getTransportDtlsById`, {id : id}, "post" )
            .then((response) => {
            if(response){
              let value = response?.data?.data;
              let body = {
                        istp_no : value?.istpNo,
                        name_of_transporter : value?.nameOfTransporter,
                        transporter_id : value?.transporterId,
                        mobile_number_of_transporter : value?.mobileNo,
                        qty_transported : value?.qtyTransportedInCubicMtr,
                        name_of_mineral  : value?.nameOfMineral,
                        destination_district  : value?.destinationDistrict,
                        distanceInKm : value?.distanceInKm,
                        transit_pass_generated_on_date : value?.transitPassGeneratedOn.split(" ")[0],
                        transit_pass_valid_on_date : value?.transitPassValidOn.split(" ")[0],
                        transit_pass_valid_upto_date: value?.transitPassValidUpto.split(" ")[0],
                        loading_from_district : value?.loadingFromOriginDistrict,
                        travelling_duration : value?.travellingDuration,
                        loading_from_state : value?.loadingFromOriginState,
                        origin_transit_pass_no : value?.originTransitPassNo,
                        origin_transit_pass_generation_date : value?.originTransitPassGeneratedDate.split(" ")[0],
                        entry_district_of_uttar_pradesh : value?.entryDistrictOfUttarPradesh,
                        entered_destination_district_in_istp : value?.enteredDestinationDistrictInIstp,
                        addressLine1 : value?.addressDtlsResponseDto?.addressLine1,
                        addressLine2 : value?.addressDtlsResponseDto?.addressLine2,
                        addressLine3 : value?.addressDtlsResponseDto?.addressLine3,
                        landmark : value?.addressDtlsResponseDto?.landmark,
                        city : value?.addressDtlsResponseDto?.city,
                        stateName : value?.addressDtlsResponseDto?.stateName,
                        pinCode : value?.addressDtlsResponseDto?.pinCode,
                        country : value?.addressDtlsResponseDto?.country,
                        register_number  : value?.vehicleDtlsResponseDto?.registeredNo,
                        di_number_of_driver : value?.vehicleDtlsResponseDto?.driverLicenseNo,
                        type_of_vehicle  : value?.vehicleDtlsResponseDto?.typeOfVehicle,
                        name_of_driver : value?.vehicleDtlsResponseDto?.nameOfDriver,
                        mobile_number_of_driver : value?.vehicleDtlsResponseDto?.mobileNoOfDriver,
                        transportDtlsId : value?.transportDtlsId
                    }

                        console.log(body,response.data)

                setData(body)
            }
            })
            .catch((err) => {
            console.log("err", err);
            });
        };
  },[])

  const onHandleSubmit = async (value) => {
    if (id) {
      // Update
      updateCompany(value);
    } else {
      // Create
      createCompany(value);
    }
  };

  const createCompany = (value) => {
    let body = {
        istpNo : value?.istp_no,
        nameOfTransporter : value?.name_of_transporter,
        transporterId : value?.transporter_id,
        mobileNo : value?.mobile_number_of_transporter,
        qtyTransportedInCubicMtr : value?.qty_transported,
        nameOfMineral : value?.name_of_mineral,
        destinationDistrict : value?.destination_district,
        distanceInKm : value?.distanceInKm,
        transitPassGeneratedOn : value?.transit_pass_generated_on_date,
        transitPassValidOn : value?.transit_pass_valid_on_date,
        transitPassValidUpto: value?.transit_pass_valid_upto_date,
        loadingFromOriginDistrict : value?.loading_from_district,
        travellingDuration: value?.travelling_duration,
        loadingFromOriginState : value?.loading_from_state,
        originTransitPassNo : value?.origin_transit_pass_no,
        originTransitPassGeneratedDate : value?.origin_transit_pass_generation_date,
        entryDistrictOfUttarPradesh : value?.entry_district_of_uttar_pradesh,
        enteredDestinationDistrictInIstp : value?.entered_destination_district_in_istp,
        addressDtlsRequestDto : {
            addressLine1 : value?.addressLine1,
            addressLine2 : value?.addressLine2,
            addressLine3 : value?.addressLine3,
            landmark : value?.landmark,
            city : value?.city,
            stateName : value?.stateName,
            pinCode : value?.pinCode,
            country : value?.country
        },
        vehicleDtlsRequestDto : {
            registeredNo : value?.register_number,
            driverLicenseNo : value?.di_number_of_driver,
            typeOfVehicle : value?.type_of_vehicle,
            nameOfDriver : value?.name_of_driver,
            mobileNoOfDriver : value?.mobile_number_of_driver
        }
    }
    allApiWithHeaderToken("createTransportReportData", body, "post")
      .then((res) => {
        console.log("R",res)
        navigate("/dashboard");
      })
      .catch((err) => {
        console.log("err", err);
      });
  };

  const updateCompany = (value) => {
    let body = {
        transportDtlsId : value?.transportDtlsId,
        istpNo : value?.istp_no,
        nameOfTransporter : value?.name_of_transporter,
        transporterId : value?.transporter_id,
        mobileNo : value?.mobile_number_of_transporter,
        qtyTransportedInCubicMtr : value?.qty_transported,
        nameOfMineral : value?.name_of_mineral,
        destinationDistrict : value?.destination_district,
        distanceInKm : value?.distanceInKm,
        transitPassGeneratedOn : value?.transit_pass_generated_on_date,
        transitPassValidOn : value?.transit_pass_valid_on_date,
        transitPassValidUpto: value?.transit_pass_valid_upto_date,
        loadingFromOriginDistrict : value?.loading_from_district,
        travellingDuration: value?.travelling_duration,
        loadingFromOriginState : value?.loading_from_state,
        originTransitPassNo : value?.origin_transit_pass_no,
        originTransitPassGeneratedDate : value?.origin_transit_pass_generation_date,
        entryDistrictOfUttarPradesh : value?.entry_district_of_uttar_pradesh,
        enteredDestinationDistrictInIstp : value?.entered_destination_district_in_istp,
        addressDtlsRequestDto : {
            addressLine1 : value?.addressLine1,
            addressLine2 : value?.addressLine2,
            addressLine3 : value?.addressLine3,
            landmark : value?.landmark,
            city : value?.city,
            stateName : value?.stateName,
            pinCode : value?.pinCode,
            country : value?.country
        },
        vehicleDtlsRequestDto : {
            registeredNo : value?.register_number,
            driverLicenseNo : value?.di_number_of_driver,
            typeOfVehicle : value?.type_of_vehicle,
            nameOfDriver : value?.name_of_driver,
            mobileNoOfDriver : value?.mobile_number_of_driver
        }
    }
    allApiWithHeaderToken(`updateTransportReportData`, body, "post")
      .then(() => {
        navigate("/dashboard");
      })
      .catch((err) => {
        console.log("err", err);
      });
  };

  const handleBack = () => {
    navigate("/dashboard");
  };

  const handleReset = () => {
    
  };

  const formik = useFormik({
    initialValues: data,
    onSubmit: onHandleSubmit,
    enableReinitialize: true,
    validateOnBlur: true,
  });

  const { values, handleSubmit, handleChange } = formik;

  return (
    <div className="h-screen bg-BgPrimaryColor">
      <div className="my-auto grid h-fit w-full grid-cols-6 gap-4 bg-BgSecondaryColor p-8">
        <div className="col-span-6 font-[700]">
             BASIC DETAILS
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.istp_no}
            onChange={handleChange}
            type="text"
            placeholder="ISTP No."
            name="istp_no"
            isLabel={true}
            className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.name_of_transporter}
            onChange={handleChange}
            type="text"
            placeholder="Name Of Transporter"
            name="name_of_transporter"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.transporter_id}
            onChange={handleChange}
            type="text"
            placeholder="Transporter Id"
            name="transporter_id"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.mobile_number_of_transporter}
            onChange={handleChange}
            type="text"
            placeholder="Mobile Number Of Transporter"
            name="mobile_number_of_transporter"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.transporter_address_details}
            onChange={handleChange}
            type="text"
            placeholder="Transporter Details[Address]"
            name="transporter_address_details"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.qty_transported}
            onChange={handleChange}
            type="text"
            placeholder="QTY Transported in Cubic Meter"
            name="qty_transported"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.name_of_mineral}
            onChange={handleChange}
            type="text"
            placeholder="Name Of Mineral"
            name="name_of_mineral"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.destination_district}
            onChange={handleChange}
            type="text"
            placeholder="Destination District"
            name="destination_district"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.distanceInKm}
            onChange={handleChange}
            type="text"
            placeholder="Distance(Approx in K.M.)"
            name="distanceInKm"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.transit_pass_generated_on_date}
            onChange={handleChange}
            type="date"
            placeholder="Transit Pass Generated On"
            name="transit_pass_generated_on_date"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.transit_pass_valid_upto_date}
            onChange={handleChange}
            type="date"
            placeholder="Transit Pass Valid Upto"
            name="transit_pass_valid_upto_date"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.transit_pass_valid_on_date}
            onChange={handleChange}
            type="date"
            placeholder="Transit Pass Valid On"
            name="transit_pass_valid_on_date"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.loading_from_district}
            onChange={handleChange}
            type="text"
            placeholder="Loading From(Origin District)"
            name="loading_from_district"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.loading_from_state}
            onChange={handleChange}
            type="text"
            placeholder="Loading From(Origin State)"
            name="loading_from_state"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.origin_transit_pass_no}
            onChange={handleChange}
            type="text"
            placeholder="Origin Transit Pass No"
            name="origin_transit_pass_no"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.origin_transit_pass_generation_date}
            onChange={handleChange}
            type="date"
            placeholder="Origin Transit Pass Generation Date"
            name="origin_transit_pass_generation_date"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.entry_district_of_uttar_pradesh}
            onChange={handleChange}
            type="text"
            placeholder="Entry District of Uttar Pradesh"
            name="entry_district_of_uttar_pradesh"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.entered_destination_district_in_istp}
            onChange={handleChange}
            type="text"
            placeholder="Entered Destination District in ISTP"
            name="entered_destination_district_in_istp"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.travelling_duration}
            onChange={handleChange}
            type="text"
            placeholder="Travelling Duration"
            name="travelling_duration"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.addressLine1}
            onChange={handleChange}
            type="text"
            placeholder="Address Line 1"
            name="addressLine1"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.addressLine2}
            onChange={handleChange}
            type="text"
            placeholder="Address Line 2"
            name="addressLine2"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.addressLine3}
            onChange={handleChange}
            type="text"
            placeholder="Address Line 3"
            name="addressLine3"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.landmark}
            onChange={handleChange}
            type="text"
            placeholder="Landmark"
            name="landmark"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.city}
            onChange={handleChange}
            type="text"
            placeholder="City"
            name="city"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.stateName}
            onChange={handleChange}
            type="text"
            placeholder="State"
            name="stateName"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.pinCode}
            onChange={handleChange}
            type="text"
            placeholder="PinCode"
            name="pinCode"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.country}
            onChange={handleChange}
            type="text"
            placeholder="Country"
            name="country"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
      </div>
      <div className="my-auto grid h-fit w-full grid-cols-6 gap-4 bg-BgSecondaryColor p-8">
        <div className="col-span-6 font-[700]">
              Details of Registered Vehicle
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.register_number}
            onChange={handleChange}
            type="text"
            placeholder="Register Number"
            name="register_number"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.di_number_of_driver}
            onChange={handleChange}
            type="text"
            placeholder="Dl Number of Driver"
            name="di_number_of_driver"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.type_of_vehicle}
            onChange={handleChange}
            type="text"
            placeholder="Type of Vehicle"
            name="type_of_vehicle"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.name_of_driver}
            onChange={handleChange}
            type="text"
            placeholder="Name of driver"
            name="name_of_driver"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
        <div className="col-span-2">
          <InputTextComponent
            value={values?.mobile_number_of_driver}
            onChange={handleChange}
            type="text"
            placeholder="Mobile Number Of Driver"
            name="mobile_number_of_driver"
            isLabel={true}
            className="col-span-2 w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
          />
        </div>
      </div>
      <div className="mt-4 pb-8 flex justify-center gap-4">
          <ButtonComponent
            onClick={() => handleBack()}
            type="button"
            label="Back"
            className="rounded bg-[#1f1f70] px-6 py-2 text-[12px] text-white"
            icon="pi pi-arrow-right"
            iconPos="right"
          />
           <ButtonComponent
            onClick={() => handleReset()}
            type="button"
            label="Reset"
            className="rounded bg-[#1f1f70] px-6 py-2 text-[12px] text-white"
            icon="pi pi-arrow-right"
            iconPos="right"
          />
          <ButtonComponent
            onClick={() => handleSubmit()}
            type="submit"
            label="Submit"
            className="rounded bg-[#1f1f70] px-6 py-2 text-[12px] text-white"
            icon="pi pi-arrow-right"
            iconPos="right"
          />
        </div>
    </div>
  );
};

export default EForm;

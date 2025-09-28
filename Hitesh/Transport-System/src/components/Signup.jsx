// hooks
import { useRef, useState } from "react";

// components
import ButtonComponent from "@common/ButtonComponent";
import InputTextComponent from "@common/InputTextComponent";
import { allApi } from "@api/api";

// external libraries
import * as yup from "yup";
import { useFormik } from "formik";
import { Toast } from "primereact/toast";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const data = {
  firstname: "",
  lastname: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const Signup = () => {
  const toast = useRef(null);
  const { t } = useTranslation("msg");
  const [overallUser, setOverallUser] = useState([]);
  const [checked, setChecked] = useState(false);
  const navigate = useNavigate();

  const validationSchema = yup.object().shape({
    username: yup.string().required("User name is required"),
    firstname: yup.string().required("First name is required"),
    lastname: yup.string().required("Last name is required"),
    email: yup
      .string()
      .email("Please enter valid email")
      .required("Email is required"),
    password: yup
      .string()
      .min(6, "Please enter password more then 6 characters")
      .max(20, "Please enter password less then 20 characters")
      .required("Password is required"),
    confirmPassword: yup
      .string()
      .min(6, "Please enter password more then 6 characters")
      .max(20, "Please enter password less then 20 characters")
      .required("Confirm password is required")
      .oneOf(
        [yup.ref("password")],
        "Confirm password and new password should be same",
      ),
  });

  const onHandleSubmit = async (value) => {
    let body = {
    userName : value?.username,
    password : value?.password,
    email : value?.email,
    firstName : value?.firstname,
    lastName : value?.lastname,
    confirmPassword : value?.password,
    role : "ADMIN",
    keepMeLoggedIn : "Y"
    }
    // To get all users stored in json
    await allApi("userRegistration", body , "post")
      .then((response) => {
        if(response?.status === 200 && response?.data?.status !== "FAILURE"){
          navigate('/');
          toast.current.show({
            severity: "success",
            summary: "Success",
            detail: response?.data?.statusMessage,
            life: 2000,
          });
        }
        else{
          toast.current.show({
            severity: "error",
            summary: "Error",
            detail: response?.data?.statusMessage,
            life: 3000,
          });
        }
      })
      .catch((err) => {});
  };

  const formik = useFormik({
    initialValues: data,
    onSubmit: onHandleSubmit,
    validationSchema: validationSchema,
    enableReinitialize: true,
    validateOnBlur: true,
  });
  const { values, errors, handleSubmit, handleChange, touched } =
    formik;

  return (
    <div className="my-16 flex justify-center">
      <div className="w-1/4 border px-5 max-lg:px-10 max-md:px-5">
        <Toast ref={toast} position="top-right" />
        <div className="my-2 text-center text-[1.5rem] font-[600] tracking-wide max-xl:text-center max-lg:text-[1.4em] max-sm:text-[1rem]">
          {t("signup")}
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <div>
            <InputTextComponent
              value={values?.username}
              onChange={handleChange}
              type="text"
              placeholder="Username"
              name="username"
              error={errors?.username}
              touched={touched?.username}
              className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
            />
          </div>
          <div>
            <InputTextComponent
              value={values?.firstname}
              onChange={handleChange}
              type="text"
              placeholder="Firstname"
              name="firstname"
              error={errors?.firstname}
              touched={touched?.firstname}
              className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
            />
          </div>
          <div>
            <InputTextComponent
              value={values?.lastname}
              onChange={handleChange}
              type="text"
              placeholder="Lastname"
              name="lastname"
              error={errors?.lastname}
              touched={touched?.lastname}
              className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
            />
          </div>
          <div>
            <InputTextComponent
              value={values?.email}
              onChange={handleChange}
              type="email"
              placeholder="Email"
              name="email"
              error={errors?.email}
              touched={touched?.email}
              className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
            />
          </div>
          <div>
            <InputTextComponent
              value={values?.password}
              onChange={handleChange}
              type="password"
              placeholder="Password"
              name="password"
              error={errors?.password}
              touched={touched?.password}
              className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
            />
          </div>
          <div>
            <InputTextComponent
              value={values?.confirmPassword}
              onChange={handleChange}
              type="password"
              placeholder="Confirm password"
              name="confirmPassword"
              error={errors?.confirmPassword}
              touched={touched?.confirmPassword}
              className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
            />
          </div>
        </div>
        <div className="mt-2 flex items-center justify-start">
          <div>
            <input
              type="checkbox"
              onChange={() => {
                setChecked(!checked);
              }}
            />
          </div>
          <div className="ms-2 text-[0.8rem]">{t("terms_&_condition")}</div>
        </div>
        <div className="mt-6">
          <ButtonComponent
            disabled={!checked}
            onClick={() => handleSubmit()}
            type="submit"
            label={"Sign Up"}
            className="w-full rounded bg-BgTertiaryColor px-6 py-2 text-[12px] text-white"
          />
        </div>
        <div className="mb-4 mt-2 text-center text-[0.8rem]">
            Already have an account?
          <span className="ps-2 font-[500] text-BgTertiaryColor underline">
            <Link to="/">Sign In</Link>
          </span>
        </div>
      </div>
    </div>
  );
};
export default Signup;

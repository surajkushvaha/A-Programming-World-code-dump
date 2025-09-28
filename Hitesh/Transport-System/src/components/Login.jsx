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
  username: "",
  password: "",
};

const Login = () => {
  const toast = useRef(null);
  const [checked, setChecked] = useState(false);
  const navigate = useNavigate();

  const validationSchema = yup.object().shape({
    username: yup
      .string()
      .required("Username is required"),
    password: yup
      .string()
      .min(6, "Please enter password more then 6 characters")
      .max(20, "Please enter password less then 20 characters")
      .required("Password is required")
  });

  const onHandleSubmit = async (value) => {
    let body = {
      userName: value?.username,
      password: value?.password
    }

    // To Handle Normal submit
    allApi(`login`, body, "post")
    .then((response) => {
      console.log("200",response)
      if(response?.data?.status === "SUCCESS"){
        let data = {
          firstName: response?.data?.data?.firstName,
          lastName: response?.data?.data?.lastName
        }
        let jwtToken = response?.data?.data?.authoriztion;
        localStorage.setItem("user", JSON.stringify(data));
        localStorage.setItem("token", jwtToken);
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: "You have been successfully login",
          life: 1000
        });
      }
      else{
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: response?.data?.statusMessage,
          life: 1000
        });
      }
    })
    .catch((err) => {
      console.log("err", err);
    });
  };

  const formik = useFormik({
    initialValues: data,
    onSubmit: onHandleSubmit,
    validationSchema: validationSchema,
    enableReinitialize: true,
    validateOnBlur: true,
  });

  const { values, errors, handleSubmit, handleChange, touched } = formik;

  return (
    <div className="flex items-center h-screen">
      <div className="flex justify-center w-full">
            <div className="w-1/4 border px-5 py-5 max-lg:px-10 max-md:px-5">
              <Toast ref={toast} position="top-right" onHide={()=>{ navigate('/dashboard') }}/>
              <div className="text-center text-[1.5rem] font-[600] tracking-wide max-lg:text-[1.4em] max-sm:text-[1rem]">
                Log In
              </div>
              <div className="mt-2 flex flex-col gap-2">
                <InputTextComponent
                  value={values?.username}
                  onChange={handleChange}
                  type="username"
                  placeholder="Username"
                  name="username"
                  error={errors?.username}
                  touched={touched?.username}
                  className="w-full rounded border-[1px] border-[#ddd] px-[1rem] py-[8px] text-[11px] focus:outline-none"
                />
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
              <div className="mt-2 flex items-center justify-between">
                <div className="flex gap-2">
                  <div>
                    <input
                      type="checkbox"
                      onChange={() => {
                        setChecked(!checked);
                      }}
                    />
                  </div>
                  <div className="text-[0.8rem]">Keep me logged in.</div>
                </div>
              </div>
              <div className="mt-4">
                <ButtonComponent
                  onClick={() => handleSubmit()}
                  type="submit"
                  label="Log In"
                  className="w-full rounded bg-BgTertiaryColor px-6 py-2 text-[12px] text-white"
                  icon="pi pi-arrow-right"
                  iconPos="right"
                />
              </div>
              <div className="mt-2 text-center text-[0.8rem]">
                {" "}
                Don't have an account ?
                <span className="ps-2 font-[500] text-BgTertiaryColor underline">
                  <Link to="/signup">Signup</Link>
                </span>
              </div>
            </div>
      </div>
    </div>
  );
};

export default Login;

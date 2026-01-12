"use client";

import Login from "@/components/Login/Login";
import React from "react";
// import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";

const page = () => {
  return (
    <>
      {/* <GoogleReCaptchaProvider
        reCaptchaKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
        scriptProps={{
          defer: true,
          appendTo: "head",
        }}
      > */}
      <Login />
      {/* </GoogleReCaptchaProvider> */}
    </>
  );
};

export default page;

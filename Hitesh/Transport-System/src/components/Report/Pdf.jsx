import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { allApiWithHeaderToken } from "@api/api";


const Pdf = () => {
   const { id } = useParams();
   const [reportDetails, setReportDetails] = useState({});

   const currentDate = new Date();
   const formattedDate = currentDate.toLocaleString('en-IN', {
      month: 'numeric',
      day: 'numeric',
      year: '2-digit',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
   });

   useEffect(()=>{
       if(id){
        allApiWithHeaderToken(`getTransportDtlsById`, {id : id}, "post" )
        .then((response) => {
          if(response){
            setReportDetails(response?.data?.data)
          }
        })
        .catch((err) => {
          console.log("err", err);
        });
       } 
     },[])

   const htmlDom = `<!DOCTYPE  html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
   <html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en">
   <head>
      <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
      <title>6982d0f5-ab39-41aa-9cd3-8a73aff0f9df</title>
      <style type="text/css"> * {margin:0; padding:0; text-indent:0; }
         p { color: black; font-family:Arial, sans-serif; font-style: normal; font-weight: normal; text-decoration: none; font-size: 8pt; margin:0pt; }
         .s1 { color: #D0CDCD; font-family:"Times New Roman", serif; font-style: normal; font-weight: bold; text-decoration: none; font-size: 12.5pt; }
         .s2 { color: #252525; font-family:"Times New Roman", serif; font-style: normal; font-weight: bold; text-decoration: none; font-size: 19pt; }
         .s3 { color: #252525; font-family:"Times New Roman", serif; font-style: normal; font-weight: bold; text-decoration: none; font-size: 14.5pt; }
         .s4 { color: #FFF; font-family:"Times New Roman", serif; font-style: normal; font-weight: bold; text-decoration: none; font-size: 14.5pt; }
         .s5 { color: #252525; font-family:"Times New Roman", serif; font-style: normal; font-weight: normal; text-decoration: none; font-size: 12.5pt; }
         .s6 { color: #FFF; font-family:Verdana, sans-serif; font-style: normal; font-weight: bold; text-decoration: none; font-size: 12.5pt; }
         .s7 { color: #252525; font-family:"Times New Roman", serif; font-style: normal; font-weight: normal; text-decoration: none; font-size: 17pt; }
         table, tbody {vertical-align: top; overflow: visible; }
         td{
            padding:2pt;
         }
         @media print {
            button { display: none; }
         }
      </style>
   </head>
   <body>
      <p style="padding-top: 3pt;padding-left: 5pt;text-indent: 0pt;text-align: left;">${formattedDate.toUpperCase()} UP Mining</p>
      <p style="text-indent: 0pt;text-align: left;"><br/></p>
      <table style="width:100%;border-collapse:collapse" cellspacing="0">
         <tr style="height:135pt">
            <td style="width:538pt;border-top-style:solid;border-top-width:1pt;border-top-color:#C2B9B9;border-left-style:solid;border-left-width:1pt;border-left-color:#800000;border-right-style:solid;border-right-width:1pt;border-right-color:#800000" colspan="6" bgcolor="#F6F5ED">
               <p style="text-indent: 0pt;text-align: left;"><br/></p>
               <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                  <div style="width: 100%">
                     <p style="text-indent: 0pt;text-align: left;"><br/></p>
                     <p style="padding-left: 20pt;text-indent: 0pt;line-height: 1pt;text-align: left;"/>
                     <p class="s2" style="padding-left: 5pt;text-indent: 0pt;text-align: center;">Transit Pass</p>
                     <p class="s3" style="padding-top: 15pt;padding-left: 5pt;padding-right: 4pt;text-indent: 0pt;text-align: center;">Form Inter-State Transit Pass</p>
                  </div>
               </div>
            </td>
         </tr>
         <tr>
            <td style="width:100%;border:1pt solid #C2B9B9" colspan="5" bgcolor="#C2B9B9">
               <p class="s4" style="padding-top: 1pt;padding-left: 9pt;text-indent: 0pt;text-align: center; color:black">Transporter Details &amp; Mineral QTY to be Transported</p>
            </td>
         </tr>
         <tr>
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 6pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">1. ISTP No.</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 6pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails.istpNo}</p>
            </td>
            <td style="width:153pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">2. Name Of Transporter:</p>
            </td>
            <td colspan="5" style="width:90pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 6pt;padding-left: 10pt;text-indent: 0pt;text-align: left;">${reportDetails.nameOfTransporter}</p>
            </td>
         </tr>
         <tr >
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">3. Transporter Id:</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails.transporterId}</p>
            </td>
            <td style="width:133pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">4. Mobile Number Of Transporter:</p>
            </td>
            <td colspan="5" style="width:110pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 10pt;text-indent: 0pt;text-align: left;">${reportDetails.mobileNo}</p>
            </td>
         </tr>
         <tr >
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">5. Transporter Details [Address]:</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">
               ${reportDetails?.addressDtlsResponseDto?.addressLine1},
               ${reportDetails?.addressDtlsResponseDto?.addressLine2},
               ${reportDetails?.addressDtlsResponseDto?.addressLine3},
               ${reportDetails?.addressDtlsResponseDto?.landmark},
               ${reportDetails?.addressDtlsResponseDto?.city},
               ${reportDetails?.addressDtlsResponseDto?.pinCode},
               ${reportDetails?.addressDtlsResponseDto?.stateName},
               ${reportDetails?.addressDtlsResponseDto?.country},
               </p>
            </td>
            <td style="width:133pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">6. QTY Transported in Cubic Meter:</p>
            </td>
            <td colspan="5" style="width:110pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 10pt;text-indent: 0pt;text-align: left;">${reportDetails?.qtyTransportedInCubicMtr} m<sup>3</sup></p>
            </td>
         </tr>
         <tr >
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">7. Name Of Mineral:</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.nameOfMineral?.toUpperCase()}</p>
            </td>
            <td style="width:133pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">8. Destination District :</p>
            </td>
            <td colspan="5" style="width:110pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 10pt;text-indent: 0pt;line-height: 14pt;text-align: left;">${reportDetails?.destinationDistrict?.toUpperCase()}</p>
            </td>
         </tr>
         <tr >
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">9. Distance(Approx in K.M.):</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.distanceInKm}</p>
            </td>
            <td style="width:133pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">10. Traveling Duration:</p>
            </td>
            <td colspan="5" style="width:110pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 10pt;text-indent: 0pt;line-height: 14pt;text-align: left;">${reportDetails?.travellingDuration || "N/A"}</p>
            </td>
         </tr>
         <tr >
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">11. Transit Pass Generated On:</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">${reportDetails?.transitPassGeneratedOn}</p>
            </td>
            <td style="width:133pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">12. Transit Pass Valid Upto:</p>
            </td>
            <td colspan="5" style="width:110pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 10pt;text-indent: 0pt;line-height: 14pt;text-align: left;">${reportDetails?.transitPassValidUpto}</p>
            </td>
         </tr>
         <tr >
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;padding-right: 5pt;text-indent: 0pt;text-align: left;">13. Loading From(Origin District):</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.loadingFromOriginDistrict}</p>
            </td>
            <td style="width:133pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">14. Loading From(Origin State):</p>
            </td>
            <td colspan="5" style="width:110pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 10pt;text-indent: 0pt;text-align: left;">${reportDetails?.loadingFromOriginState?.toUpperCase()}</p>
            </td>
         </tr>
         <tr >
            <td style="width:141pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">15. Origin Transit Pass No :</p>
            </td>
            <td style="width:134pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.originTransitPassNo}</p>
            </td>
            <td style="width:133pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">16. Origin Transit Pass Generation Date :</p>
            </td>
            <td colspan="5" style="width:110pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 10pt;text-indent: 0pt;text-align: left;">${reportDetails?.originTransitPassGeneratedDate}</p>
            </td>
         </tr>
         <tr>
            <td style="width:141pt;border:1pt solid #C2B9B9" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 7pt;padding-left: 11pt;padding-right: 5pt;text-indent: 0pt;text-align: left;">17. Entry District of Uttar Pradesh</p>
            </td>
            <td style="width:134pt;border:1pt solid #C2B9B9" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.entryDistrictOfUttarPradesh?.toUpperCase()}</p>
            </td>
            <td style="width:133pt;border:1pt solid #C2B9B9" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;line-height: 14pt;text-align: left;">18. Entered Destination District in ISTP</p>
            </td>
            <td colspan="5" style="width:110pt;border:1pt solid #C2B9B9" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 10pt;text-indent: 0pt;text-align: left;">${reportDetails?.enteredDestinationDistrictInIstp?.toUpperCase()}</p>
            </td>
         </tr>
         <tr>
            <td style="width:519pt;border: 1pt solid #C2B9B9" colspan="6" bgcolor="#C2B9B9">
               <p class="s6" style="padding-top: 2pt;text-indent: 0pt;text-align: center;">Details Of Vehicke</p>
            </td>
         
         </tr>
         <tr>

            <td style="width:100pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">1. Vehicle Number :</p>
            </td>
            <td style="width:82pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.vehicleDtlsResponseDto?.registeredNo}</p>
            </td>
            <td style="width:169pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">2. Type Of Vehicle:</p>
            </td>
            <td style="width:100pt;border: 1pt solid #C2B9B9;" colspan="2" bgcolor="#F6F5ED">
               <p class="s5" style="padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.vehicleDtlsResponseDto?.typeOfVehicle}</p>
            </td>
         
         </tr>
         <tr>
            <td style="width:167pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 2pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">3. Name Of Driver :</p>
            </td>
            <td style="width:82pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 2pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.vehicleDtlsResponseDto?.nameOfDriver}</p>
            </td>
            <td style="width:169pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 2pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">4. Mobile Number Of Driver:</p>
            </td>
            <td style="width:100pt;border: 1pt solid #C2B9B9;" colspan="2" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 2pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.vehicleDtlsResponseDto?.mobileNoOfDriver}</p>
            </td>
         </tr>
         <tr>
            <td style="width:167pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 2pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">5. DL Number Of Driver:</p>
            </td>
            <td style="width:82pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED">
               <p class="s5" style="padding-top: 2pt;padding-left: 11pt;text-indent: 0pt;text-align: left;">${reportDetails?.vehicleDtlsResponseDto?.driverLicenseNo}</p>
            </td>
            <td style="width:82pt;border: 1pt solid #C2B9B9;" bgcolor="#F6F5ED" colspan="2">
               <p class="s5" style="padding-top: 2pt;padding-left: 11pt;text-indent: 0pt;text-align: left;"><br/></p>
            </td>
         </tr>
         <tr style="height:52pt">
            <td style="width:538pt;border-top-style:solid;border-top-width:1pt;border-top-color:#C2B9B9" colspan="6" bgcolor="#F6F5ED">
               <p class="s7" style="padding-top: 9pt;text-indent: 0pt;text-align: center; font-size: 12px;">This ISTP is valid upto 09-06-2023 23:14:00</p>
            </td>
         </tr>
      </table>
   </body>
   </html>`;

  return (
   <div className='p-[20px]' dangerouslySetInnerHTML={{__html: htmlDom}}></div>
  )
}

export default Pdf
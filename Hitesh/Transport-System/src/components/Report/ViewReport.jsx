import React, { useState, useEffect } from 'react'; 
import { QRCodeSVG } from 'qrcode.react';
import { useParams } from 'react-router';
import { allApiWithHeaderToken } from "@api/api";
import Logo from './logo.jpg';

const formatDateaAndTime = (date) => {
    const d = new Date(date);
    const format =  d.toLocaleString('en-IN', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    });
    return format.replace(/,/g, ' ').replace(/\//g, '-');
}
const ViewReport = () => {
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
    const [captcha, setCaptcha] = useState("");

    useEffect(()=>{
        console.log("id",id)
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
        };
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        let code = '';
        for (let i = 0; i < 5; i++) {
            const randomIndex = Math.floor(Math.random() *( i===3 ? numbers.length : characters.length));
            code += i===3 ? numbers[randomIndex] : characters[randomIndex];
        };
        setCaptcha(code)
    },[]);

  return (
    <div>
            <p style={{paddingTop: "3pt", paddingLeft: "5pt", textIndent: "0pt", textAlign: "left"}}>{formattedDate}<span style={{paddingLeft:"36%"}}>UP Mining</span></p>
            <table style={{ marginLeft:"8.375pt", width:"98%", borderColor:"#800000", borderWidth:"1px", marginRight:"8.375pt", borderSpacing: '3px', borderCollapse: 'separate'}} className="reportTable">
                <tr>
                    <td style={{width:"538pt", border: "none"}} colSpan="7" bgcolor="#F6F5ED">
                    <div style={{display: "flex",  justifyContent: "space-between",  alignItems: "end",  width: "100%" }}>
                        <div style={{width: "2%", backgroundColor: "#242d31", color: '#fff'}}></div>
                        <div style={{width: "83%"}}>
                            <div style={{width: "100%", display: "flex"}}>
                                <div style={{display: "flex", alignItems: 'center', width:"100%"}}>
                                    <img src={Logo} alt="logo" width="95%"/>
                                </div>
                            </div>
                        </div>
                        <div style={{width: "18%" }}>
                            <p style={{textIndent: "0pt", textAlign: "left" }}>
                            <span>
                            <table border="0" cellSpacing="0" cellPadding="0">
                                <tr>
                                    <td style={{border:"none"}}>
                                        <QRCodeSVG value={`${import.meta.env.REACT_APP_API_END_POINT}view-report/pdf/${id}`} width="100%" height="100%" />
                                        <div style={{textAlign: "center"}} className='uppercase tracking-wide text-[#A9A9A9] font-[700] text-[18px]'>{captcha}</div>
                                    </td>
                                </tr>
                            </table>
                            </span>
                            </p>
                        </div>
                    </div>
                    </td>
                </tr>
                <tr>
                    <td colSpan="7" style={{border:"none", borderTopColor:"#800000", borderTopStyle:"solid", borderTopWidth:"1pt"}}></td>
                </tr>
                <tr>
                    <td style={{width:"538pt", border: "none"}} colSpan="7" bgcolor="#F6F5ED">
                    <p className="s2" style={{paddingLeft: "5pt", textIndent: "0pt", textAlign: "center", }}>Directorate Of Geology & Mining Uttar Pradesh</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"538pt", border: "none"}} colSpan="7" bgcolor="#F6F5ED">
                    <p className="s3" style={{ paddingLeft: "5pt", paddingRight: "4pt", textIndent: "0pt", textAlign: "center", }}>Form Inter-State Transit Pass</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"10pt", border:"none"}} rowSpan="10" bgcolor="#F6F5ED">
                    <p style={{textIndent: "0pt", textAlign: "left", }}><br/></p>
                    </td>
                    <td style={{width:"96%", borderBottomStyle:"solid", borderBottomWidth:"1pt", borderBottomColor:"#C2B9B9", backgroundColor: "#954445"}} colSpan="5">
                    <p className="text-[white]" style={{paddingTop: "1pt", paddingLeft: "9pt", textIndent: "0pt", textAlign: "center", fontSize: "18px", fontWeight: "700"}}>Transporter Details &  Mineral QTY to be Transported</p>
                    </td>
                    <td style={{width: "10pt",border:"none"}} rowSpan="10" bgcolor="#F6F5ED">
                    <p style={{textIndent: "0pt", textAlign: "left", }}><br/></p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "6pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>1. ISTP No.</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "6pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.istpNo}</p>
                    </td>
                    <td style={{width:"153pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>2. Name Of Transporter:</p>
                    </td>
                    <td style={{width:"100pt", borderTopStyle:"solid", borderTopWidth:"1pt", borderTopColor:"#C2B9B9", borderRightWidth:"1pt", borderRightColor:"#C2B9B9", borderRightSyle:"solid", borderLeftStyle:"solid", borderLeftWidth:"1pt", borderLeftColor:"#C2B9B9", borderBottomStyle:"solid", borderBottomWidth:"1pt", borderBottomColor:"#C2B9B9", borderRightStyle:"solid", borderRightWidth:"1pt", borderRightColor:"#C2B9B9"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "6pt", paddingLeft: "10pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.nameOfTransporter}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>3. Transporter Id:</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.transporterId}</p>
                    </td>
                    <td style={{width: "133pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>4. Mobile Number Of Transporter:</p>
                    </td>
                    <td style={{width: "110pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "10pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.mobileNo}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>5. Transporter Details [Address]:</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>{reportDetails?.addressDtlsResponseDto?.addressDtlsResponseDto}</p>
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.addressDtlsResponseDto?.addressLine2}</p>
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.addressDtlsResponseDto?.addressLine3}</p>
                    </td>
                    <td style={{width: "133pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>6. QTY Transported in Cubic Meter:</p>
                    </td>
                    <td style={{width: "110pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "10pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.qtyTransportedInCubicMtr} m<sup>3</sup></p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>7. Name Of Mineral:</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.nameOfMineral}</p>
                    </td>
                    <td style={{width: "133pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>8. Destination District :</p>
                    </td>
                    <td style={{width: "110pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "10pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>{reportDetails?.destinationDistrict}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>9. Distance(Approx in K.M.):</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.distanceInKm} K.M.</p>
                    </td>
                    <td style={{width: "133pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>10. Traveling Duration:</p>
                    </td>
                    <td style={{width: "110pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "10pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>{reportDetails?.travellingDuration || 'As per origin state transit pass'}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>11. Transit Pass Generated On:</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>{formatDateaAndTime(reportDetails?.originTransitPassGeneratedDate)}</p>
                    </td>
                    <td style={{width: "133pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>12. Transit Pass Valid Upto:</p>
                    </td>
                    <td style={{width: "110pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "10pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>{formatDateaAndTime(reportDetails?.transitPassValidOn)}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", paddingRight: "5pt", textIndent: "0pt", textAlign: "left", }}>13. Loading From(Origin District):</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.loadingFromOriginDistrict}</p>
                    </td>
                    <td style={{width: "133pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>14. Loading From(Origin State):</p>
                    </td>
                    <td style={{width: "110pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "10pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.loadingFromOriginState}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>15. Origin Transit Pass No :</p>
                    </td>
                    <td style={{width:"134pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.originTransitPassNo}</p>
                    </td>
                    <td style={{width: "133pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>16. Origin Transit Pass Generation Date :</p>
                    </td>
                    <td style={{width: "110pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "10pt", textIndent: "0pt", textAlign: "left", }}>{formatDateaAndTime(reportDetails?.originTransitPassGeneratedDate) || 'As per origin state transit pass'}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"141pt", borderTopStyle:"solid", borderTopWidth:"1pt", borderTopColor:"#C2B9B9", borderLeftStyle:"solid", borderLeftWidth:"1pt", borderLeftColor:"#C2B9B9", borderBottomStyle:"solid", borderBottomWidth:"2pt", borderBottomColor:"#C2B9B9", borderRightStyle:"solid", borderRightWidth:"1pt", borderRightColor:"#C2B9B9"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "7pt", paddingLeft: "11pt", paddingRight: "5pt", textIndent: "0pt", textAlign: "left", }}>17. Entry District of Uttar Pradesh</p>
                    </td>
                    <td style={{width:"134pt", borderTopStyle:"solid", borderTopWidth:"1pt", borderTopColor:"#C2B9B9", borderLeftStyle:"solid", borderLeftWidth:"1pt", borderLeftColor:"#C2B9B9", borderBottomStyle:"solid", borderBottomWidth:"2pt", borderBottomColor:"#C2B9B9", borderRightStyle:"solid", borderRightWidth:"1pt", borderRightColor:"#C2B9B9"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.entryDistrictOfUttarPradesh}</p>
                    </td>
                    <td style={{width: "133pt", borderTopStyle:"solid", borderTopWidth:"1pt", borderTopColor:"#C2B9B9", borderLeftStyle:"solid", borderLeftWidth:"1pt", borderLeftColor:"#C2B9B9", borderBottomStyle:"solid", borderBottomWidth:"2pt", borderBottomColor:"#C2B9B9", borderRightStyle:"solid", borderRightWidth:"1pt", borderRightColor:"#C2B9B9"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", lineHeight: "14pt", textAlign: "left", }}>18. Entered Destination District in ISTP</p>
                    </td>
                    <td  style={{width: "110pt", borderTopStyle:"solid", borderTopWidth:"1pt", borderTopColor:"#C2B9B9", borderLeftStyle:"solid", borderLeftWidth:"1pt", borderLeftColor:"#C2B9B9", borderBottomStyle:"solid", borderBottomWidth:"2pt", borderBottomColor:"#C2B9B9", borderRightStyle:"solid", borderRightWidth:"1pt", borderRightColor:"#C2B9B9"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "10pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.enteredDestinationDistrictInIstp}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"538pt",border:"none", borderTopStyle:"solid", borderTopWidth:"2pt", borderTopColor:"#800000"}} colSpan="7" bgcolor="#F6F5ED">
                    <p style={{textIndent: "0pt", textAlign: "left", padding:'1px'}}></p>
                    </td>
                </tr>
                <tr style={{height: "23pt"}}>
                    <td style={{width: "519pt", borderLeftStyle:"solid", borderLeftWidth:"1pt", borderLeftColor:"#800000", backgroundColor: "#954445" }} colSpan="7">
                    <p className="text-[white]" style={{paddingTop: "2pt", textIndent: "0pt", textAlign: "center", fontSize: "18px", fontWeight: "700" }}>Details Of Vehicle</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width:"10pt", border:"none"}} rowSpan="3" bgcolor="#F6F5ED">
                    </td>
                    <td style={{width: "100pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>1. Vehicle Number :</p>
                    </td>
                    <td style={{width: "82pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.vehicleDtlsResponseDto?.registeredNo}</p>
                    </td>
                    <td style={{width: "169pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>2. Type Of Vehicle:</p>
                    </td>
                    <td style={{width: "100pt"}} colSpan="2" bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.vehicleDtlsResponseDto?.typeOfVehicle}</p>
                    </td>
                    <td style={{width:"10pt",  border:"none"}} rowSpan="3" bgcolor="#F6F5ED">
                    </td>
                </tr>
                <tr>
                    <td style={{width: "167pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "2pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>3. Name Of Driver :</p>
                    </td>
                    <td style={{width: "82pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "2pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.vehicleDtlsResponseDto?.nameOfDriver}</p>
                    </td>
                    <td style={{width: "169pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "2pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>4. Mobile Number Of Driver:</p>
                    </td>
                    <td style={{width: "100pt"}} colSpan="2" bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "2pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.vehicleDtlsResponseDto?.mobileNoOfDriver}</p>
                    </td>
                </tr>
                <tr>
                    <td style={{width: "167pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "2pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>5. DL Number Of Driver:</p>
                    </td>
                    <td style={{width: "82pt"}} bgcolor="#F6F5ED">
                    <p className="s5" style={{paddingTop: "2pt", paddingLeft: "11pt", textIndent: "0pt", textAlign: "left", }}>{reportDetails?.vehicleDtlsResponseDto?.driverLicenseNo}</p>
                    </td>
                    <td style={{width: "169pt"}} bgcolor="#F6F5ED">
                    </td>
                    <td style={{width: "100pt"}} colSpan="2" bgcolor="#F6F5ED">
                    </td>
                </tr>
            </table>
            <p className="s7" style={{paddingTop: "4pt", textIndent: "0pt", textAlign: "center",  fontSize: "18px" , fontWeight:"600"}}>This ISTP is valid upto {reportDetails?.transitPassValidOn}</p>
            {/* <div className='flex justify-between font-sans font-[6px] px-4'><p>about:blank</p><p>1/1</p></div> */}
    </div>
  )
}

export default ViewReport
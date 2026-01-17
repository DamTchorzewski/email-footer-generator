/**
 * With Photo Template - Full Email Signature
 * 
 * @description Generates complete HTML email signature with 110x110px profile photo.
 * Includes all contact details, company logos, social media icons, and certification badges.
 * Features conditional closing text, position display, and text color customization.
 * Uses inline CSS styling for maximum email client compatibility.
 */

import type { SignatureData } from "../App";

interface Assets {
  logoDark: string;
  web: string;
  fb: string;
  location: string;
  certPZH: string;
  certAQUA: string;
  certISO: string;
}

export default (d: SignatureData, assets: Assets) => {
  const t = d.language === "pl" ? {
    office: "Biuro Handlowe:",
    headquarters: "Siedziba Spółki:",
  } : {
    office: "Sales Office:",
    headquarters: "Headquarters:",
  };

  const textColor = d.textColor === "blue" ? "#0E2841" : "#000000";
  const positionColor = d.textColor === "blue" ? "#0E2841" : "#C12731";

  return `${d.closing ? `<span style="color: ${textColor}; font-family: Arial, sans-serif; font-size: 12px;">--
<br />
${d.closing}
<br /><br /></span>` : ''}
<table cellpadding="0" cellspacing="0" border="0" style="font-family: Arial, sans-serif; font-size: 12px; color: ${textColor}; max-width: 700px;">

  <!-- ZDJĘCIE + DANE -->
  <tr>
    <td style="padding-right: 14px; vertical-align: top;" rowspan="2">
      <img src="${d.photo}" width="110" height="110" alt="Zdjęcie pracownika"
           style="display: block;" />
    </td>
    <td style="vertical-align: top;">
      <div style="font-family: Arial, sans-serif; font-size: 15px; font-weight: bold; color: ${textColor};">${d.firstName} ${d.lastName}</div>
      <div style="font-family: Arial, sans-serif; font-size: 12px; color: ${positionColor};">
        ${d.position ? `${d.position} · ` : ''}Proffico Sp. z o.o.
      </div>
    </td>
  </tr>
  <tr>
    <td style="vertical-align: bottom;">
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <a href="mailto:${d.email}" style="font-family: Arial, sans-serif; color: ${textColor}; text-decoration: none;">${d.email}</a><br />
        ${d.phone ? `tel.: <a href="tel:${d.phone}" style="font-family: Arial, sans-serif; color: ${textColor}; text-decoration: none;">${d.phone}</a><br />` : ''}
        ${d.mobile ? `mob.: <a href="tel:${d.mobile}" style="font-family: Arial, sans-serif; color: ${textColor}; text-decoration: none;">${d.mobile}</a><br />` : ''}
        ${d.fax ? `fax: ${d.fax}` : ''}
      </div>
    </td>
  </tr>

  <!-- LINIA -->
  <tr>
    <td colspan="2" style="padding: 14px 0;">
      <hr style="border: none; border-top: 1px solid ${textColor};" />
    </td>
  </tr>

  <!-- LOGO -->
  <tr>
    <td colspan="2" style="padding-bottom: 10px;">
      <a href="https://proffico.com/" target="_blank">
        <img src="${assets.logoDark}" width="150" alt="Proffico" style="display: block; border: none;" />
      </a>
    </td>
  </tr>

  <!-- ADRESY + DANE -->
  <tr>
    <td colspan="2" style="line-height: 1.6; color: ${textColor};">
      <strong>${t.office}</strong> ul. Wiejska 11, 05-530 Góra Kalwaria<br />
      <strong>${t.headquarters}</strong> ul. Marszałkowska 84/92/72, 00-514 Warszawa<br />
      NIP: 7010330091 | KRS: 0000405782 | REGON: 145926529
    </td>
  </tr>

  <!-- PRZYCISKI + CERTYFIKATY -->
  <tr>
    <td colspan="2" style="padding-top: 12px;">
      <table cellpadding="0" cellspacing="0" border="0" width="100%">
        <tr>
          <!-- SOCIAL BUTTONS -->
          <td valign="middle">
            <table cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding-right: 8px;">
                  <a href="https://proffico.com/" target="_blank">
                    <img src="${assets.web}" width="28" height="28" alt="WWW" style="display: block; border: none; pointer-events: none;" />
                  </a>
                </td>
                <td style="padding-right: 8px;">
                  <a href="https://www.facebook.com/ProfficoSpzoo" target="_blank">
                    <img src="${assets.fb}" width="28" height="28" alt="Facebook" style="display: block; border: none; pointer-events: none;" />
                  </a>
                </td>
                <td>
                  <a href="https://www.google.com/maps/place/data=!4m2!3m1!1s0x4718d7fedd67ad2b:0x1ef5fdebf5a7475d?sa=X&ved=1t:8290&ictx=111" target="_blank">
                    <img src="${assets.location}" width="28" height="28" alt="Lokalizacja" style="display: block; border: none; pointer-events: none;" />
                  </a>
                </td>
              </tr>
            </table>
          </td>

          <!-- CERTYFIKATY -->
          <td valign="middle" align="right">
            <table cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding-left: 10px;">
                  <a href="${assets.certPZH}" target="_blank">
                    <img src="${assets.certPZH}" height="50" alt="PZH" style="display: block; cursor: pointer; transition: opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'" />
                  </a>
                </td>
                <td style="padding-left: 10px;">
                  <a href="${assets.certAQUA}" target="_blank">
                    <img src="${assets.certAQUA}" height="50" alt="AQUA" style="display: block; cursor: pointer; transition: opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'" />
                  </a>
                </td>
                <td style="padding-left: 10px;">
                  <a href="${assets.certISO}" target="_blank">
                    <img src="${assets.certISO}" height="50" alt="ISO" style="display: block; cursor: pointer; transition: opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'" />
                  </a>
                </td>
              </tr>
            </table>
          </td>

        </tr>
      </table>
    </td>
  </tr>

</table>
`;
};

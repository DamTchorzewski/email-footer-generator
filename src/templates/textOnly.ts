/**
 * Text Only Template - Minimal Email Signature
 * 
 * @description Generates minimal text-based HTML email signature without images.
 * Includes essential contact details in a compact format.
 * Features conditional closing text, position display, and text color customization.
 * Ideal for plain text email environments or minimalist preferences.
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

export default (d: SignatureData, _assets: Assets) => {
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

  <!-- DANE -->
  <tr>
    <td style="vertical-align: top;">
      <div style="font-family: Arial, sans-serif; font-size: 15px; font-weight: bold; color: ${textColor};">${d.firstName} ${d.lastName}</div>
      <div style="font-family: Arial, sans-serif; font-size: 12px; margin-bottom: 8px; color: ${positionColor};">
        ${d.position ? `${d.position} · ` : ''}Proffico Sp. z o.o.
      </div>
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
    <td style="padding: 14px 0;">
      <hr style="border: none; border-top: 1px solid ${textColor};" />
    </td>
  </tr>

  <!-- ADRESY + DANE -->
  <tr>
    <td style="line-height: 1.6; color: ${textColor};">
      <strong>Proffico Sp. z o.o.</strong><br />
      <strong>${t.office}</strong> ul. Wiejska 11, 05-530 Góra Kalwaria<br />
      <strong>${t.headquarters}</strong> ul. Marszałkowska 84/92/72, 00-514 Warszawa<br />
      NIP: 7010330091 | KRS: 0000405782 | REGON: 145926529
    </td>
  </tr>

</table>
`;
};

/**
 * HTML Generation Utility - Template Selector
 * 
 * @description Central function for generating email signature HTML.
 * Routes signature data to the appropriate template based on selected variant.
 * Loads and converts all required assets to base64 format for email compatibility.
 */

import type { SignatureData } from "../App";
import withPhoto from "../templates/withPhoto";
import noPhoto from "../templates/noPhoto";
import textOnly from "../templates/textOnly";
import { getAssetsBase64 } from "./assetsBase64";

export const generateHTML = async (data: SignatureData): Promise<string> => {
  const assets = await getAssetsBase64();
  
  switch (data.variant) {
    case "withPhoto":
      return withPhoto(data, assets);
    case "noPhoto":
      return noPhoto(data, assets);
    case "textOnly":
      return textOnly(data, assets);
    default:
      return "";
  }
};

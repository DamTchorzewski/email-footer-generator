/** Step-by-step paste guides, in plain words. Menu names as the clients show them in English. */
export const GUIDES: { id: string; label: string; steps: string[]; note?: string }[] = [
  {
    id: "gmail",
    label: "Gmail",
    steps: [
      "Click Copy signature here.",
      "In Gmail open Settings (the gear) → See all settings → General.",
      "Under Signature click Create new, give it a name and paste with Ctrl+V (Cmd+V on a Mac).",
      "Pick it under Signature defaults, scroll down and click Save Changes.",
    ],
    note: "Gmail keeps the inline colours and drops the dark-mode rules; the Gmail app inverts colours itself.",
  },
  {
    id: "outlook-new",
    label: "Outlook New and Outlook.com",
    steps: [
      "Click Copy signature here.",
      "In Outlook open Settings → Account → Signatures.",
      "Click New signature, name it and paste into the editor.",
      "Choose it for new messages and replies, then click Save.",
    ],
  },
  {
    id: "outlook-classic",
    label: "Outlook Classic (Windows)",
    steps: [
      "Click Copy signature here.",
      "In Outlook choose File → Options → Mail → Signatures.",
      "Click New, name it and paste into the Edit signature box.",
      "Choose it for new messages and replies, then click OK.",
    ],
    note: "For a perfect copy, download the .html file and put it in %APPDATA%\\Microsoft\\Signatures.",
  },
  {
    id: "apple-mail",
    label: "Apple Mail",
    steps: [
      "Download the .html file and open it in Safari.",
      "Select everything (Cmd+A) and copy (Cmd+C).",
      "In Mail open Settings → Signatures, add one with + and paste.",
      "Untick Always match my default message font.",
    ],
  },
  {
    id: "thunderbird",
    label: "Thunderbird",
    steps: [
      "Download the .html file.",
      "In Thunderbird open Account Settings for your address.",
      "Tick Attach the signature from a file instead and choose the downloaded file.",
    ],
  },
];

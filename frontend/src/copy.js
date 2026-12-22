// Words that change between the two themes, and tips for each kind of case.
export const TYPE_NAMES = { EMAIL: "Email", SMS: "SMS", LOGIN_PAGE: "Login page", CHAT: "Chat" };
const SIM_NAMES = { EMAIL: "simulated inbox", SMS: "simulated messages", LOGIN_PAGE: "simulated browser", CHAT: "simulated chat" };

export const OBJECTIVE = {
  EMAIL: "Analyze the simulated email on the left. Decide whether it is a genuine message or a phishing attempt.",
  SMS: "Analyze the simulated text message on the left. Decide whether it is genuine or a smishing attempt.",
  LOGIN_PAGE: "Analyze the simulated browser on the left. Decide whether this login page is authentic or a credential-harvesting scam.",
  CHAT: "Analyze the simulated chat on the left. Decide whether the person is genuine or running a scam.",
};

export const TIPS = {
  EMAIL: [
    "Check the sender's full address, not just the display name.",
    "Be wary of urgent threats and links that ask for passwords or KYC.",
    "A genuine message sends you to the official app, not to a link.",
  ],
  SMS: [
    "Is it from a registered sender ID or an ordinary mobile number?",
    "Never tap links about bills, parcels or KYC; open the official app.",
    "Banks never ask for an OTP or PIN by message.",
  ],
  LOGIN_PAGE: [
    "Read the real domain: the part just before .com, .in or .example.",
    "A padlock only means the connection is encrypted, not that the site is genuine.",
    "A sign-in page should not ask for a PIN or an OTP.",
  ],
  CHAT: [
    "Is the person asking for money, codes or an app install?",
    "Be wary of urgency, secrecy and offers that sound too good.",
    "Verify through a number or channel you already trust.",
  ],
};

const DARK = {
  sandbox: (type) => `Threat sandbox // ${SIM_NAMES[type]}`,
  sim: "Simulation environment // live threat window",
  deck: "Tactical decision deck & telemetry",
  objective: "Mission objective",
  analysis: "Analysis & red-flag verification",
  spot: "How to spot the scam:",
  progress: "Mission progress & stats",
  flags: "Inspected red flags:",
  phish: { main: "Report phishing", extra: "Neutralize" },
  safe: { main: "Approve as safe", extra: "Clear" },
  nav: { play: "Play mission", threats: "Threat files", agent: "Agent", dash: "Analytics", logout: "Log out" },
  sub: "// Cyber defense client v2.5",
};

const LIGHT = {
  sandbox: (type, id) => `Scenario simulation // Case #${id}`,
  sim: "Status: simulated",
  deck: "Decision: safe or phish?",
  objective: "Task",
  analysis: "Inspection checklist",
  spot: "Check before you decide:",
  progress: "Mission progress",
  flags: "Red flags found:",
  phish: { main: "Report as phishing", extra: "" },
  safe: { main: "Confirm safe entry", extra: "" },
  nav: { play: "Play", threats: "Threat files", agent: "Agent", dash: "Instructor analytics", logout: "Log out" },
  sub: "Cybersecurity awareness game",
};

export function copyFor(theme) {
  return theme === "light" ? LIGHT : DARK;
}

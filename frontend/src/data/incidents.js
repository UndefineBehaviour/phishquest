// Each action is [text, isRight, reason].
export const INCIDENTS = [
  { title: "You shared an OTP", story: "A caller said they were from your bank. You read out an OTP, and then money left your account.",
    actions: [
      ["Call your bank on its official number and block the card or account", true, "This can stop further payments."],
      ["Call 1930 or report at cybercrime.gov.in straight away", true, "Fast reporting gives the best chance of holding the money."],
      ["Call the same number back and ask for a refund", false, "It is the scammer's number, and they may ask for more."],
      ["Wait a few days to see if the money returns", false, "Delay lets the money move further."],
    ] },
  { title: "You typed your password on a fake page", story: "You signed in from an emailed link and then noticed the address was wrong.",
    actions: [
      ["Change that password from the real website", true, "The stolen password stops working."],
      ["Change it anywhere else you used the same password", true, "Scammers try stolen passwords on other sites."],
      ["Turn on two-step verification", true, "A password alone will no longer be enough."],
      ["Delete the email and do nothing more", false, "Deleting it does not take your password back."],
    ] },
  { title: "You installed a screen-sharing app", story: "A fake support agent asked you to install an app so they could fix your payment.",
    actions: [
      ["Turn off mobile data and Wi-Fi", true, "This cuts their connection to your phone."],
      ["Uninstall the app and check for other unknown apps", true, "This removes their way back in."],
      ["Contact your bank and change banking passwords from another device", true, "They may have seen your details."],
      ["Keep the app until the agent finishes", false, "They can watch and control what you do."],
    ] },
  { title: "You clicked a suspicious link", story: "You opened a link from an unknown SMS. A page loaded, but you typed nothing.",
    actions: [
      ["Close the page and do not download or allow anything", true, "Most harm needs you to enter, install or allow something."],
      ["Check your downloads and remove anything new", true, "A file may have been saved without you noticing."],
      ["Enter fake details to test the page", false, "Interacting tells them your number is active."],
      ["Forward the link to friends to ask about it", false, "They might open it too."],
    ] },
];

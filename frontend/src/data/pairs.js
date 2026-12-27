// Two look-alike sign-in pages per round. All names are made up.
const page = (url, content) => ({ type: "LOGIN_PAGE", url, content });
const COLLEGE = "Northfield College Student Portal\nStudent ID\nPassword";

export const PAIRS = [
  { fake: 1, why: "An extra hyphenated word makes a different domain.",
    pages: [page("https://portal.northfieldcollege.example/login", COLLEGE), page("https://portal.northfield-college.example/login", COLLEGE)] },
  { fake: 0, why: "A digit 1 replaces the letter l.",
    pages: [page("https://secure.riverbank-on1ine.example/signin", "River Bank NetBanking\nCustomer ID\nPassword"), page("https://secure.riverbank-online.example/signin", "River Bank NetBanking\nCustomer ID\nPassword")] },
  { fake: 1, why: "The real domain is the end of the address: account-check.example, not fastpost.",
    pages: [page("https://track.fastpost.example/login", "FastPost Tracking\nEmail\nPassword"), page("https://fastpost.example.account-check.example/login", "FastPost Tracking\nEmail\nPassword")] },
  { fake: 0, why: "A sign-in page never needs your card PIN, even with https.",
    pages: [page("https://shopmart.example/account", "ShopMart sign in\nEmail\nPassword\nCard PIN"), page("https://shopmart.example/signin", "ShopMart sign in\nEmail\nPassword")] },
  { fake: 1, why: "It has no https, so what you type is not protected.",
    pages: [page("https://mail.northfieldcollege.example", "College Mail\nEmail\nPassword"), page("http://mail.northfieldcollege.example", "College Mail\nEmail\nPassword")] },
];

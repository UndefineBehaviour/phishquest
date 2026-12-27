# 🛡️ PhishQuest – Cybersecurity Awareness Game with Instructor Analytics

![Java](https://img.shields.io/badge/Java-17%2B-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4-6DB33F?logo=springboot)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql)

PhishQuest is a web game that teaches people to recognise phishing and social engineering through realistic, fictional emails, login pages, SMS/UPI messages and chats.

Developed as an F.Y. M.C.A. project (2026–2027) under the guidance of Prof. Ifrah Kampoo.

## Features

**For players**
- Four scenario types with a phishing-or-safe decision, scoring and red-flag explanations
- Three difficulty levels that adapt to recent accuracy, with more cases from weak categories
- Email investigation: sender address, real link targets, attachments and headers
- Spot the Fake: compare two look-alike sign-in pages
- Incident Response: choose what to do after something has gone wrong
- Threat Files, ranks, badges, leaderboard, and light and dark themes
- Pre-test and post-test, taken after giving consent

**For the instructor**
- Class accuracy by category, most-missed scenarios and CSV export
- Add, edit, retire and restore game scenarios
- Test results listed by random participant code instead of username

Spot the Fake and Incident Response are practice modes. Their scores are not saved.

## Security

- Role-based access, hashed passwords and CSRF protection
- Login locks for 15 minutes after 5 wrong passwords
- Each issued case can be answered once

## Tech stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, React Router, Vite |
| Backend | Java 17, Spring Boot, Spring Security, Spring Data JPA |
| Database | MySQL 8 |

## Run locally

You need Java 17+, Node.js 22.12+ and MySQL 8.

Backend (PowerShell):

```powershell
cd backend
$env:DB_PASSWORD = 'your-mysql-password'
$env:INSTRUCTOR_PASSWORD = 'choose-a-strong-password'   # creates the "instructor" account
.\mvnw spring-boot:run
```

Frontend, in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### Load the scenarios

Six cases are built in. Log in as `instructor`, open the browser console (F12) and run this once for each JSON file in `data/`:

```js
const f = document.createElement('input');
f.type = 'file';
f.onchange = async () => {
  const r = await fetch('/api/instructor/scenarios/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: await f.files[0].text(),
  });
  console.log(r.status, await r.text());
};
f.click();
```

### Run as a single JAR

```powershell
cd frontend
npm run build -- --outDir ../backend/src/main/resources/static --emptyOutDir
cd ../backend
.\mvnw package
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

Open http://localhost:8080.

### Environment variables

| Name | Purpose |
| :--- | :--- |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | Database connection (URL and user default to local MySQL) |
| `INSTRUCTOR_PASSWORD` | Creates the instructor account at startup |
| `COOKIE_SECURE` | Set to `true` on HTTPS |
| `PORT` | Server port, default 8080 |

## Tests

```powershell
cd backend
.\mvnw test   # needs MySQL running and DB_PASSWORD set
```

## Status

- [x] Game, adaptive engine, instructor tools, pre/post-test and practice modes
- [ ] HTTPS deployment
- [ ] Awareness survey results
- [ ] Pre-test/post-test study with volunteers

## Note on scope

All organisations, links and messages in PhishQuest are fictional. No real emails or messages are sent.
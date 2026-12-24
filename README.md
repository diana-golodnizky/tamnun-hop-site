# אתר תמנון הופ

אתר סטטי (HTML, CSS, JavaScript), בלי שלב build. הועתק ב־24.12.2026 מ־https://tamnun-hop-corporate.leosaichat.chatgpt.site/

- `index.html` – דף הבית. קובצי ה־CSS וה־JS שלו נמצאים באותה תיקייה.
- `about/` – דף אודות. אין לדחוס או לבנות מחדש את קובצי ה־mp4, ה־json וה־webp: הסרטון מסונכרן לגלילה לפי פריימים מדויקים.
- `assets/` – תמונות, סרטונים, לוגו ופונט. `vendor/` – ספריות GSAP.
- `laundry/` – אתר מתקני הכביסה, הועתק מ־https://tamnun-hop-laundry.leosaichat.chatgpt.site/. הגרסה שמקושרת מדף הבית ("השוואת דגמים") היא `laundry/client-version/`.

- דפים פנימיים, תיקייה לכל דף: `pergolas/`, `pergola-balcony/`, `articles/`, `article/` (תבנית למאמר בודד), `contact/`, `clients/`, `projects/`, `exhibitions/`, `exhibition-2019/`, `jobs/`.
  - העיצוב שלהם ב־`pages.css` וההתנהגות ב־`pages.js`. האנימציות, התפריט והפוטר מגיעים מקובצי דף הבית.
  - התפריט והפוטר מועתקים לכל דף: שינוי בהם בדף הבית צריך להיעשות גם בדפים הפנימיים וב־`about/`.
  - התמונות ב־`assets/pages/`. הטפסים נשלחים דרך WhatsApp, כמו בדף הבית.

אחרי כל שינוי ב־CSS או ב־JS להריץ `python3 tools/version.py`: הוא מעדכן את מספרי הגרסה בקישורים, כדי שדפדפן לא יציג דף חדש עם קובץ עיצוב ישן.

הרצה מקומית: `npx serve .` (צריך שרת, פתיחה ישירה של הקובץ לא תעבוד).
כל הנתיבים יחסיים, ולכן האתר יכול לשבת גם בתת־תיקייה.

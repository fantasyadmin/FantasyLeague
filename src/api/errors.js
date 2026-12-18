// Turns server messages (English, technical) into clear Hebrew text with a way forward.
const known = [
  [/Wrong email or password|User not found|Check your email or password/i, 'האימייל או הסיסמה שגויים. בדוק ונסה שוב.'],
  [/Too many failed attempts/i, 'יותר מדי ניסיונות כושלים. נסה שוב בעוד 15 דקות.'],
  [/Too many emails/i, 'כבר שלחנו כמה מיילים לכתובת הזו. בדקו את תיבת הדואר (גם בספאם) או נסו שוב בעוד שעה.'],
  [/Invalid Confirmation Code/i, 'קוד האימות שגוי. בדוק את המייל ונסה שוב.'],
  [/didn't find any user/i, 'לא מצאנו משתמש עם כתובת המייל הזו. בדקו את הכתובת או הירשמו.'],
  [/Could not send the email|SMTP|SendEmail failed|ForgotPassword failed/i, 'לא הצלחנו לשלוח מייל כרגע. נסו שוב בעוד רגע.'],
  [/League was not found/i, 'מספר הליגה לא נמצא. בדוק את המספר מול מנהל הליגה.'],
  [/The match already started/i, 'המשחק כבר התחיל, אי אפשר לשנות אישור הגעה.'],
  [/Not enough confirmed players/i, 'אין מספיק שחקנים שאישרו הגעה למספר הקבוצות שבחרת (לפחות 2 בכל קבוצה).'],
  [/Choose between 2 and 8 teams/i, 'אפשר לבחור בין 2 ל-8 קבוצות.'],
  [/Only confirmed players/i, 'אפשר לשבץ רק שחקנים שאישרו הגעה.'],
  [/Place every confirmed player/i, 'שבצו את כל מי שאישר הגעה לפני הפרסום.'],
  [/Every team needs at least one player/i, 'בכל קבוצה צריך לפחות שחקן אחד.'],
  [/^Already a member/i, 'אתה כבר חבר בליגה הזו.'],
  [/Email already exist/i, 'כתובת המייל הזו כבר רשומה. אפשר להתחבר או לאפס סיסמה.'],
  [/Password must be at least/i, 'הסיסמה חייבת להכיל לפחות 7 תווים.'],
  [/Nickname is limited/i, 'שם המשתמש ארוך מדי (עד 25 תווים).'],
  [/old password|current password/i, 'הסיסמה הנוכחית שגויה.'],
  [/Team Budget is too low/i, 'אין מספיק תקציב לקניית השחקן. מכור שחקן או בחר שחקן זול יותר.'],
  [/Player Already in team/i, 'השחקן כבר בקבוצה שלך.'],
  [/Not Enough room/i, 'הקבוצה מלאה. מכור שחקן ונסה שוב.'],
  [/not a member of this league/i, 'השחקן אינו חבר בליגה הזו.'],
  [/transfer market is closed/i, 'שוק ההעברות סגור עד שמנהל הליגה יאשר את תוצאות המשחק האחרון.'],
  [/only manager of the league/i, 'זה המנהל היחיד בליגה. מנה מנהל נוסף לפני שמסירים אותו.'],
  [/already approved/i, 'התוצאות כבר אושרו ולא ניתן לשנות אותן.'],
  [/Can't submit more than 1 Match Results/i, 'כבר הגשת תוצאות למשחק הזה. המתן לאישור מנהל הליגה.'],
  [/no upcoming Match/i, 'עדיין לא נקבע משחק.'],
  [/did not take place|no Match in League/i, 'עדיין לא התקיים משחק.'],
  [/Results must be whole numbers/i, 'התוצאות חייבות להיות מספרים שלמים בין 0 ל-99.'],
  [/A valid email is required/i, 'הזן כתובת מייל תקינה.'],
  [/Match was not found/i, 'המשחק לא נמצא. ייתכן שמנהל הליגה מחק אותו.'],
  [/Match results were not found/i, 'טופס התוצאות לא נמצא. ייתכן שכבר נבדק.'],
  [/Team not found/i, 'הקבוצה לא נמצאה. התחבר מחדש ונסה שוב.'],
  [/Player not found|Player was not found|Player Not Found/i, 'השחקן לא נמצא. ייתכן שעזב את הליגה.'],
  [/Player is not in this team/i, 'השחקן כבר לא בקבוצה שלך.'],
  [/already a member of this league/i, 'השחקן כבר חבר בליגה.'],
  [/A player appears in two teams/i, 'שחקן מופיע בשתי קבוצות. בדקו את החלוקה.'],
  [/picture must be an uploaded image|Picture uploads are not configured/i, 'לא הצלחנו לשמור את התמונה. נסה שוב.'],
  [/Only the scorekeeper of the waiting team|Only a scorekeeper/i, 'רק מתעד הקבוצה הממתינה יכול להתחיל את המשחק.'],
  [/not your team's turn/i, 'זה לא התור של הקבוצה שלך לתעד. המתעד של הקבוצה שירדה מתחיל את המשחק הבא.'],
  [/Only the scorekeeper of this game/i, 'רק המתעד של המשחק הזה יכול לעדכן אותו.'],
  [/A game is already in progress|A game is in progress/i, 'כבר יש משחק פעיל בערב הזה.'],
  [/Publish the teams before/i, 'פרסמו את הקבוצות לפני תחילת המשחק.'],
  [/Teams were not split/i, 'עדיין לא חילקו את השחקנים לקבוצות.'],
  [/Only the league manager can choose scorekeepers/i, 'רק מנהל הליגה יכול לבחור מתעדים.'],
  [/scorekeeper must be coming/i, 'המתעד חייב להיות מי שאישר הגעה.'],
  [/choose one scorekeeper for the evening/i, 'בערב עם שתי קבוצות בוחרים מתעד אחד לכל הערב.'],
  [/Choose a scorekeeper for each team/i, 'בערב עם כמה קבוצות בוחרים מתעד לכל קבוצה.'],
  [/does not belong to this team/i, 'השחקן אינו בקבוצה הזו.'],
  [/team is not playing/i, 'הקבוצה הזו לא משחקת עכשיו.'],
  [/assist their own goal/i, 'שחקן לא יכול לבשל לעצמו.'],
  [/assisting player must be in the same team/i, 'המבשל חייב להיות מאותה קבוצה.'],
  [/results of this game were already sent/i, 'תוצאות המשחק כבר נשלחו לאישור ואי אפשר לשנות אותן.'],
  [/no finished games/i, 'אין משחקים שהסתיימו כדי לשלוח.'],
  [/Only a scorekeeper or the league manager/i, 'רק מתעד או מנהל הליגה יכולים לשלוח את התוצאות.'],
  [/Game length must be between/i, 'אורך משחק חייב להיות בין דקה אחת ל-120 דקות.'],
  [/Extra time must be/i, 'אפשר להוסיף בין דקה ל-10 דקות.'],
  [/can't be longer than 120/i, 'משחק לא יכול להימשך יותר מ-120 דקות.'],
  [/Game was not found/i, 'המשחק לא נמצא.'],
  [/Choose up to 3 positions/i, 'אפשר לבחור עד 3 תפקידים.'],
  [/Flexible can't be combined/i, 'תפקיד "גמיש" לא משתלב עם תפקידים אחרים.'],
  [/The request data is invalid/i, 'חלק מהנתונים שנשלחו לא תקינים. בדוק ונסה שוב.'],
];

export function messageFor(status, data) {
  const text = typeof data === 'string' ? data : '';
  for (const [re, msg] of known) if (re.test(text)) return msg;
  if (status === 0) return 'אין חיבור לשרת. בדוק את האינטרנט ונסה שוב.';
  if (status === 401) return 'פג תוקף ההתחברות. התחבר שוב.';
  if (status === 403) return 'אין לך הרשאה לבצע פעולה זו.';
  if (status === 429) return 'יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.';
  if (status >= 500) return 'תקלה זמנית בשרת. נסה שוב בעוד רגע.';
  if (status === 408) return 'השרת לא הגיב בזמן. נסה שוב.';
  return text && /[\u0590-\u05FF]/.test(text) ? text : 'משהו השתבש. נסה שוב.';
}

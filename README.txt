BANANA PAY — DEMO WALLET
========================

IMPORTANT: Start both pages from the SAME local web server.
Do not double-click index.html/admin.html (file://), because browsers may keep
local data separate for individual file URLs.

EASIEST WAY (Windows + Python):
1. Extract the ZIP to a folder.
2. Double-click START_BANANA_PAY.bat.
3. Your browser should open the customer website.
4. Admin website: http://localhost:5500/admin.html

If the BAT file says Python is not installed:
- Open the folder in VS Code.
- Install the "Live Server" extension.
- Right-click index.html > Open with Live Server.
- Open admin.html using the same Live Server address, for example:
  http://127.0.0.1:5500/admin.html

CUSTOMER:
- Sign up with a demo name, phone number and city.
- Demo OTP: 123456
- Welcome credit: Rs. 1,000 simulated.

ADMIN:
- Open /admin.html
- Username: admin
- Password: banana123
- Enter the registered customer's phone number in "Add money to a customer".
- The customer's registered name appears automatically.
- Enter amount and press "Send & add to wallet".
- You can also approve/reject customer deposit requests.

Both pages share localStorage only when opened from the same origin/server.
Keep both pages in the same extracted folder.

SAFETY:
Educational simulation only. No real payments, SMS OTPs or bank operations.
Admin credentials are client-side prototype credentials, not production security.
Do not deploy as a real financial service or enter real customer information.

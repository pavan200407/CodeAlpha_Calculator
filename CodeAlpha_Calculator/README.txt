CALCULATOR PLUS
===============

Features
--------
1. Basic calculator: addition, subtraction, multiplication, division, remainder.
2. Calculation history: stores the last 50 completed calculations in this browser.
3. Age calculator: calculates years, months and days from date of birth.
4. Currency converter: retrieves current exchange rates from open.er-api.com.
5. Keyboard support for the basic calculator.
6. Blue styling for DEL, %, division, multiplication, subtraction and addition buttons.

Files
-----
index.html  - Page structure and tool panels
style.css   - Responsive design and colors
script.js   - Calculator, history, age and currency logic

How to run
----------
1. Extract Calculator-Plus.zip.
2. Open the extracted folder in Visual Studio Code.
3. Open index.html in a browser, or use the Live Server extension.
4. Currency conversion requires an internet connection.

Notes
-----
- Calculation history is saved in localStorage on the current browser/device.
- Age is calculated using the computer's current date.
- Currency rates are fetched online when you press Convert currency. Rates may be delayed;
  check the exchange-rate provider for its update time and terms.
- This is a learning project, not a financial trading or remittance quote tool.

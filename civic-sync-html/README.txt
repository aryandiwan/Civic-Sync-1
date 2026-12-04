CIVIC CONNECT
=============

Simple HTML/CSS/JS app for Clean & Green Jabalpur. Data is stored in the browser (localStorage).

PROJECT STRUCTURE
-----------------
html/          Pages (login, citizen, admin, profile)
css/           Stylesheets (base + per-page)
js/            Application logic

HOW TO OPEN
-----------
1. Use Live Server on html/login.html (recommended), OR
2. Open index.html in a browser (redirects to html/login.html)

LOGIN
-----
Admin:   admin / 123  -> admin dashboard
Citizen: user  / 123  -> citizen app

FILES
-----
css/base.css     Shared layout, colors, left panel
css/forms.css    Form inputs (login, reports, modal)
css/login.css    Login page
css/citizen.css  Citizen dashboard
css/admin.css    Admin console
css/profile.css  Profile (citizen vs admin)

js/data.js       Sample data and helpers
js/auth.js       Login state
js/issues.js     Issue storage
js/login.js      Sign in
js/citizen.js    Citizen features
js/admin.js      Admin features
js/profile.js    Profile by role

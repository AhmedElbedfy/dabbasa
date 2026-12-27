Dabbasa {{VERSION}} - Photos to one PDF, right on your device
=========================================================

HOW TO OPEN IT
--------------
1. Unzip this folder (right-click the zip > Extract All).
2. Double-click  Dabbasa.html
   It opens in your browser (Edge, Chrome, Firefox or Safari) and works
   without internet. Nothing is uploaded: your images stay on this PC.

Tip: keep Dabbasa.html anywhere you like, or pin it to your bookmarks.

WANT IT AS AN APP WITH ITS OWN ICON?
------------------------------------
Open https://ahmedelbedfy.github.io/dabbasa/ in Edge or Chrome and click
the install icon in the address bar. It then works offline from the
Start menu, and updates itself.

FOR WEB SERVERS (IT ADMINS)
---------------------------
The "for-web-servers" folder is the full app for hosting on a web server,
for example inside an office network. Serve that folder over HTTPS (or
http://localhost) and open its address. Opening its index.html straight
from disk does not work, because browsers block that kind of app code
from local files. Use Dabbasa.html for that instead.

Quick test on your own PC (needs Python):
    cd for-web-servers
    python -m http.server 8080 --bind 127.0.0.1
then open http://localhost:8080

Guide:   https://ahmedelbedfy.github.io/dabbasa/docs/
Source:  https://github.com/AhmedElbedfy/dabbasa
License: GNU GPL v3 or later (see LICENSE.txt)

Dabbasa was called Sahifa before version 3.

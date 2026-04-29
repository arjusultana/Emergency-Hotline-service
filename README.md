# Emergency Hotline Info

A PHP, MySQL, and HTML emergency service directory for Bangladesh. It includes user registration/login, emergency number cards, call history, favorites counters, admin-added services, service details, reviews, dark mode, language switching, and PWA offline caching.

## Setup

1. Copy the project into `C:\xampp\htdocs\emergency_project`.
2. Start Apache and MySQL from XAMPP.
3. Open phpMyAdmin and import `database.sql`.
4. Visit `http://localhost/emergency_project/`.

## Admin Access

Register with this email to create an admin account:

```text
admin@emergency.local
```

Any other registered email becomes a normal user.

## Notes

- User accounts and call logs are stored in MySQL.
- Favorites, coins, reviews, and admin-added custom services are stored in the browser's `localStorage`.
- The app can run in demo mode for basic UI testing if PHP/MySQL is unavailable, but full login/session features require the database.

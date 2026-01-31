# 99Clothes — Resale that earns Trust

99Clothes is a Peer-to-Peer (P2P) resale and contribution platform focused on reducing textile waste. It features a marketplace for verified pre-loved fashion, a contribution system for earning points, and a seamless shopping experience.

## Features

- **Storefront**: Browse items by category, condition, and verification status.
- **P2P Selling**: List items for sale with AI-powered verification (mocked).
- **Warehouse Contributions**: Schedule pickups for bulk items to earn Contribution Points.
- **Contribution Points System**: Earn points by selling or contributing; redeem points for discounts (up to 10% of order value).
- **User Accounts**:
  - **Sign Up / Sign In**: Client-side authentication using LocalStorage.
  - **Profile**: View reputation, level, and verified status.
  - **Dashboard**: Track orders, contributions, and active listings.
  - **Impact Tracking**: See your environmental impact (items reused, waste saved).
- **Cart & Checkout**: Full cart management with points redemption logic.

## Getting Started

This is a static web application with **Zero Dependencies**. You do not need Node.js or a backend server to run it.

### Prerequisites
- A modern web browser (Chrome, Firefox, Edge, Safari).

### How to Run
1.  Navigate to the `99Clothes` directory.
2.  Open `index.html` in your web browser.

Alternatively, you can use a live server extension (like Live Layout in VS Code) for a better experience.

## UI/UX
<img width="940" height="529" alt="image" src="https://github.com/user-attachments/assets/8b36c917-d76c-407e-911f-b13b332a5184" />
<img width="940" height="529" alt="image" src="https://github.com/user-attachments/assets/028afee6-3678-4886-af9d-1ada36535cc9" />
<img width="940" height="529" alt="image" src="https://github.com/user-attachments/assets/8f8a0cda-ad5b-44af-b05d-a85094a52110" />
<img width="940" height="448" alt="image" src="https://github.com/user-attachments/assets/6dd95325-0686-474e-8644-13ed792ce943" />



## Authentication
The app uses **LocalStorage** to simulate a backend database.
- **To Register**: Go to the Sign Up page and create an account. Your data stays in your browser.
- **To Login**: Use the email you registered with.
- **Data Persistence**: Your account, orders, and cart will persist even if you refresh the page. To reset everything, clear your browser's "Local Storage".

## Technologies
- **HTML5**: Semantic structure.
- **CSS3**: Custom responsive design with CSS Variables (No frameworks).
- **JavaScript (ES6+)**: Logic for cart, auth, state management, and mock API interactions.

## License
© 2026 99Clothes. All rights reserved.





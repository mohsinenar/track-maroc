## 📱 Mobile App Specification Document

### App Name:
TBD (you can name it later)

---

### 📌 Overview
This is a cross-platform mobile application built with **Ionic + Vue** targeting both **Android** and **iOS** platforms. The app features a login mechanism that authenticates users via email and password. Upon successful login, a token is received from the backend and persisted locally. Once authenticated, the user lands on a **Home page** and can access other views via a side navigation menu.

---

### 🔐 Authentication Flow

#### Login Screen
- **Fields**:
  - Email (type: `email`)
  - Password (type: `password`)
- **Button**: “Login”
- **API Endpoint**: `POST /auth`
- **Request Payload**:
  ```json
  {
    "email": "user@example.com",
    "password": "your_password"
  }
  ```
- **Response**:
  ```json
  {
    "token": "JWT_or_auth_token"
  }
  ```
- **Behavior**:
  - If login is successful, save the token using `Capacitor Storage` or another persistence method.
  - Redirect user to the Home page.
  - If login fails, display an error message.

#### Token Persistence
- Use Capacitor Storage or Preferences:
  ```ts
  import { Preferences } from '@capacitor/preferences';
  
  await Preferences.set({
    key: 'auth_token',
    value: token,
  });
  ```

- On app start, check for token and redirect appropriately:
  ```ts
  const { value } = await Preferences.get({ key: 'auth_token' });
  if (value) {
    // redirect to Home
  } else {
    // redirect to Login
  }
  ```

---

### 🏠 Post-login UI Structure

#### Home Page (Default view after login)
- Currently empty, placeholder for future features.

#### Side Menu (Drawer)
Accessible after login.

##### Menu Items:
1. **Home** – (default, linked to `/home`)
2. **Map** – `/map`
3. **List** – `/list`
4. **Rapports** – `/rapports`

Each menu item should navigate to a corresponding Vue route and component.

---

### 🗂 Directory Structure (suggested)
```
src/
├── main.ts
├── App.vue
├── router/
│   └── index.ts
├── views/
│   ├── Login.vue
│   ├── Home.vue
│   ├── Map.vue
│   ├── List.vue
│   └── Rapports.vue
├── components/
│   └── SideMenu.vue
└── services/
    └── authService.ts
```

---

### 🌐 Routes
```ts
{
  path: '/login',
  component: Login,
  meta: { requiresAuth: false }
},
{
  path: '/home',
  component: Home,
  meta: { requiresAuth: true }
},
{
  path: '/map',
  component: Map,
  meta: { requiresAuth: true }
},
{
  path: '/list',
  component: List,
  meta: { requiresAuth: true }
},
{
  path: '/rapports',
  component: Rapports,
  meta: { requiresAuth: true }
}
```

Add a route guard to check for token presence on routes with `requiresAuth: true`.


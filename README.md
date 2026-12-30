<div align="center">

# 🎫 TicketBari
### **Role-Based Multi-Modal Ticket Booking & Moderation Platform**

<p>
  <a href="https://ticketbari-client-psi.vercel.app">
    <img src="https://img.shields.io/badge/🚀%20LIVE%20CLIENT-ticketbari--client--psi.vercel.app-050505?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Client" />
  </a>
  <a href="https://ticketbari-server-iota.vercel.app">
    <img src="https://img.shields.io/badge/⚡%20API%20SERVER-ticketbari--server--iota.vercel.app-0F172A?style=for-the-badge&logo=node.js&logoColor=68A063" alt="API Server" />
  </a>
</p>

<p>
  <a href="https://ticketbari-client-psi.vercel.app"><strong>🌐 Live Client</strong></a> ·
  <a href="https://ticketbari-server-iota.vercel.app"><strong>🔌 API Server</strong></a> ·
  <a href="https://github.com/samiulmustakim/Ticketbari_Client.git"><strong>📦 Client Repo</strong></a> ·
  <a href="https://github.com/samiulmustakim/Ticketbari_Server"><strong>🛠️ Server Repo</strong></a>
</p>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,50:312E81,100:020617&height=18&section=footer" width="100%" alt="" />

</div>

<br />

## 🎯 Purpose

> **TicketBari** is a full-stack MERN/Next.js ticket booking system for **Bus, Train, Launch, and Flight** travel. It streamlines ticket discovery, vendor-to-admin listing moderation, booking approval workflows, Stripe checkout with stock deduction, and fraud-vendor controls across **User**, **Vendor**, and **Admin** dashboards.

---

## 🌐 Live URL

| Target | Endpoint |
| :--- | :--- |
| **Client (Production)** | https://ticketbari-client-psi.vercel.app |
| **Server / API** | https://ticketbari-server-iota.vercel.app |

---

## ✨ Key Features

<table>
  <tr>
    <td width="34%" valign="top">
      <strong>🧭 Catalog &amp; Discovery</strong><br/>
      Search, filter, sort, and paginate approved tickets, plus <strong>Latest Tickets</strong> and an <strong>Advertisement</strong> spotlight (up to 6 items).
    </td>
    <td width="33%" valign="top">
      <strong>🔐 Authentication &amp; OAuth</strong><br/>
      Hybrid <strong>BetterAuth + JWT</strong> authentication with <strong>Google OAuth</strong> callback sync and protected dashboard routing.
    </td>
    <td width="33%" valign="top">
      <strong>🛡️ Booking &amp; Stock Integrity</strong><br/>
      <code>pending</code> &rarr; <code>accepted</code> &rarr; Stripe <code>paid</code> flow with automatic ticket-stock decrement and fraud-vendor inventory hiding.
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <strong>🎛️ Role-Based Dashboards</strong>
      <ul>
        <li><strong>User:</strong> Book tickets, track status, complete <strong>Stripe</strong> payments after approval, and review transaction receipts.</li>
        <li><strong>Vendor:</strong> Add tickets (<code>pending</code> by default), accept/reject incoming bookings (<code>Requested Bookings</code>), and monitor revenue.</li>
        <li><strong>Admin:</strong> Moderate vendor listings (<code>Manage Tickets</code>), manage users &amp; fraud flags, and curate advertised tickets.</li>
      </ul>
    </td>
    <td valign="top">
      <strong>🎨 Modern UI</strong><br/>
      Responsive dark/light experience powered by Tailwind CSS v4, Framer Motion, Recharts, and Swiper.
    </td>
  </tr>
</table>

---

## 📦 npm Packages Used

<details open>
<summary><strong>🖥️ Client (<code>ticketbari-client</code>)</strong></summary>
<br/>

`next` (`16.5.3`), `react` (`19.3.1`), `react-dom` (`19.3.1`), `better-auth` (`^1.7.32`), `mongodb` (`^7.10.1`), `axios` (`^1.23.0`), `@stripe/stripe-js` (`^10.5.1`), `@stripe/react-stripe-js` (`^8.0.1`), `react-hook-form` (`^7.94.0`), `framer-motion` (`^15.0.3`), `recharts` (`^3.11.3`), `swiper` (`^14.5.0`), `lucide-react` (`^1.96.0`), `clsx` (`^2.1.1`), `tailwind-merge` (`^3.7.3`)

</details>

<details open>
<summary><strong>⚙️ Server (<code>ticketbari-server</code>)</strong></summary>
<br/>

`express` (`^5.3.0`), `mongoose` (`^9.13.7`), `dotenv` (`^18.0.10`), `cors` (`^2.8.6`), `cookie-parser` (`^1.4.7`), `bcryptjs` (`^3.0.3`), `jsonwebtoken` (`^9.0.3`), `stripe` (`^23.4.0`) · *Dev:* `nodemon` (`^3.1.14`)

</details>
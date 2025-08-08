# EventFlow - Authentication & Ticketing Features

## Fitur yang Ditambahkan

### 1. Sistem Autentikasi (Login & Register)

#### Halaman Login (`/login`)
- Form login dengan email dan password
- Demo credentials:
  - Admin: `admin@eventflow.com` (any password)
  - User: email lainnya (any password)
- Redirect otomatis setelah login berhasil
- Link ke halaman register

#### Halaman Register (`/register`)
- Form registrasi dengan nama lengkap, email, phone, password
- Konfirmasi password
- Auto-login setelah registrasi berhasil
- Link ke halaman login

### 2. Header Navigation Updates

#### Untuk User yang Belum Login:
- Tombol "Login" dan "Register" di header
- Tombol "Login to Buy" menggantikan "Buy Ticket"
- Banner buttons redirect ke login

#### Untuk User yang Sudah Login:
- Greeting message dengan nama user
- Tombol "Logout"
- Tombol "Buy Ticket" aktif dan mengarah ke `/tickets`

#### Untuk Admin:
- Menu "Admin" muncul di navigation
- Akses ke dashboard admin di `/admin`

### 3. Sistem Ticketing

#### Halaman Tickets (`/tickets`)
- 3 jenis tiket: Regular (Rp 150.000), VIP (Rp 300.000), Student (Rp 75.000)
- Quantity selector untuk setiap jenis tiket
- Order summary dengan total harga
- Tombol "Proceed to Checkout" (hanya untuk user yang login)

#### Halaman Checkout (`/checkout`)
- Form billing information
- Pilihan metode pembayaran (Credit Card, Bank Transfer, E-Wallet)
- Order summary di sidebar
- Processing fee Rp 5.000
- Simulasi payment processing

#### Halaman Order Success (`/order-success`)
- Konfirmasi pesanan berhasil
- Detail order lengkap
- Informasi customer
- Next steps untuk customer
- Link untuk buy more tickets atau kembali ke home

### 4. Admin Dashboard (`/admin`)
- Hanya bisa diakses oleh admin
- Statistics cards: Total Orders, Revenue, Tickets Sold
- Tabel semua orders dengan detail lengkap
- Responsive design

### 5. Context & State Management

#### AuthContext
- Global state untuk authentication
- Functions: login, logout, isAuthenticated, isAdmin
- Persistent login dengan localStorage
- Auto-redirect untuk protected routes

#### Data Storage
- Orders disimpan di localStorage (untuk demo)
- User session persistent
- Order history tracking

## Cara Menggunakan

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Test Authentication**
   - Kunjungi `/login`
   - Login sebagai admin: `admin@eventflow.com`
   - Atau register akun baru

3. **Test Ticketing Flow**
   - Login terlebih dahulu
   - Kunjungi `/tickets`
   - Pilih tiket dan quantity
   - Checkout dengan informasi billing
   - Lihat konfirmasi di order success

4. **Test Admin Dashboard**
   - Login sebagai admin
   - Kunjungi `/admin`
   - Lihat statistics dan orders

## Fitur Keamanan

- Protected routes (redirect ke login jika belum login)
- Role-based access (admin only untuk dashboard)
- Form validation
- Error handling

## Responsive Design

- Mobile-friendly authentication forms
- Responsive header navigation
- Mobile-optimized tables dan cards
- Touch-friendly buttons

## Next Steps untuk Production

1. Integrate dengan backend API
2. Implement real payment gateway
3. Add email notifications
4. Add order tracking
5. Implement real database storage
6. Add more security features (JWT, password hashing)
7. Add order management features untuk admin
8. Add ticket QR codes
9. Add event management untuk admin
10. Add user profile management

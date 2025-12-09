# EventFlow - Event Management Platform

EventFlow adalah platform manajemen event modern yang dibangun dengan Next.js, MySQL, dan teknologi web terdepan.

## 🚀 Fitur Utama

- **Sistem Autentikasi**: Login dan register dengan role admin/user
- **Manajemen Event**: CRUD event dengan detail lengkap
- **Sistem Ticketing**: Pembelian tiket dengan berbagai jenis dan harga
- **Transaksi**: Sistem pembayaran dengan multiple payment methods
- **Admin Dashboard**: Panel admin untuk monitoring transaksi dan user
- **Responsive Design**: Tampilan yang optimal di semua device

## 📋 Prerequisites

- Node.js 18+ 
- MySQL 5.7+
- npm atau yarn

## 🛠️ Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd eventflow
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Database

#### Option A: Automated Setup
```bash
# Jalankan script setup
chmod +x setup-database.sh
./setup-database.sh
```

#### Option B: Manual Setup
```bash
# 1. Start MySQL service
sudo systemctl start mysql  # Linux
brew services start mysql   # macOS

# 2. Login ke MySQL
mysql -u root -p

# 3. Buat database
CREATE DATABASE eventflow_db;
USE eventflow_db;

# 4. Import schema
source lib/schema.sql;

# 5. Keluar dari MySQL
exit;
```

### 4. Environment Configuration
Buat file `.env.local` di root project:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=eventflow_db
DB_PORT=3306

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3005
NEXTAUTH_SECRET=your-secret-key-here
```

### 5. Initialize Sample Data
```bash
# Via API
curl -X POST http://localhost:3005/api/database/init

# Atau via script
node lib/init-db.js
```

### 6. Start Development Server
```bash
npm run dev
```

Aplikasi akan berjalan di **http://localhost:3005**

## 🔑 Demo Credentials

Setelah setup berhasil, Anda bisa menggunakan:

- **Admin**: `admin@eventflow.com` (password: any)
- **User**: any email (password: any)

## 🧪 Testing

### Test Register
1. Buka http://localhost:3005/register
2. Isi form register dengan data lengkap
3. Submit form
4. Cek database: `SELECT * FROM users;`

### Test Transaction
1. Login dengan user yang sudah register
2. Buka http://localhost:3005/tickets
3. Pilih tiket dan quantity
4. Proceed to checkout
5. Isi form billing information
6. Submit payment
7. Cek database: `SELECT * FROM transactions;`

## 🔧 Troubleshooting

### Database Connection Issues

#### Error: "ER_ACCESS_DENIED_ERROR"
```bash
# Login ke MySQL sebagai root
mysql -u root -p

# Buat user baru atau reset password
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'new_password';
FLUSH PRIVILEGES;
```

#### Error: "ECONNREFUSED"
```bash
# Cek status MySQL
sudo systemctl status mysql

# Start MySQL jika tidak running
sudo systemctl start mysql
```

#### Error: "ER_BAD_DB_ERROR"
```bash
# Buat database jika belum ada
mysql -u root -p
CREATE DATABASE eventflow_db;
```

### Data Not Saving Issues

Jika data register atau transaksi tidak tersimpan:

1. **Cek Database Connection**
   ```bash
   # Test koneksi database
   mysql -u root -p eventflow_db
   ```

2. **Cek API Endpoints**
   ```bash
   # Test users API
curl -X GET http://localhost:3005/api/users

# Test transactions API
curl -X GET http://localhost:3005/api/transactions
   ```

3. **Cek Environment Variables**
   - Pastikan `.env.local` sudah benar
   - Restart development server: `npm run dev`

4. **Cek Console Logs**
   - Buka browser developer tools
   - Cek console untuk error JavaScript
   - Cek network tab untuk API calls

## 📁 Project Structure

```
eventflow/
├── app/
│   ├── api/                 # API routes
│   ├── admin/              # Admin dashboard
│   ├── login/              # Login page
│   ├── register/           # Register page
│   ├── tickets/            # Ticket selection
│   ├── checkout/           # Checkout process
│   └── order-success/      # Order confirmation
├── components/             # React components
├── contexts/              # React contexts
├── lib/                   # Database & utilities
├── public/                # Static assets
└── setup-database.sh      # Database setup script
```

## 🗄️ Database Schema

### Tables
- **users**: User accounts dengan role admin/user
- **participants**: Informasi peserta event
- **events**: Data event yang diselenggarakan
- **ticket_types**: Jenis tiket untuk setiap event
- **transactions**: Transaksi pembelian tiket
- **settings**: Pengaturan organisasi
- **media**: Gambar dan video website

### Sample Data
Setelah initialization, database akan berisi:
- 2 sample events
- 5 sample ticket types
- 1 admin user
- Default settings

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Manual Deployment
1. Build project: `npm run build`
2. Start production: `npm start`
3. Setup production database
4. Configure environment variables

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push branch: `git push origin feature-name`
5. Submit pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

Jika mengalami masalah:

1. Cek [DATABASE_SETUP.md](./DATABASE_SETUP.md) untuk troubleshooting database
2. Cek [AUTHENTICATION_FEATURES.md](./AUTHENTICATION_FEATURES.md) untuk fitur autentikasi
3. Buat issue di repository
4. Hubungi tim development

---

**EventFlow** - Platform manajemen event terdepan di Indonesia 🎉

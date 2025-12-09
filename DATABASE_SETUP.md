# EventFlow Database Setup Guide

## Masalah yang Ditemukan

Berdasarkan analisis kode, ditemukan beberapa masalah yang menyebabkan data register dan transaksi tidak tersimpan di database:

### 1. **Register Page Tidak Memanggil API**
- Register page sebelumnya hanya menggunakan simulasi API call
- Data user tidak benar-benar disimpan ke database
- **SOLUSI**: Sudah diperbaiki untuk memanggil API `/api/users`

### 2. **Checkout Page Tidak Menyimpan Transaksi**
- Checkout page hanya menyimpan ke localStorage
- Transaksi tidak tersimpan ke database
- **SOLUSI**: Sudah diperbaiki untuk memanggil API `/api/transactions`

### 3. **Konfigurasi Database Salah**
- Port database menggunakan 5432 (PostgreSQL) bukan 3306 (MySQL)
- **SOLUSI**: Sudah diperbaiki ke port 3306

## Langkah Setup Database

### 1. **Install MySQL**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server

# macOS (dengan Homebrew)
brew install mysql

# Windows
# Download dari https://dev.mysql.com/downloads/mysql/
```

### 2. **Start MySQL Service**
```bash
# Ubuntu/Debian
sudo systemctl start mysql
sudo systemctl enable mysql

# macOS
brew services start mysql

# Windows
# Start dari Services atau MySQL Installer
```

### 3. **Setup Database**
```bash
# Jalankan script setup
chmod +x setup-database.sh
./setup-database.sh
```

### 4. **Manual Setup (Alternatif)**
```bash
# Login ke MySQL
mysql -u root -p

# Buat database
CREATE DATABASE eventflow_db;
USE eventflow_db;

# Import schema
source lib/schema.sql;

# Keluar dari MySQL
exit;
```

### 5. **Konfigurasi Environment Variables**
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

### 6. **Install Dependencies**
```bash
npm install mysql2 bcryptjs
```

### 7. **Start Development Server**
```bash
npm run dev
```

## Testing Database Connection

### 1. **Test Register**
1. Buka http://localhost:3005/register
2. Isi form register dengan data lengkap
3. Submit form
4. Cek database: `SELECT * FROM users;`
5. Cek participants: `SELECT * FROM participants;`

### 2. **Test Transaction**
1. Login dengan user yang sudah register
2. Buka http://localhost:3005/tickets
3. Pilih tiket dan quantity
4. Proceed to checkout
5. Isi form billing information
6. Submit payment
7. Cek database: `SELECT * FROM transactions;`

## Troubleshooting

### **Error: "ER_ACCESS_DENIED_ERROR"**
```bash
# Login ke MySQL sebagai root
mysql -u root -p

# Buat user baru atau reset password
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'new_password';
FLUSH PRIVILEGES;
```

### **Error: "ECONNREFUSED"**
```bash
# Cek status MySQL
sudo systemctl status mysql

# Start MySQL jika tidak running
sudo systemctl start mysql
```

### **Error: "ER_BAD_DB_ERROR"**
```bash
# Buat database jika belum ada
mysql -u root -p
CREATE DATABASE eventflow_db;
```

### **Error: "Table doesn't exist"**
```bash
# Import schema
mysql -u root -p eventflow_db < lib/schema.sql
```

## Verifikasi Setup

### 1. **Cek Database Tables**
```sql
USE eventflow_db;
SHOW TABLES;
```

### 2. **Cek API Endpoints**
```bash
# Test users API
curl -X GET http://localhost:3005/api/users

# Test participants API
curl -X GET http://localhost:3005/api/participants

# Test transactions API
curl -X GET http://localhost:3005/api/transactions
```

### 3. **Cek Logs**
```bash
# Cek console logs di browser developer tools
# Cek terminal logs saat menjalankan npm run dev
```

## Demo Credentials

Setelah setup berhasil, Anda bisa menggunakan:

- **Admin**: admin@eventflow.com (password: any)
- **User**: any email (password: any)

## Next Steps

1. **Customize Event Data**: Update events table dengan data event Anda
2. **Configure Payment**: Setup payment gateway integration
3. **Email Notifications**: Configure email service
4. **File Upload**: Setup media upload functionality
5. **Security**: Implement proper authentication with NextAuth.js

## Support

Jika masih mengalami masalah:

1. Cek error logs di terminal
2. Cek browser console untuk error JavaScript
3. Verifikasi koneksi database
4. Pastikan semua environment variables sudah benar
5. Restart development server: `npm run dev`

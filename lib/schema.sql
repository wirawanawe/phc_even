-- EventFlow Database Schema
-- Created for event management system

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS eventflow_db;
USE eventflow_db;

-- Users table with admin and user roles
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Participants table - connected to users but with additional participant info
CREATE TABLE participants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    postal_code VARCHAR(10),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    dietary_restrictions TEXT,
    special_needs TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Events table
CREATE TABLE events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    venue VARCHAR(255),
    address TEXT,
    capacity INT,
    current_registrations INT DEFAULT 0,
    status ENUM('draft', 'published', 'cancelled', 'completed') DEFAULT 'draft',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Ticket types table
CREATE TABLE ticket_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    quantity_available INT NOT NULL,
    quantity_sold INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Transactions table for ticket purchases
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    participant_id INT,
    event_id INT NOT NULL,
    ticket_type_id INT NOT NULL,
    quantity INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('credit_card', 'bank_transfer', 'e_wallet', 'cash') NOT NULL,
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    transaction_id VARCHAR(100) UNIQUE,
    order_number VARCHAR(50) UNIQUE,
    billing_info JSON,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (participant_id) REFERENCES participants(id) ON DELETE SET NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id) ON DELETE CASCADE
);

-- Settings table for organization information
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type ENUM('text', 'number', 'boolean', 'json', 'file') DEFAULT 'text',
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Media table for images and videos
CREATE TABLE media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INT,
    mime_type VARCHAR(100),
    media_type ENUM('image', 'video', 'document', 'audio') NOT NULL,
    alt_text VARCHAR(255),
    title VARCHAR(255),
    description TEXT,
    page_section VARCHAR(100), -- e.g., 'home_banner', 'about_gallery', 'event_details'
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Event media relationship table
CREATE TABLE event_media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    media_id INT NOT NULL,
    media_role ENUM('banner', 'gallery', 'document', 'video') DEFAULT 'gallery',
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (media_id) REFERENCES media(id) ON DELETE CASCADE,
    UNIQUE KEY unique_event_media (event_id, media_id, media_role)
);

-- Insert default settings
INSERT INTO settings (setting_key, setting_value, setting_type, description, is_public) VALUES
('organization_name', 'EventFlow', 'text', 'Nama organisasi penyelenggara event', TRUE),
('organization_email', 'info@eventflow.com', 'text', 'Email utama organisasi', TRUE),
('organization_phone', '+62 21 1234 5678', 'text', 'Nomor telepon organisasi', TRUE),
('organization_address', 'Jl. Sudirman No. 123, Jakarta Pusat', 'text', 'Alamat organisasi', TRUE),
('organization_website', 'https://eventflow.com', 'text', 'Website organisasi', TRUE),
('social_media', '{"facebook":"https://facebook.com/eventflow","instagram":"https://instagram.com/eventflow","twitter":"https://twitter.com/eventflow","linkedin":"https://linkedin.com/company/eventflow"}', 'json', 'Social media links', TRUE),
('map_coordinates', '{"lat":-6.2088,"lng":106.8456}', 'json', 'Koordinat peta lokasi organisasi', TRUE),
('logo_url', '/assets/images/logo.png', 'text', 'URL logo organisasi', TRUE),
('favicon_url', '/assets/images/favicon.ico', 'text', 'URL favicon website', TRUE),
('site_title', 'EventFlow - Event Management Platform', 'text', 'Judul website', TRUE),
('site_description', 'Platform manajemen event terdepan di Indonesia', 'text', 'Deskripsi website', TRUE),
('contact_info', '{"whatsapp":"+62 812-3456-7890","telegram":"@eventflow_support"}', 'json', 'Informasi kontak tambahan', TRUE),
('payment_settings', '{"processing_fee":5000,"currency":"IDR","supported_methods":["credit_card","bank_transfer","e_wallet"]}', 'json', 'Pengaturan pembayaran', FALSE),
('email_settings', '{"smtp_host":"smtp.gmail.com","smtp_port":587,"smtp_user":"noreply@eventflow.com","smtp_pass":"","from_name":"EventFlow","from_email":"noreply@eventflow.com"}', 'json', 'Pengaturan email', FALSE),
('background_page_header', '/assets/images/backgrounds/page-header-bg.jpg', 'text', 'Background image untuk page header', TRUE),
('background_contact_section', '/assets/images/backgrounds/service-details-get-touch-bg.jpg', 'text', 'Background image untuk halaman contact', TRUE),
('background_cta_section', 'linear-gradient(90deg, #4A0AB4 0%, #B20D5D 100%)', 'text', 'Background CTA section', TRUE),
('background_auth_section', 'radial-gradient(1200px 500px at 10% 10%, rgba(99,102,241,.15), transparent), radial-gradient(1000px 400px at 90% 10%, rgba(236,72,153,.15), transparent), linear-gradient(180deg, #0b0d17 0%, #0b0d17 100%)', 'text', 'Background halaman login & register', FALSE),
('home_banner_slides', '[{"subtitle":"The Events","titleLine1":"Celebrate","highlightLine":"Life\'s Special","titleLine2":"Moments","ctaLabel":"Purchase Ticket","ctaLink":"/tickets","image":"/assets/images/resources/main-slider-two-img-1-1.jpg","shapes":["/assets/images/shapes/main-slider-two-shape-1.png","/assets/images/shapes/main-slider-two-shape-2.png","/assets/images/shapes/main-slider-two-shape-3.png"]},{"subtitle":"Premium Events","titleLine1":"Inspire","highlightLine":"Communities","titleLine2":"Together","ctaLabel":"Explore Events","ctaLink":"/tickets","image":"/assets/images/resources/main-slider-two-img-1-2.jpg","shapes":["/assets/images/shapes/main-slider-two-shape-1.png","/assets/images/shapes/main-slider-two-shape-2.png","/assets/images/shapes/main-slider-two-shape-3.png"]},{"subtitle":"Next Experience","titleLine1":"Build","highlightLine":"Meaningful","titleLine2":"Connections","ctaLabel":"Join Community","ctaLink":"/register","image":"/assets/images/resources/main-slider-two-img-1-3.jpg","shapes":["/assets/images/shapes/main-slider-two-shape-1.png","/assets/images/shapes/main-slider-two-shape-2.png","/assets/images/shapes/main-slider-two-shape-3.png"]}]', 'json', 'Konfigurasi slide hero homepage', TRUE);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_participants_user_id ON participants(user_id);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_dates ON events(start_date, end_date);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(payment_status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_media_type ON media(media_type);
CREATE INDEX idx_media_page_section ON media(page_section);
CREATE INDEX idx_settings_key ON settings(setting_key);

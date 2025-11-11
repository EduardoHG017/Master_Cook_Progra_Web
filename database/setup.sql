-- MySQL 8.0 compatible
-- Mastercook Academy Database Setup Script
-- Este script configura todas las bases de datos y datos iniciales

-- 🔧 Configuración estricta MySQL 8.0
SET sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';
SET foreign_key_checks = 1;
SET autocommit = 1;

-- ============================================
-- CONFIGURACIÓN DE USUARIOS SERVICE
-- ============================================
CREATE DATABASE IF NOT EXISTS mastercook_users 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
USE mastercook_users;

-- Tabla de usuarios
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role ENUM('user', 'instructor', 'admin') DEFAULT 'user',
    status ENUM('active', 'inactive', 'suspended', 'pending') DEFAULT 'pending',
    emailVerified BOOLEAN DEFAULT FALSE,
    emailVerificationToken VARCHAR(255),
    passwordResetToken VARCHAR(255),
    passwordResetExpires DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_status (status),
    INDEX idx_role (role),
    INDEX idx_email_verification_token (emailVerificationToken),
    INDEX idx_password_reset_token (passwordResetToken)
);

-- Tabla de tokens de refresh
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL,
    token VARCHAR(500) NOT NULL,
    expiresAt DATETIME NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (userId),
    INDEX idx_token (token),
    INDEX idx_expires_at (expiresAt)
);

-- ============================================
-- CONFIGURACIÓN DE WORKSHOPS SERVICE
-- ============================================
CREATE DATABASE IF NOT EXISTS mastercook_workshops 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE mastercook_workshops;

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_active (isActive)
);

-- Tabla de talleres
CREATE TABLE IF NOT EXISTS workshops (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    chef VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    maxCapacity INT NOT NULL,
    currentCapacity INT DEFAULT 0,
    duration INT NOT NULL COMMENT 'Duración en minutos',
    level ENUM('basico', 'intermedio', 'avanzado') NOT NULL,
    categoryId VARCHAR(36),
    startDateTime DATETIME NOT NULL,
    endDateTime DATETIME GENERATED ALWAYS AS (DATE_ADD(startDateTime, INTERVAL duration MINUTE)) STORED,
    status ENUM('active', 'cancelled', 'completed') DEFAULT 'active',
    instructorId VARCHAR(36) COMMENT 'ID del instructor desde users service',
    imageUrl VARCHAR(500),
    requirements TEXT,
    includes TEXT COMMENT 'Lo que incluye el taller',
    location VARCHAR(255),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_start_date (startDateTime),
    INDEX idx_status (status),
    INDEX idx_level (level),
    INDEX idx_category (categoryId),
    INDEX idx_instructor (instructorId),
    INDEX idx_price (price)
);

-- Tabla de imágenes de talleres
CREATE TABLE IF NOT EXISTS workshop_images (
    id VARCHAR(36) PRIMARY KEY,
    workshopId VARCHAR(36) NOT NULL,
    imageUrl VARCHAR(500) NOT NULL,
    altText VARCHAR(255),
    isPrimary BOOLEAN DEFAULT FALSE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (workshopId) REFERENCES workshops(id) ON DELETE CASCADE,
    INDEX idx_workshop_id (workshopId),
    INDEX idx_primary (isPrimary)
);

-- ============================================
-- CONFIGURACIÓN DE RESERVATIONS SERVICE
-- ============================================
CREATE DATABASE IF NOT EXISTS mastercook_reservations 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE mastercook_reservations;

-- Tabla de reservas
CREATE TABLE IF NOT EXISTS reservations (
    id VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL COMMENT 'ID del usuario desde users service',
    workshopId VARCHAR(36) NOT NULL COMMENT 'ID del taller desde workshops service',
    participants INT NOT NULL DEFAULT 1,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    specialRequests TEXT,
    totalAmount DECIMAL(10,2) NOT NULL,
    discountApplied DECIMAL(10,2) DEFAULT 0,
    finalAmount DECIMAL(10,2) GENERATED ALWAYS AS (totalAmount - discountApplied) STORED,
    reservationDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    confirmationDate DATETIME,
    cancellationDate DATETIME,
    cancellationReason TEXT,
    attendanceConfirmed BOOLEAN DEFAULT FALSE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (userId),
    INDEX idx_workshop_id (workshopId),
    INDEX idx_status (status),
    INDEX idx_reservation_date (reservationDate),
    INDEX idx_total_amount (totalAmount),
    UNIQUE KEY unique_user_workshop (userId, workshopId)
);

-- Tabla de participantes de reserva
CREATE TABLE IF NOT EXISTS reservation_participants (
    id VARCHAR(36) PRIMARY KEY,
    reservationId VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    dietaryRestrictions TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (reservationId) REFERENCES reservations(id) ON DELETE CASCADE,
    INDEX idx_reservation_id (reservationId)
);

-- Tabla de cupones de descuento
CREATE TABLE IF NOT EXISTS discount_coupons (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discountType ENUM('percentage', 'fixed') NOT NULL,
    discountValue DECIMAL(10,2) NOT NULL,
    minAmount DECIMAL(10,2) DEFAULT 0,
    maxUses INT DEFAULT NULL,
    usedCount INT DEFAULT 0,
    validFrom DATETIME NOT NULL,
    validTo DATETIME NOT NULL,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_code (code),
    INDEX idx_active (isActive),
    INDEX idx_valid_dates (validFrom, validTo)
);

-- ============================================
-- CONFIGURACIÓN DE PAYMENTS SERVICE
-- ============================================
CREATE DATABASE IF NOT EXISTS mastercook_payments 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE mastercook_payments;

-- Tabla de pagos
CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(36) PRIMARY KEY,
    reservationId VARCHAR(36) NOT NULL COMMENT 'ID de la reserva desde reservations service',
    userId VARCHAR(36) NOT NULL COMMENT 'ID del usuario desde users service',
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    paymentMethod ENUM('credit_card', 'debit_card', 'paypal', 'bank_transfer') NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transactionId VARCHAR(255) UNIQUE,
    externalTransactionId VARCHAR(255) COMMENT 'ID del procesador de pagos externo',
    paymentGateway VARCHAR(50) COMMENT 'Stripe, PayPal, etc.',
    failureReason TEXT,
    processedAt DATETIME,
    refundedAt DATETIME,
    refundAmount DECIMAL(10,2),
    refundReason TEXT,
    metadata JSON COMMENT 'Datos adicionales del pago',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_reservation_id (reservationId),
    INDEX idx_user_id (userId),
    INDEX idx_status (status),
    INDEX idx_transaction_id (transactionId),
    INDEX idx_processed_at (processedAt),
    INDEX idx_payment_method (paymentMethod)
);

-- Tabla de histórico de estados de pago
CREATE TABLE IF NOT EXISTS payment_status_history (
    id VARCHAR(36) PRIMARY KEY,
    paymentId VARCHAR(36) NOT NULL,
    fromStatus ENUM('pending', 'processing', 'completed', 'failed', 'refunded'),
    toStatus ENUM('pending', 'processing', 'completed', 'failed', 'refunded') NOT NULL,
    reason TEXT,
    changedBy VARCHAR(36) COMMENT 'Usuario que realizó el cambio',
    changedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (paymentId) REFERENCES payments(id) ON DELETE CASCADE,
    INDEX idx_payment_id (paymentId),
    INDEX idx_changed_at (changedAt)
);

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Insertar categorías en workshops
USE mastercook_workshops;

INSERT IGNORE INTO categories (id, name, description) VALUES
('cat-001', 'Pasta', 'Talleres especializados en la preparación de pasta fresca y salsas tradicionales'),
('cat-002', 'Repostería', 'Cursos de repostería desde básico hasta avanzado'),
('cat-003', 'Cocina Internacional', 'Explora sabores del mundo con nuestros talleres internacionales'),
('cat-004', 'Carnes y Parrilla', 'Técnicas de cocción de carnes y manejo de parrilla'),
('cat-005', 'Cocina Vegetariana', 'Deliciosas opciones plant-based y técnicas vegetarianas'),
('cat-006', 'Maridaje y Vinos', 'Aprende a maridar comidas con los mejores vinos'),
('cat-007', 'Cocina Molecular', 'Técnicas modernas de gastronomía molecular'),
('cat-008', 'Panadería', 'Desde panes básicos hasta técnicas artesanales avanzadas');

-- Insertar talleres de ejemplo
INSERT IGNORE INTO workshops (id, title, description, chef, price, maxCapacity, duration, level, categoryId, startDateTime, instructorId, location) VALUES
('ws-001', 'Pasta Fresca Italiana', 'Aprende a hacer pasta desde cero con técnicas tradicionales de la nonna. Incluye preparación de masa, corte y 3 tipos de salsa.', 'Chef Marco Antonelli', 75.00, 12, 180, 'intermedio', 'cat-001', '2024-02-15 10:00:00', 'usr-instructor-001', 'Cocina Principal'),
('ws-002', 'Repostería Francesa Básica', 'Introducción a los clásicos de la repostería francesa: macarons, éclairs y tartas básicas.', 'Chef Marie Dubois', 85.00, 10, 240, 'basico', 'cat-002', '2024-02-16 09:00:00', 'usr-instructor-002', 'Cocina de Repostería'),
('ws-003', 'Sushi y Cocina Japonesa', 'Taller completo de preparación de sushi, desde el arroz perfecto hasta rolls especiales.', 'Chef Hiroshi Tanaka', 120.00, 8, 210, 'avanzado', 'cat-003', '2024-02-17 11:00:00', 'usr-instructor-003', 'Cocina Japonesa'),
('ws-004', 'Asado Argentino Perfecto', 'Técnicas de parrilla y cortes de carne para lograr el asado perfecto.', 'Chef Carlos Mendez', 95.00, 15, 300, 'intermedio', 'cat-004', '2024-02-18 12:00:00', 'usr-instructor-004', 'Terraza con Parrilla'),
('ws-005', 'Cocina Vegana Gourmet', 'Platos sofisticados 100% vegetales que sorprenderán tu paladar.', 'Chef Ana Verde', 70.00, 14, 150, 'intermedio', 'cat-005', '2024-02-19 14:00:00', 'usr-instructor-005', 'Cocina Verde'),
('ws-006', 'Pan Artesanal y Fermentación', 'Técnicas de panadería artesanal con fermentación larga y masa madre.', 'Chef Roberto Silva', 60.00, 12, 360, 'avanzado', 'cat-008', '2024-02-20 08:00:00', 'usr-instructor-006', 'Panadería');

-- Insertar cupones de descuento en reservations
USE mastercook_reservations;

INSERT IGNORE INTO discount_coupons (id, code, discountType, discountValue, minAmount, maxUses, validFrom, validTo) VALUES
('coup-001', 'WELCOME10', 'percentage', 10.00, 50.00, 100, '2024-01-01 00:00:00', '2024-12-31 23:59:59'),
('coup-002', 'EARLY25', 'fixed', 25.00, 100.00, 50, '2024-01-01 00:00:00', '2024-06-30 23:59:59'),
('coup-003', 'STUDENT15', 'percentage', 15.00, 60.00, NULL, '2024-01-01 00:00:00', '2024-12-31 23:59:59'),
('coup-004', 'FIRSTTIME20', 'percentage', 20.00, 75.00, 200, '2024-01-01 00:00:00', '2024-12-31 23:59:59');

-- ============================================
-- PROCEDIMIENTOS ÚTILES
-- ============================================

-- Procedimiento para verificar estado de servicios
USE mastercook_users;

DELIMITER //
CREATE PROCEDURE IF NOT EXISTS GetDatabasesStatus()
BEGIN
    SELECT 
        'mastercook_users' as database_name,
        COUNT(*) as total_tables,
        (SELECT COUNT(*) FROM users) as total_users
    FROM information_schema.tables 
    WHERE table_schema = 'mastercook_users'
    
    UNION ALL
    
    SELECT 
        'mastercook_workshops' as database_name,
        COUNT(*) as total_tables,
        (SELECT COUNT(*) FROM mastercook_workshops.workshops) as total_workshops
    FROM information_schema.tables 
    WHERE table_schema = 'mastercook_workshops'
    
    UNION ALL
    
    SELECT 
        'mastercook_reservations' as database_name,
        COUNT(*) as total_tables,
        (SELECT COUNT(*) FROM mastercook_reservations.reservations) as total_reservations
    FROM information_schema.tables 
    WHERE table_schema = 'mastercook_reservations'
    
    UNION ALL
    
    SELECT 
        'mastercook_payments' as database_name,
        COUNT(*) as total_tables,
        (SELECT COUNT(*) FROM mastercook_payments.payments) as total_payments
    FROM information_schema.tables 
    WHERE table_schema = 'mastercook_payments';
END //
DELIMITER ;

-- Función para generar IDs únicos
DELIMITER //
CREATE FUNCTION IF NOT EXISTS GenerateUUID() 
RETURNS VARCHAR(36)
READS SQL DATA
DETERMINISTIC
BEGIN
    RETURN UUID();
END //
DELIMITER ;

-- ============================================
-- ÍNDICES ADICIONALES PARA PERFORMANCE
-- ============================================

-- Índices compuestos para consultas frecuentes
USE mastercook_workshops;
CREATE INDEX idx_workshop_date_status ON workshops(startDateTime, status);
CREATE INDEX idx_workshop_category_level ON workshops(categoryId, level);

USE mastercook_reservations;
CREATE INDEX idx_reservation_user_status ON reservations(userId, status);
CREATE INDEX idx_reservation_date_status ON reservations(reservationDate, status);

USE mastercook_payments;
CREATE INDEX idx_payment_date_status ON payments(processedAt, status);
CREATE INDEX idx_payment_user_method ON payments(userId, paymentMethod);

-- ============================================
-- TRIGGERS PARA AUDITORIA
-- ============================================

-- Trigger para actualizar currentCapacity en workshops
USE mastercook_workshops;

DELIMITER //
CREATE TRIGGER IF NOT EXISTS update_workshop_capacity_after_reservation
AFTER INSERT ON mastercook_reservations.reservations
FOR EACH ROW
BEGIN
    UPDATE workshops 
    SET currentCapacity = (
        SELECT COALESCE(SUM(participants), 0)
        FROM mastercook_reservations.reservations 
        WHERE workshopId = NEW.workshopId 
        AND status IN ('confirmed', 'completed')
    )
    WHERE id = NEW.workshopId;
END //
DELIMITER ;

-- ============================================
-- VISTA PARA REPORTES
-- ============================================

-- Vista para estadísticas de talleres
USE mastercook_workshops;

CREATE OR REPLACE VIEW workshop_stats AS
SELECT 
    w.id,
    w.title,
    w.chef,
    w.price,
    w.maxCapacity,
    w.currentCapacity,
    c.name as category_name,
    w.status,
    w.startDateTime,
    (w.maxCapacity - w.currentCapacity) as available_spots,
    ROUND((w.currentCapacity / w.maxCapacity) * 100, 2) as occupancy_percentage
FROM workshops w
LEFT JOIN categories c ON w.categoryId = c.id
WHERE w.status = 'active';

COMMIT;
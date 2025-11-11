-- MySQL 8.0 compatible
-- Mastercook Academy Database Initialization Script

CREATE DATABASE IF NOT EXISTS `mastercook_users` 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `mastercook_workshops` 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `mastercook_reservations` 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS `mastercook_payments` 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;

-- Crear usuario específico para los microservicios (opcional)
CREATE USER IF NOT EXISTS 'mastercook_user'@'%' IDENTIFIED BY 'mastercook_password';

-- Otorgar permisos
GRANT ALL PRIVILEGES ON `mastercook_users`.* TO 'mastercook_user'@'%';
GRANT ALL PRIVILEGES ON `mastercook_workshops`.* TO 'mastercook_user'@'%';
GRANT ALL PRIVILEGES ON `mastercook_reservations`.* TO 'mastercook_user'@'%';
GRANT ALL PRIVILEGES ON `mastercook_payments`.* TO 'mastercook_user'@'%';

FLUSH PRIVILEGES;
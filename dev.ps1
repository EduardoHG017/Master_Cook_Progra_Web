# Mastercook Academy - Script de desarrollo para PowerShell
# Este script proporciona comandos útiles para el desarrollo del proyecto

# Configuración PSScriptAnalyzer - Permitir verbos descriptivos para claridad semántica
[Diagnostics.CodeAnalysis.SuppressMessage("PSUseApprovedVerbs", "Build-Images")]
[Diagnostics.CodeAnalysis.SuppressMessage("PSUseApprovedVerbs", "View-Logs")]
[Diagnostics.CodeAnalysis.SuppressMessage("PSUseApprovedVerbs", "Setup-Database")]
[Diagnostics.CodeAnalysis.SuppressMessage("PSUseApprovedVerbs", "Run-Tests")]

param(
    [Parameter(Position=0)]
    [string]$Command = "help",
    
    [Parameter(Position=1)]
    [string]$Parameter
)

# Función para imprimir mensajes coloreados
function Write-Message {
    param([string]$Message)
    Write-Host "[Mastercook] $Message" -ForegroundColor Green
}

function Write-Warning-Message {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error-Message {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

function Write-Info-Message {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

# Función de ayuda
function Show-Help {
    @"
Mastercook Academy - Script de desarrollo

USAGE:
    .\dev.ps1 [COMANDO] [OPCIONES]

COMANDOS:
    help                    Mostrar esta ayuda
    
    # Desarrollo
    dev                     Iniciar modo desarrollo (todos los servicios)
    dev-frontend            Iniciar solo el frontend en desarrollo
    dev-backend             Iniciar solo los servicios backend en desarrollo
    
    # Docker
    build                   Construir todas las imágenes Docker
    up                      Iniciar todos los servicios con Docker Compose
    down                    Detener todos los servicios
    restart                 Reiniciar todos los servicios
    logs [servicio]         Ver logs (opcional: especificar servicio)
    
    # Base de datos
    db-setup                Configurar base de datos con datos iniciales
    db-reset                Resetear base de datos (¡CUIDADO: elimina datos!)
    db-backup               Crear backup de la base de datos
    db-restore [archivo]    Restaurar backup de la base de datos
    
    # Testing
    test                    Ejecutar todos los tests
    test-unit               Ejecutar tests unitarios
    test-integration        Ejecutar tests de integración
    test-e2e                Ejecutar tests end-to-end
    
    # Código
    format                  Formatear código con Prettier
    lint                    Ejecutar linter en todos los proyectos
    fix                     Corregir problemas de linting automáticamente
    
    # Utilidades
    health                  Verificar estado de todos los servicios
    clean                   Limpiar archivos temporales y caches
    install                 Instalar dependencias en todos los proyectos
    
    # API
    api-docs                Abrir documentación de la API
    api-test                Ejecutar tests de API con Newman

EJEMPLOS:
    .\dev.ps1 dev                  # Iniciar modo desarrollo completo
    .\dev.ps1 build                # Construir todas las imágenes Docker
    .\dev.ps1 logs api-gateway     # Ver logs del API Gateway
    .\dev.ps1 test-unit            # Ejecutar solo tests unitarios

"@
}

# Verificar que Docker está instalado
function Test-Docker {
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        Write-Error-Message "Docker no está instalado. Por favor instalar Docker primero."
        exit 1
    }
    
    if (-not (Get-Command docker-compose -ErrorAction SilentlyContinue)) {
        Write-Error-Message "Docker Compose no está instalado. Por favor instalar Docker Compose primero."
        exit 1
    }
}

# Verificar que Node.js está instalado
function Test-Node {
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Error-Message "Node.js no está instalado. Por favor instalar Node.js 18+ primero."
        exit 1
    }
    
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        Write-Error-Message "npm no está instalado. Por favor instalar npm primero."
        exit 1
    }
}

# Instalar dependencias en todos los proyectos
function Install-Dependencies {
    Write-Message "Instalando dependencias en todos los servicios..."
    
    # API Gateway
    Write-Info-Message "Instalando dependencias en API Gateway..."
    Set-Location api-gateway
    npm install
    Set-Location ..
    
    # Servicios
    $services = @("users-service", "workshops-service", "reservations-service", "payments-service")
    foreach ($service in $services) {
        Write-Info-Message "Instalando dependencias en $service..."
        Set-Location "services\$service"
        npm install
        Set-Location ..\..
    }
    
    # Frontend
    Write-Info-Message "Instalando dependencias en Frontend..."
    Set-Location frontend
    npm install
    Set-Location ..
    
    Write-Message "Todas las dependencias instaladas correctamente."
}

# Modo desarrollo
function Start-Dev {
    Write-Message "Iniciando modo desarrollo..."
    Test-Docker
    docker-compose -f docker-compose.yml up --build
}

# Modo desarrollo frontend solo
function Start-DevFrontend {
    Write-Message "Iniciando modo desarrollo - Solo Frontend..."
    Test-Node
    Set-Location frontend
    npm run dev
    Set-Location ..
}

# Modo desarrollo backend solo
function Start-DevBackend {
    Write-Message "Iniciando modo desarrollo - Solo Backend..."
    Test-Docker
    docker-compose -f docker-compose.yml up --build mysql api-gateway users-service workshops-service reservations-service payments-service
}

# Construir imágenes Docker
function Build-Images {
    Write-Message "Construyendo imágenes Docker..."
    Test-Docker
    docker-compose build --no-cache
    Write-Message "Imágenes construidas correctamente."
}

# Iniciar servicios
function Start-Services {
    Write-Message "Iniciando servicios con Docker Compose..."
    Test-Docker
    docker-compose up -d
    Write-Message "Servicios iniciados. Usa '.\dev.ps1 logs' para ver logs."
}

# Detener servicios
function Stop-Services {
    Write-Message "Deteniendo servicios..."
    Test-Docker
    docker-compose down
    Write-Message "Servicios detenidos."
}

# Reiniciar servicios
function Restart-Services {
    Write-Message "Reiniciando servicios..."
    Stop-Services
    Start-Services
}

# Ver logs
function View-Logs {
    param([string]$Service)
    
    Test-Docker
    if ($Service) {
        Write-Info-Message "Mostrando logs para $Service..."
        docker-compose logs -f $Service
    } else {
        Write-Info-Message "Mostrando logs de todos los servicios..."
        docker-compose logs -f
    }
}

# Configurar base de datos
function Setup-Database {
    Write-Message "Configurando base de datos..."
    Test-Docker
    
    Write-Info-Message "Esperando que MySQL esté listo..."
    Start-Sleep -Seconds 10
    
    Write-Info-Message "Ejecutando script de configuración..."
    Get-Content "database\setup.sql" | docker-compose exec -T mysql mysql -u root -pmastercook_admin_2024
    
    Write-Message "Base de datos configurada correctamente."
}

# Resetear base de datos
function Reset-Database {
    Write-Warning-Message "¡CUIDADO! Esto eliminará todos los datos de la base de datos."
    $confirmation = Read-Host "¿Estás seguro? (y/N)"
    
    if ($confirmation -eq "y" -or $confirmation -eq "Y") {
        Write-Message "Reseteando base de datos..."
        docker-compose down -v
        docker-compose up -d mysql
        Start-Sleep -Seconds 10
        Setup-Database
        Write-Message "Base de datos reseteada."
    } else {
        Write-Info-Message "Operación cancelada."
    }
}

# Backup de base de datos
function Backup-Database {
    Write-Message "Creando backup de la base de datos..."
    Test-Docker
    
    $backupFile = "backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql"
    
    # Crear directorio backups si no existe
    if (-not (Test-Path "backups")) {
        New-Item -ItemType Directory -Path "backups"
    }
    
    docker-compose exec mysql mysqldump -u root -pmastercook_admin_2024 --all-databases > "backups\$backupFile"
    
    Write-Message "Backup creado: backups\$backupFile"
}

# Restaurar backup
function Restore-Database {
    param([string]$BackupFile)
    
    if (-not $BackupFile) {
        Write-Error-Message "Debes especificar el archivo de backup."
        exit 1
    }
    
    if (-not (Test-Path $BackupFile)) {
        Write-Error-Message "El archivo $BackupFile no existe."
        exit 1
    }
    
    Write-Message "Restaurando backup: $BackupFile"
    Get-Content $BackupFile | docker-compose exec -T mysql mysql -u root -pmastercook_admin_2024
    Write-Message "Backup restaurado correctamente."
}

# Ejecutar tests
function Run-Tests {
    Write-Message "Ejecutando todos los tests..."
    Test-Node
    
    # Tests para cada servicio
    $services = @("users-service", "workshops-service", "reservations-service", "payments-service")
    foreach ($service in $services) {
        Write-Info-Message "Ejecutando tests para $service..."
        Set-Location "services\$service"
        npm test
        Set-Location ..\..
    }
    
    # Tests del frontend
    Write-Info-Message "Ejecutando tests del frontend..."
    Set-Location frontend
    npm test
    Set-Location ..
    
    Write-Message "Todos los tests completados."
}

# Formatear código
function Format-Code {
    Write-Message "Formateando código con Prettier..."
    Test-Node
    
    Write-Info-Message "Formateando API Gateway..."
    Set-Location api-gateway
    npm run format
    Set-Location ..
    
    $services = @("users-service", "workshops-service", "reservations-service", "payments-service")
    foreach ($service in $services) {
        Write-Info-Message "Formateando $service..."
        Set-Location "services\$service"
        npm run format
        Set-Location ..\..
    }
    
    Write-Info-Message "Formateando Frontend..."
    Set-Location frontend
    npm run format
    Set-Location ..
    
    Write-Message "Código formateado correctamente."
}

# Verificar estado de servicios
function Test-Health {
    Write-Message "Verificando estado de servicios..."
    Test-Docker
    
    $services = @("mysql", "api-gateway", "users-service", "workshops-service", "reservations-service", "payments-service", "frontend")
    
    foreach ($service in $services) {
        $status = docker-compose ps $service | Select-String "Up"
        if ($status) {
            Write-Info-Message "✓ $service está funcionando"
        } else {
            Write-Warning-Message "✗ $service no está funcionando"
        }
    }
}

# Limpiar archivos temporales
function Clear-Project {
    Write-Message "Limpiando archivos temporales y caches..."
    
    # Limpiar node_modules
    Get-ChildItem -Path . -Name "node_modules" -Recurse -Directory | ForEach-Object {
        Remove-Item -Path $_ -Recurse -Force
    }
    
    # Limpiar package-lock.json
    Get-ChildItem -Path . -Name "package-lock.json" -Recurse | Remove-Item -Force
    
    # Limpiar archivos Docker
    Write-Info-Message "Limpiando imágenes Docker no utilizadas..."
    docker system prune -f
    
    Write-Message "Limpieza completada."
}

# Abrir documentación de API
function Open-ApiDocs {
    Write-Message "Abriendo documentación de la API..."
    
    # Verificar si los servicios están corriendo
    $apiGatewayStatus = docker-compose ps api-gateway | Select-String "Up"
    if (-not $apiGatewayStatus) {
        Write-Info-Message "Iniciando API Gateway..."
        docker-compose up -d api-gateway
        Start-Sleep -Seconds 10
    }
    
    Start-Process "http://localhost:3000/api/docs"
}

# Tests de API con Newman
function Test-Api {
    Write-Message "Ejecutando tests de API con Newman..."
    
    if (-not (Get-Command newman -ErrorAction SilentlyContinue)) {
        Write-Info-Message "Instalando Newman..."
        npm install -g newman
    }
    
    # Verificar que los servicios estén corriendo
    $apiGatewayStatus = docker-compose ps api-gateway | Select-String "Up"
    if (-not $apiGatewayStatus) {
        Write-Info-Message "Iniciando servicios..."
        Start-Services
        Start-Sleep -Seconds 30
    }
    
    Write-Info-Message "Ejecutando colección de Postman..."
    newman run "docs\api\postman-collection.json"
}

# Función principal
switch ($Command.ToLower()) {
    "help" { Show-Help }
    "dev" { Start-Dev }
    "dev-frontend" { Start-DevFrontend }
    "dev-backend" { Start-DevBackend }
    "build" { Build-Images }
    "up" { Start-Services }
    "down" { Stop-Services }
    "restart" { Restart-Services }
    "logs" { View-Logs -Service $Parameter }
    "db-setup" { Setup-Database }
    "db-reset" { Reset-Database }
    "db-backup" { Backup-Database }
    "db-restore" { Restore-Database -BackupFile $Parameter }
    "test" { Run-Tests }
    "format" { Format-Code }
    "health" { Test-Health }
    "clean" { Clear-Project }
    "install" { Install-Dependencies }
    "api-docs" { Open-ApiDocs }
    "api-test" { Test-Api }
    default {
        Write-Error-Message "Comando desconocido: $Command"
        Write-Info-Message "Usa '.\dev.ps1 help' para ver los comandos disponibles."
        exit 1
    }
}
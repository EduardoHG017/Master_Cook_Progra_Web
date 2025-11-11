#!/bin/bash

# Mastercook Academy - Script de desarrollo y utilidades
# Este script proporciona comandos útiles para el desarrollo del proyecto

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir mensajes coloreados
print_message() {
    echo -e "${GREEN}[Mastercook]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

# Función de ayuda
show_help() {
    cat << EOF
Mastercook Academy - Script de desarrollo

USAGE:
    $0 [COMANDO] [OPCIONES]

COMANDOS:
    help                    Mostrar esta ayuda
    
    # Desarrollo
    dev                     Iniciar modo desarrollo (todos los servicios)
    dev:frontend            Iniciar solo el frontend en desarrollo
    dev:backend             Iniciar solo los servicios backend en desarrollo
    
    # Docker
    build                   Construir todas las imágenes Docker
    up                      Iniciar todos los servicios con Docker Compose
    down                    Detener todos los servicios
    restart                 Reiniciar todos los servicios
    logs [servicio]         Ver logs (opcional: especificar servicio)
    
    # Base de datos
    db:setup                Configurar base de datos con datos iniciales
    db:reset                Resetear base de datos (¡CUIDADO: elimina datos!)
    db:backup               Crear backup de la base de datos
    db:restore [archivo]    Restaurar backup de la base de datos
    
    # Testing
    test                    Ejecutar todos los tests
    test:unit               Ejecutar tests unitarios
    test:integration        Ejecutar tests de integración
    test:e2e                Ejecutar tests end-to-end
    
    # Código
    format                  Formatear código con Prettier
    lint                    Ejecutar linter en todos los proyectos
    fix                     Corregir problemas de linting automáticamente
    
    # Utilidades
    health                  Verificar estado de todos los servicios
    clean                   Limpiar archivos temporales y caches
    install                 Instalar dependencias en todos los proyectos
    
    # API
    api:docs                Abrir documentación de la API
    api:test                Ejecutar tests de API con Postman/Newman

EJEMPLOS:
    $0 dev                  # Iniciar modo desarrollo completo
    $0 build                # Construir todas las imágenes Docker
    $0 logs api-gateway     # Ver logs del API Gateway
    $0 test:unit            # Ejecutar solo tests unitarios

EOF
}

# Verificar que Docker está instalado
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker no está instalado. Por favor instalar Docker primero."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose no está instalado. Por favor instalar Docker Compose primero."
        exit 1
    fi
}

# Verificar que Node.js está instalado
check_node() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js no está instalado. Por favor instalar Node.js 18+ primero."
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm no está instalado. Por favor instalar npm primero."
        exit 1
    fi
}

# Instalar dependencias en todos los proyectos
install_dependencies() {
    print_message "Instalando dependencias en todos los servicios..."
    
    # API Gateway
    print_info "Instalando dependencias en API Gateway..."
    cd api-gateway && npm install && cd ..
    
    # Servicios
    services=("users-service" "workshops-service" "reservations-service" "payments-service")
    for service in "${services[@]}"; do
        print_info "Instalando dependencias en $service..."
        cd services/$service && npm install && cd ../..
    done
    
    # Frontend
    print_info "Instalando dependencias en Frontend..."
    cd frontend && npm install && cd ..
    
    print_message "Todas las dependencias instaladas correctamente."
}

# Modo desarrollo
start_dev() {
    print_message "Iniciando modo desarrollo..."
    check_docker
    docker-compose -f docker-compose.yml up --build
}

# Modo desarrollo frontend solo
start_dev_frontend() {
    print_message "Iniciando modo desarrollo - Solo Frontend..."
    check_node
    cd frontend && npm run dev && cd ..
}

# Modo desarrollo backend solo
start_dev_backend() {
    print_message "Iniciando modo desarrollo - Solo Backend..."
    check_docker
    docker-compose -f docker-compose.yml up --build mysql api-gateway users-service workshops-service reservations-service payments-service
}

# Construir imágenes Docker
build_images() {
    print_message "Construyendo imágenes Docker..."
    check_docker
    docker-compose build --no-cache
    print_message "Imágenes construidas correctamente."
}

# Iniciar servicios
start_services() {
    print_message "Iniciando servicios con Docker Compose..."
    check_docker
    docker-compose up -d
    print_message "Servicios iniciados. Usa '$0 logs' para ver logs."
}

# Detener servicios
stop_services() {
    print_message "Deteniendo servicios..."
    check_docker
    docker-compose down
    print_message "Servicios detenidos."
}

# Reiniciar servicios
restart_services() {
    print_message "Reiniciando servicios..."
    stop_services
    start_services
}

# Ver logs
view_logs() {
    check_docker
    if [ -n "$1" ]; then
        print_info "Mostrando logs para $1..."
        docker-compose logs -f "$1"
    else
        print_info "Mostrando logs de todos los servicios..."
        docker-compose logs -f
    fi
}

# Configurar base de datos
setup_database() {
    print_message "Configurando base de datos..."
    check_docker
    
    print_info "Esperando que MySQL esté listo..."
    sleep 10
    
    print_info "Ejecutando script de configuración..."
    docker-compose exec mysql mysql -u root -pmastercook_admin_2024 < database/setup.sql
    
    print_message "Base de datos configurada correctamente."
}

# Resetear base de datos
reset_database() {
    print_warning "¡CUIDADO! Esto eliminará todos los datos de la base de datos."
    read -p "¿Estás seguro? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_message "Reseteando base de datos..."
        docker-compose down -v
        docker-compose up -d mysql
        sleep 10
        setup_database
        print_message "Base de datos reseteada."
    else
        print_info "Operación cancelada."
    fi
}

# Backup de base de datos
backup_database() {
    print_message "Creando backup de la base de datos..."
    check_docker
    
    backup_file="backup_$(date +%Y%m%d_%H%M%S).sql"
    docker-compose exec mysql mysqldump -u root -pmastercook_admin_2024 --all-databases > "backups/$backup_file"
    
    print_message "Backup creado: backups/$backup_file"
}

# Restaurar backup
restore_database() {
    if [ -z "$1" ]; then
        print_error "Debes especificar el archivo de backup."
        exit 1
    fi
    
    if [ ! -f "$1" ]; then
        print_error "El archivo $1 no existe."
        exit 1
    fi
    
    print_message "Restaurando backup: $1"
    docker-compose exec -T mysql mysql -u root -pmastercook_admin_2024 < "$1"
    print_message "Backup restaurado correctamente."
}

# Ejecutar tests
run_tests() {
    print_message "Ejecutando todos los tests..."
    check_node
    
    # Tests para cada servicio
    services=("users-service" "workshops-service" "reservations-service" "payments-service")
    for service in "${services[@]}"; do
        print_info "Ejecutando tests para $service..."
        cd services/$service && npm test && cd ../..
    done
    
    # Tests del frontend
    print_info "Ejecutando tests del frontend..."
    cd frontend && npm test && cd ..
    
    print_message "Todos los tests completados."
}

# Tests unitarios
run_unit_tests() {
    print_message "Ejecutando tests unitarios..."
    check_node
    
    services=("users-service" "workshops-service" "reservations-service" "payments-service")
    for service in "${services[@]}"; do
        print_info "Tests unitarios para $service..."
        cd services/$service && npm run test:unit && cd ../..
    done
}

# Tests de integración
run_integration_tests() {
    print_message "Ejecutando tests de integración..."
    check_node
    
    # Asegurarse de que los servicios estén corriendo
    if ! docker-compose ps | grep -q "Up"; then
        print_info "Iniciando servicios para tests de integración..."
        start_services
        sleep 30
    fi
    
    services=("users-service" "workshops-service" "reservations-service" "payments-service")
    for service in "${services[@]}"; do
        print_info "Tests de integración para $service..."
        cd services/$service && npm run test:integration && cd ../..
    done
}

# Tests E2E
run_e2e_tests() {
    print_message "Ejecutando tests end-to-end..."
    check_node
    
    # Asegurarse de que todos los servicios estén corriendo
    if ! docker-compose ps | grep -q "Up"; then
        print_info "Iniciando servicios para tests E2E..."
        start_services
        sleep 30
    fi
    
    cd frontend && npm run test:e2e && cd ..
}

# Formatear código
format_code() {
    print_message "Formateando código con Prettier..."
    check_node
    
    print_info "Formateando API Gateway..."
    cd api-gateway && npm run format && cd ..
    
    services=("users-service" "workshops-service" "reservations-service" "payments-service")
    for service in "${services[@]}"; do
        print_info "Formateando $service..."
        cd services/$service && npm run format && cd ../..
    done
    
    print_info "Formateando Frontend..."
    cd frontend && npm run format && cd ..
    
    print_message "Código formateado correctamente."
}

# Ejecutar linter
run_lint() {
    print_message "Ejecutando linter..."
    check_node
    
    services=("users-service" "workshops-service" "reservations-service" "payments-service")
    for service in "${services[@]}"; do
        print_info "Linting $service..."
        cd services/$service && npm run lint && cd ../..
    done
    
    print_info "Linting Frontend..."
    cd frontend && npm run lint && cd ..
}

# Corregir problemas de linting
fix_lint() {
    print_message "Corrigiendo problemas de linting..."
    check_node
    
    services=("users-service" "workshops-service" "reservations-service" "payments-service")
    for service in "${services[@]}"; do
        print_info "Corrigiendo $service..."
        cd services/$service && npm run lint:fix && cd ../..
    done
    
    print_info "Corrigiendo Frontend..."
    cd frontend && npm run lint:fix && cd ..
}

# Verificar estado de servicios
check_health() {
    print_message "Verificando estado de servicios..."
    check_docker
    
    services=("mysql" "api-gateway" "users-service" "workshops-service" "reservations-service" "payments-service" "frontend")
    
    for service in "${services[@]}"; do
        if docker-compose ps "$service" | grep -q "Up"; then
            print_info "✓ $service está funcionando"
        else
            print_warning "✗ $service no está funcionando"
        fi
    done
}

# Limpiar archivos temporales
clean_project() {
    print_message "Limpiando archivos temporales y caches..."
    
    # Limpiar node_modules y package-lock.json
    find . -name "node_modules" -type d -prune -exec rm -rf {} +
    find . -name "package-lock.json" -delete
    
    # Limpiar archivos Docker
    print_info "Limpiando imágenes Docker no utilizadas..."
    docker system prune -f
    
    print_message "Limpieza completada."
}

# Abrir documentación de API
open_api_docs() {
    print_message "Abriendo documentación de la API..."
    
    # Verificar si los servicios están corriendo
    if ! docker-compose ps api-gateway | grep -q "Up"; then
        print_info "Iniciando API Gateway..."
        docker-compose up -d api-gateway
        sleep 10
    fi
    
    # Intentar abrir en diferentes navegadores
    if command -v xdg-open &> /dev/null; then
        xdg-open "http://localhost:3000/api/docs"
    elif command -v open &> /dev/null; then
        open "http://localhost:3000/api/docs"
    else
        print_info "Abrir manualmente: http://localhost:3000/api/docs"
    fi
}

# Tests de API con Newman
test_api() {
    print_message "Ejecutando tests de API con Newman..."
    
    if ! command -v newman &> /dev/null; then
        print_info "Instalando Newman..."
        npm install -g newman
    fi
    
    # Verificar que los servicios estén corriendo
    if ! docker-compose ps api-gateway | grep -q "Up"; then
        print_info "Iniciando servicios..."
        start_services
        sleep 30
    fi
    
    print_info "Ejecutando colección de Postman..."
    newman run docs/api/postman-collection.json -e docs/api/postman-environment.json
}

# Función principal
main() {
    case "${1:-help}" in
        help|--help|-h)
            show_help
            ;;
        dev)
            start_dev
            ;;
        dev:frontend)
            start_dev_frontend
            ;;
        dev:backend)
            start_dev_backend
            ;;
        build)
            build_images
            ;;
        up)
            start_services
            ;;
        down)
            stop_services
            ;;
        restart)
            restart_services
            ;;
        logs)
            view_logs "$2"
            ;;
        db:setup)
            setup_database
            ;;
        db:reset)
            reset_database
            ;;
        db:backup)
            backup_database
            ;;
        db:restore)
            restore_database "$2"
            ;;
        test)
            run_tests
            ;;
        test:unit)
            run_unit_tests
            ;;
        test:integration)
            run_integration_tests
            ;;
        test:e2e)
            run_e2e_tests
            ;;
        format)
            format_code
            ;;
        lint)
            run_lint
            ;;
        fix)
            fix_lint
            ;;
        health)
            check_health
            ;;
        clean)
            clean_project
            ;;
        install)
            install_dependencies
            ;;
        api:docs)
            open_api_docs
            ;;
        api:test)
            test_api
            ;;
        *)
            print_error "Comando desconocido: $1"
            print_info "Usa '$0 help' para ver los comandos disponibles."
            exit 1
            ;;
    esac
}

# Ejecutar función principal con argumentos
main "$@"
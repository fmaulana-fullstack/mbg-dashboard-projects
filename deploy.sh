#!/bin/bash

# ============================================================================
# MBG Food ERP Frontend - Deployment Script
# ============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="mbg-food-erp-frontend"
DOCKER_IMAGE="mbg-food-erp-frontend"
DOCKER_TAG="latest"
CONTAINER_NAME="mbg-food-erp-frontend"
PORT="3000"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! docker info &> /dev/null; then
        log_error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    log_success "Docker is available"
}

# Check if Node.js is installed
check_node() {
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install Node.js first."
        exit 1
    fi
    
    log_success "Node.js is available"
}

# Clean up old containers and images
cleanup() {
    log_info "Cleaning up old containers and images..."
    
    # Stop and remove old container
    if docker ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        docker stop ${CONTAINER_NAME} || true
        docker rm ${CONTAINER_NAME} || true
        log_success "Removed old container"
    fi
    
    # Remove old image
    if docker images --format "table {{.Repository}}" | grep -q "^${DOCKER_IMAGE}$"; then
        docker rmi ${DOCKER_IMAGE}:${DOCKER_TAG} || true
        log_success "Removed old image"
    fi
}

# Build the application
build() {
    log_info "Building the application..."
    
    # Install dependencies
    log_info "Installing dependencies..."
    npm ci
    
    # Run tests
    log_info "Running tests..."
    npm test -- --run
    
    # Build for production
    log_info "Building for production..."
    npm run build:prod
    
    log_success "Application built successfully"
}

# Build Docker image
build_docker() {
    log_info "Building Docker image..."
    
    docker build -t ${DOCKER_IMAGE}:${DOCKER_TAG} .
    
    log_success "Docker image built successfully"
}

# Run the application
run() {
    log_info "Starting the application..."
    
    docker run -d \
        --name ${CONTAINER_NAME} \
        -p ${PORT}:80 \
        --restart unless-stopped \
        ${DOCKER_IMAGE}:${DOCKER_TAG}
    
    log_success "Application started successfully"
    log_info "Access the application at: http://localhost:${PORT}"
}

# Health check
health_check() {
    log_info "Performing health check..."
    
    # Wait for container to start
    sleep 5
    
    # Check if container is running
    if ! docker ps --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        log_error "Container is not running"
        docker logs ${CONTAINER_NAME}
        exit 1
    fi
    
    # Check if application is responding
    if curl -f http://localhost:${PORT}/health &> /dev/null; then
        log_success "Health check passed"
    else
        log_warning "Health check failed, but container is running"
        log_info "Check application logs: docker logs ${CONTAINER_NAME}"
    fi
}

# Show logs
show_logs() {
    log_info "Showing application logs..."
    docker logs -f ${CONTAINER_NAME}
}

# Stop the application
stop() {
    log_info "Stopping the application..."
    
    if docker ps --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        docker stop ${CONTAINER_NAME}
        log_success "Application stopped"
    else
        log_warning "Application is not running"
    fi
}

# Remove the application
remove() {
    log_info "Removing the application..."
    
    stop
    
    if docker ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        docker rm ${CONTAINER_NAME}
        log_success "Application removed"
    fi
}

# Show status
status() {
    log_info "Application status:"
    
    if docker ps --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        log_success "Application is running"
        docker ps --filter "name=${CONTAINER_NAME}"
    else
        log_warning "Application is not running"
    fi
}

# Main deployment function
deploy() {
    log_info "Starting deployment of ${APP_NAME}..."
    
    check_docker
    check_node
    cleanup
    build
    build_docker
    run
    health_check
    
    log_success "Deployment completed successfully!"
    log_info "Application is available at: http://localhost:${PORT}"
}

# Show usage
usage() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  deploy     Deploy the application (default)"
    echo "  build      Build the application only"
    echo "  run        Run the application (requires built image)"
    echo "  stop       Stop the application"
    echo "  remove     Remove the application"
    echo "  status     Show application status"
    echo "  logs       Show application logs"
    echo "  cleanup    Clean up old containers and images"
    echo "  help       Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 deploy    # Full deployment"
    echo "  $0 build     # Build only"
    echo "  $0 logs      # Show logs"
}

# Main script
case "${1:-deploy}" in
    deploy)
        deploy
        ;;
    build)
        check_docker
        check_node
        build
        build_docker
        ;;
    run)
        check_docker
        run
        health_check
        ;;
    stop)
        stop
        ;;
    remove)
        remove
        ;;
    status)
        status
        ;;
    logs)
        show_logs
        ;;
    cleanup)
        check_docker
        cleanup
        ;;
    help|--help|-h)
        usage
        ;;
    *)
        log_error "Unknown command: $1"
        usage
        exit 1
        ;;
esac 
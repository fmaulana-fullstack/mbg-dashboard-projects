# MBG Food ERP Frontend

A professional, production-ready ERP (Enterprise Resource Planning) frontend for MBG Food, built with React, TypeScript, Tailwind CSS, and modern development tools.

## 🚀 Features

- **⚡ Modern React**: Built with React 18, TypeScript, and Vite
- **🎨 Beautiful UI**: Tailwind CSS with shadcn/ui components
- **🔐 Secure Authentication**: JWT-based auth with role-based access control
- **📱 Responsive Design**: Mobile-first approach with responsive layouts
- **🔄 State Management**: Redux Toolkit with persistence
- **📊 Data Fetching**: TanStack Query for efficient data management
- **🧪 Testing**: Comprehensive testing with Vitest and Testing Library
- **📝 Code Quality**: ESLint, Prettier, and TypeScript for clean code
- **🐳 Docker Support**: Production-ready Docker configuration
- **⚡ Performance**: Lazy loading, code splitting, and optimization
- **🛡️ Error Handling**: Comprehensive error boundaries and loading states

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Modern browser (Chrome, Firefox, Safari, Edge)

## 🛠️ Installation

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mbg-food
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

### Docker Deployment

1. **Build and run with Docker**
   ```bash
   # Build the image
   docker build -t mbg-food-erp-frontend .
   
   # Run the container
   docker run -p 3000:80 mbg-food-erp-frontend
   ```

2. **Using Docker Compose (with backend)**
   ```bash
   # From the root directory
   docker-compose up -d
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=MBG Food ERP

# Authentication
VITE_JWT_SECRET=your-jwt-secret

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true

# External Services
VITE_SENTRY_DSN=
VITE_GOOGLE_ANALYTICS_ID=
```

### Build Configuration

The application uses Vite for fast development and optimized builds:

- **Development**: Hot module replacement and fast refresh
- **Production**: Optimized bundle with code splitting
- **Preview**: Local preview of production build

## 📚 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run build:prod       # Build with production optimizations
npm run preview          # Preview production build

# Testing
npm run test             # Run tests
npm run test:ui          # Run tests with UI
npm run test:coverage    # Run tests with coverage
npm run test:watch       # Run tests in watch mode

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format code with Prettier
npm run type-check       # Run TypeScript type checking

# Utilities
npm run clean            # Clean build artifacts
npm run clean:cache      # Clean cache and reinstall
npm run security-check   # Run security audit
npm run update-deps      # Update dependencies

# Docker
npm run docker:build     # Build Docker image
npm run docker:run       # Run Docker container
```

## 🏗️ Project Structure

```
mbg-food/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable components
│   │   ├── ui/            # UI components (shadcn/ui)
│   │   ├── admin/         # Admin-specific components
│   │   ├── modules/       # Module-specific components
│   │   └── forms/         # Form components
│   ├── contexts/          # React contexts
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility libraries
│   ├── pages/             # Page components
│   ├── services/          # API services
│   ├── store/             # Redux store
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Utility functions
│   ├── App.tsx            # Main application component
│   └── main.tsx           # Application entry point
├── test/                  # Test setup and utilities
├── Dockerfile             # Docker configuration
├── nginx.conf             # Nginx configuration
├── vite.config.ts         # Vite configuration
├── tailwind.config.ts     # Tailwind CSS configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies and scripts
```

## 🧪 Testing

The application uses Vitest for testing with comprehensive coverage:

### Running Tests

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --run src/components/Button.test.tsx
```

### Test Structure

- **Unit Tests**: Test individual components and functions
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test complete user workflows (if needed)

## 📝 Code Quality

### ESLint Configuration

The project uses a comprehensive ESLint configuration with:

- TypeScript support
- React best practices
- Accessibility rules
- Code style enforcement

### Prettier Configuration

Consistent code formatting with Prettier:

- Single quotes
- Trailing commas
- 120 character line length
- Tailwind CSS class sorting

## 🚀 Deployment

### Production Build

```bash
# Build for production
npm run build:prod

# The build output will be in the `dist/` directory
```

### Docker Deployment

```bash
# Build Docker image
docker build -t mbg-food-erp-frontend .

# Run container
docker run -p 3000:80 mbg-food-erp-frontend
```

### Environment-Specific Builds

```bash
# Development
npm run dev

# Production
npm run build:prod

# Staging
npm run build --mode staging
```

## 🔐 Authentication & Authorization

The application uses JWT-based authentication with role-based access control:

### User Roles

- **Super Admin**: Full system access
- **Admin**: Administrative access
- **Manager**: Management-level access
- **User**: Basic user access

### Entity Isolation

The system supports multi-tenant architecture with entity isolation:
- Dapur (Kitchen)
- Koperasi (Cooperative)
- Yayasan (Foundation)
- Sekolah (School)

## 📊 Performance Optimization

### Code Splitting

- Route-based code splitting
- Component lazy loading
- Dynamic imports for heavy components

### Caching

- React Query for API data caching
- Redux persistence for state caching
- Browser caching for static assets

### Bundle Optimization

- Tree shaking
- Dead code elimination
- Asset compression
- Gzip compression

## 🛡️ Security

### Security Headers

- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- X-XSS-Protection

### Input Validation

- Form validation with Zod
- XSS prevention
- CSRF protection

## 🔍 Monitoring & Analytics

### Error Tracking

- Error boundaries for React components
- Global error handling
- Error logging and reporting

### Performance Monitoring

- Bundle size analysis
- Performance metrics
- User experience monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style (ESLint + Prettier)
- Write tests for new features
- Update documentation as needed
- Use conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔄 Changelog

### Version 2.0.0
- Complete frontend restructuring
- Enhanced error handling and loading states
- Professional UI components
- Docker support
- Comprehensive testing setup
- Code quality tools
- Performance optimizations

### Version 1.0.0
- Initial release
- Basic React application
- Authentication system
- Role-based access control

---

**Built with ❤️ by the MBG Food Team**

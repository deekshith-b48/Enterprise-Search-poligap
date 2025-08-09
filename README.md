# Enterprise Search Frontend - Policy Dashboard

A comprehensive enterprise-grade policy management and compliance monitoring dashboard built with Next.js 15, TypeScript, and modern UI/UX principles.

## 🚀 Features

### ✅ Policy Management System
- **Searchable & Filterable**: Advanced search with real-time filtering by status, category, and compliance level
- **Policy Editor**: Rich text editor with version control and approval workflows
- **Real-time Updates**: Live synchronization of policy changes across all connected platforms
- **Categorization**: Smart categorization with tags and hierarchical organization
- **Status Tracking**: Draft, review, active, and archived status management

### ✅ Reports Dashboard
- **Drag-and-Drop Builder**: Visual report builder with customizable widgets
- **Multiple Export Formats**: PDF, Excel, CSV, PNG, and JSON export options
- **Automated Scheduling**: Set up recurring reports with email delivery
- **Widget Library**: Charts, tables, metrics, gauges, and timeline components
- **Custom Templates**: Reusable report templates for different stakeholders

### ✅ Knowledge Base Integration
- **Multi-Platform Support**: Google Drive, Slack, Dropbox, Microsoft Teams integration
- **File Management**: Upload, organize, and search across multiple file formats
- **Real-time Sync**: Automatic synchronization with connected platforms
- **Smart Search**: AI-powered search across all integrated knowledge sources
- **Fixed Integration Icons**: Properly displaying integration app logos using Next.js Image optimization

### ✅ Risk Alerts & Monitoring
- **Real-time Notifications**: Instant alerts for policy violations and compliance issues
- **Severity Levels**: Critical, high, medium, and low severity categorization
- **Actionable Insights**: Automated recommendations with remediation workflows
- **Compliance Tracking**: Continuous monitoring with trend analysis

## 🛠 Technical Stack

- **Framework**: Next.js 15 with App Router and Turbopack
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Icons**: Lucide React
- **Charts**: Recharts
- **UI Components**: Radix UI primitives
- **Image Optimization**: Next.js Image with SVG support

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/deekshith-b48/Enterprise-Search-poligap.git
   cd Enterprise-Search-poligap
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Configure the following variables:
   ```env
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-key
   DATABASE_URL=your-database-url
   NEXT_PUBLIC_FASTAPI_URL=your-fastapi-url
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗 Project Structure

```
src/
├── app/                      # Next.js App Router pages
│   ├── (app)/               # Main application layout
│   │   ├── policy-analyzer/ # Policy management features
│   │   ├── knowledge/       # Knowledge base integration
│   │   ├── reports/         # Reports dashboard
│   │   └── search/          # Search functionality
│   ├── api/                 # API routes
│   ├── auth/                # Authentication pages
│   └── providers.tsx        # Global providers
├── components/              # Reusable UI components
│   ├── ui/                  # Base UI components (shadcn/ui)
│   ├── policy/              # Policy-specific components
│   ├── knowledge-base/      # Knowledge base components
│   ├── search/              # Search components
│   └── common/              # Common components
├── stores/                  # Zustand state management
│   ├── policy-store.ts      # Policy management state
│   ├── user-store.ts        # User authentication state
│   └── company-store.ts     # Company/organization state
├── utils/                   # Utility functions
├── constants/               # Application constants
├── lib/                     # Library configurations
├── types/                   # TypeScript type definitions
└── assets/                  # Static assets
    ├── icons/               # SVG icons
    └── fonts/               # Font files
```

## 🎨 Design System

The application follows a minimalistic design approach with:

- **Typography**: Optimized font hierarchy with Inter font family
- **Color Palette**: Carefully selected colors for accessibility and brand consistency
- **Spacing**: Consistent spacing scale using Tailwind CSS
- **Components**: Reusable components built on Radix UI primitives
- **Animations**: Subtle micro-interactions using Framer Motion
- **Icons**: Comprehensive integration icons with proper Next.js Image optimization

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler

### Code Quality

- **TypeScript**: Full type safety with strict mode enabled
- **ESLint**: Code linting with Next.js recommended rules
- **Prettier**: Code formatting (configure as needed)
- **Tailwind CSS**: Utility-first CSS framework with custom configurations

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on every push to main

### Docker Deployment

The project includes a Dockerfile for containerized deployment:

```bash
# Build the Docker image
docker build -t enterprise-search-frontend .

# Run the container
docker run -p 3000:3000 enterprise-search-frontend
```

### Kubernetes Deployment

Kubernetes manifests are available in the `k8s/` directory for different environments:

- `k8s/prod-enterprise-search-manifest/` - Production deployment
- `k8s/qa-enterprise-search-manifest/` - QA environment
- `k8s/uat-enterprise-search-manifest/` - UAT environment

## 🔒 Security Features

- **Role-based Access Control**: Granular permissions for different user roles
- **OAuth2 Integration**: Secure authentication with popular platforms
- **Data Encryption**: End-to-end encryption for sensitive data
- **Audit Logging**: Comprehensive logging of all user actions
- **CSRF Protection**: Built-in protection against cross-site request forgery
- **Input Validation**: Comprehensive input validation and sanitization

## 📊 Key Components

### Policy Management Store (695+ lines)
Comprehensive state management for policy operations including:
- Policy CRUD operations
- Search and filtering
- Category management
- Approval workflows
- Risk assessment

### Reports Dashboard
- Drag-and-drop widget builder
- Custom chart configurations
- Export functionality
- Automated scheduling
- Template management

### Knowledge Base Integration
- Multi-platform file synchronization
- Real-time data ingestion
- Smart search capabilities
- File type recognition
- Integration status monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Use Tailwind CSS for styling
- Implement proper error handling
- Add comprehensive tests
- Document new features

## 🐛 Recent Fixes

- ✅ **Integration Icons**: Fixed SVG integration app logos not displaying by adding `unoptimized` prop to Next.js Image components
- ✅ **File Type Icons**: Resolved file type icon display issues in knowledge base
- ✅ **State Management**: Enhanced policy store with 40+ actions for comprehensive policy management
- ✅ **UI/UX**: Implemented minimalistic design with smooth animations and micro-interactions

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Radix UI](https://www.radix-ui.com/)
- Icons from [Lucide](https://lucide.dev/)
- Styling with [Tailwind CSS](https://tailwindcss.com/)
- Animations with [Framer Motion](https://www.framer.com/motion/)
- State management with [Zustand](https://zustand-demo.pmnd.rs/)

## 📞 Support

For support, email support@yourcompany.com or create an issue in this repository.

---

**Enterprise Search Frontend** - Empowering organizations with comprehensive policy management and compliance monitoring.

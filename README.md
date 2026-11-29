# Real Estate CRM with AI Integration

A comprehensive Customer Relationship Management (CRM) system specifically designed for real estate professionals, featuring AI-powered property analysis, lead scoring, and market insights.

## 🏠 Features

### Core CRM Features
- **User Management**: Role-based access control (Admin, Manager, Customer)
- **Customer Management**: Complete customer lifecycle management
- **Property Management**: Comprehensive property listing and management
- **Authentication**: Secure JWT-based authentication
- **Responsive UI**: Modern, mobile-friendly interface

### AI-Powered Features
- **Property Analysis**: AI analyzes properties for market value, lead scoring, and recommendations
- **Lead Scoring**: Automatic lead scoring based on customer profiles and property interest
- **Market Analysis**: Real-time market insights and trends for any city or region
- **Smart Recommendations**: AI-powered property recommendations for customers

### Real Estate Specific Features
- **Property Types**: Support for various property types (Single Family, Condo, Townhouse, etc.)
- **Property Status**: Track properties through different stages (For Sale, Sold, For Rent, etc.)
- **Advanced Search**: Filter properties by location, price, bedrooms, bathrooms, and more
- **Property Viewings**: Schedule and manage property viewings
- **Statistics Dashboard**: Comprehensive analytics and reporting

## 🚀 Technology Stack

### Backend
- **Java 17**
- **Spring Boot 3.x**
- **Spring Security** with JWT
- **Spring Data JPA**
- **PostgreSQL** Database
- **OpenAI API** for AI features
- **Maven** for dependency management

### Frontend
- **React 18** with TypeScript
- **React Router DOM** for routing
- **React Hook Form** for form management
- **Axios** for API calls
- **Lucide React** for icons
- **Tailwind CSS** for styling

## 📋 Prerequisites

- Java 17 or higher
- Node.js 16 or higher
- PostgreSQL database
- OpenAI API key (for AI features)

## 🛠️ Installation & Setup

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crm_adv/crm_backend
   ```

2. **Configure Database**
   - Ensure PostgreSQL is running
   - Copy `crm_backend/.env.example` to `crm_backend/.env` and enter your database values
   - Generate a signing key with `openssl rand -base64 64` and put it in `.env`
   - `.env` is ignored by Git; never commit it or share its contents

3. **Configure AI API**
   - Get an OpenAI API key from [OpenAI Platform](https://platform.openai.com/)
   - Set it as `AI_API_KEY` in `crm_backend/.env` (optional if you are not using AI features)

4. **Run the application**
   ```bash
   ./mvnw spring-boot:run
   ```

   The backend will be available at `http://localhost:9090`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd crm_adv/crm_frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

### Deploy on Render

The root `render.yaml` defines a Docker-based Spring Boot API and a static React frontend. To deploy:

1. The repository is public and the previous backend configuration contained credentials. Rotate the database password and AI API key before using them in production; do not reuse exposed values.
2. In Render, create a new Blueprint from this repository and select `render.yaml`.
3. Enter the new database connection values, a newly generated Base64 JWT secret, and AI API key in Render's private environment-variable prompts. Use a JDBC `DATABASE_URL` without embedded username or password. Generate the JWT secret locally with `openssl rand -base64 64`; never commit it.
4. Back up the existing PostgreSQL database before the first deployment. Hibernate is configured to update the schema at startup.
5. After deployment, check the API health endpoint at `/api/health`.

The existing PostgreSQL database is used; this Blueprint does not create or migrate a database. `sync: false` values are entered into Render's private environment settings during Blueprint creation; production does not read your local `.env`. Keep all credentials in Render's environment settings, not in Git or chat.

### Seed Demo Properties and CRM Leads

With the backend running, use an existing manager/admin JWT to add 35 synthetic properties and 35 CRM leads to the database. Demo listings include Unsplash photos. Rerunning the script skips records it already created and adds photos to existing demo properties that have none. Demo records use `[DEMO DATA]` listing titles and `example.test` email addresses. This does not create login accounts.

```bash
cd crm_frontend
CRM_API_TOKEN='your-manager-or-admin-jwt' npm run seed:demo
```

Set `CRM_API_URL` if the backend is not at `http://localhost:9090/api`. Bulk demo property creation avoids making one AI-analysis request per seeded property. The script accepts optional counts from 30 to 40:

```bash
CRM_API_TOKEN='your-manager-or-admin-jwt' npm run seed:demo -- --properties 35 --customers 35
```

Store tokens in your shell environment or a local, untracked `.env` file; do not commit real credentials.

## 🔧 Configuration

### Environment Variables

#### Backend (`application.properties`)
```properties
spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DATABASE_USERNAME}
spring.datasource.password=${DATABASE_PASSWORD}
jwt.secret=${JWT_SECRET}
ai.api.key=${AI_API_KEY:}
app.cors.allowed-origins=${CORS_ALLOWED_ORIGINS}
```

Copy `.env.example` to `.env` for local development. For deployment, configure `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `AI_API_KEY`, and `CORS_ALLOWED_ORIGINS` in the hosting provider's private environment-variable settings. A local `.env` file is never uploaded by the Render Blueprint.

#### Frontend
Update the API base URL in `src/services/api.ts` if your backend runs on a different port.

In production, set `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `AI_API_KEY`, and `CORS_ALLOWED_ORIGINS` through the deployment platform's private environment settings. The `render.yaml` Blueprint generates `JWT_SECRET` and supplies the frontend/API origin configuration.

## 📊 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Customers
- `GET /api/customers` - Get paginated customers
- `POST /api/customers` - Create new customer
- `GET /api/customers/{id}` - Get customer by ID
- `PUT /api/customers/{id}` - Update customer
- `DELETE /api/customers/{id}` - Delete customer

### Lead Pipeline
Pipeline endpoints require a manager or admin account.
- `GET /api/pipeline` - Search and page leads; optional `search`, `stage`, and `priority` filters
- `GET /api/pipeline/stats` - Return stage counts, stage values, open pipeline value, and overdue follow-ups
- `PATCH /api/pipeline/{customerId}` - Update a lead's stage, priority, next follow-up, expected value, and interested property

Lead stages are `NEW`, `CONTACTED`, `QUALIFIED`, `VIEWING`, `OFFER`, `WON`, and `LOST`. Priorities are `LOW`, `NORMAL`, `HIGH`, and `URGENT`. Existing customers enter the pipeline as `NEW` with `NORMAL` priority. The customer form accepts an optional lead source.

### Properties
- `GET /api/properties` - Get paginated properties with filters
- `POST /api/properties` - Create new property
- `POST /api/properties/bulk` - Create up to 40 validated properties in one request (manager/admin)
- `PATCH /api/properties/{id}/image` - Update a property's HTTPS image URL (manager/admin)
- `GET /api/properties/{id}` - Get property by ID
- `PUT /api/properties/{id}` - Update property
- `DELETE /api/properties/{id}` - Delete property
- `GET /api/properties/featured` - Get featured properties
- `GET /api/properties/search` - Search properties
- `GET /api/properties/stats` - Get property statistics
- `POST /api/properties/{id}/analyze` - Analyze property with AI
- `GET /api/properties/market-analysis` - Get market analysis

### Property Viewings
All viewing endpoints require a manager or admin account.
- `GET /api/viewings?propertyId={id}` - List appointments for a property
- `POST /api/viewings` - Schedule an appointment with a customer
- `PATCH /api/viewings/{id}` - Update appointment status, customer feedback, or rating

To schedule a viewing, send `propertyId`, `customerId`, a future `scheduledAt` date-time, and optional `notes`. Status updates accept `SCHEDULED`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, or `NO_SHOW`; ratings are optional and range from 1 to 5.

## 🤖 AI Features

### Property Analysis
The AI service analyzes each property and provides:
- **Estimated Market Value**: AI-calculated property valuation
- **Market Analysis**: Current market conditions and trends
- **Lead Score**: Scoring from 1-100 based on property attractiveness
- **Recommendations**: AI-generated suggestions for pricing and marketing

### Lead Scoring
AI automatically scores leads based on:
- Customer profile completeness
- Property interest alignment
- Communication history
- Company background

### Market Analysis
Get real-time market insights including:
- Current market trends (buyer's/seller's market)
- Average home prices and price trends
- Inventory levels and days on market
- Predictions for the next 6 months

## 🎨 UI Components

### Dashboard
- Overview statistics
- Recent activities
- Quick actions
- AI insights panel

### Property Management
- Property listing with advanced filters
- Property creation and editing forms
- AI analysis display
- Image and media management

### Customer Management
- Customer listing and search
- Customer profile management
- Lead scoring display
- Communication tracking

## 🔐 Security

- JWT-based authentication
- Role-based access control
- CORS configuration for frontend
- Input validation and sanitization
- Secure password hashing

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🚀 Deployment

### Backend Deployment
1. Build the JAR file:
   ```bash
   ./mvnw clean package
   ```

2. Run the application:
   ```bash
   java -jar target/crm-0.0.1-SNAPSHOT.jar
   ```

### Frontend Deployment
1. Build the production bundle:
   ```bash
   npm run build
   ```

2. Deploy the `build` folder to your web server

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

## 🔮 Future Enhancements

- [ ] Document management system
- [ ] AI chatbot for customer support
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and reporting
- [ ] Integration with MLS systems
- [ ] Virtual tour integration
- [ ] Email marketing automation
- [ ] Calendar integration for viewings

## 📈 Performance

- Backend optimized for high performance
- Frontend uses React best practices
- Database queries optimized with proper indexing
- AI API calls are cached to reduce costs
- Responsive design ensures fast loading

---

**Built with ❤️ for real estate professionals**
# AI Mock Interview Platform

A comprehensive AI-powered mock interview platform that helps users practice interviews with real-time feedback and evaluation. Built with React, Node.js, MongoDB, and OpenAI GPT API.

## 🚀 Features

### Core Features
- **User Authentication**: Secure login/registration with JWT tokens
- **Multiple Interview Types**: HR, Technical, and Behavioral interviews
- **AI-Generated Questions**: Dynamic questions based on interview type and difficulty
- **Voice & Text Input**: Answer questions using voice recognition or text input
- **Real-time Feedback**: Instant AI-powered evaluation and suggestions
- **Performance Tracking**: Detailed analytics and progress monitoring
- **Interview History**: Complete history with filtering and search

### Advanced Features
- **Speech-to-Text**: Google Speech API integration for voice responses
- **Text Analysis**: NLTK/Transformers for tone and keyword analysis
- **Responsive Design**: Modern UI that works on all devices
- **Real-time Evaluation**: GPT-based answer assessment
- **Progress Analytics**: Visual charts and performance metrics

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and context
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **React Speech Recognition** - Voice input functionality
- **React Icons** - Beautiful icon library
- **React Hot Toast** - Toast notifications
- **Framer Motion** - Smooth animations

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **OpenAI API** - AI question generation and evaluation

### Python Analysis Service
- **Flask** - Python web framework
- **NLTK** - Natural language processing
- **Transformers** - Advanced text analysis
- **TextBlob** - Sentiment analysis
- **VADER** - Sentiment analysis

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local or cloud)
- **Python** (v3.8 or higher)
- **OpenAI API Key**
- **Google Speech API** (optional, for voice features)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ai-mock-interview
```

### 2. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Create environment file
cp config.env .env

# Edit .env file with your configuration
# Add your MongoDB URI, OpenAI API key, and JWT secret
```

**Environment Variables (.env):**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-mock-interview
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=your-openai-api-key-here
CLIENT_URL=http://localhost:3000
```

### 3. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Install additional Tailwind plugins
npm install @tailwindcss/forms @tailwindcss/typography
```

### 4. Python Analysis Service Setup

```bash
cd python-analysis

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Download NLTK data
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('averaged_perceptron_tagger')"
```

### 5. Database Setup

Make sure MongoDB is running. If using local MongoDB:

```bash
# Start MongoDB (if not running as a service)
mongod
```

## 🏃‍♂️ Running the Application

### 1. Start the Backend Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000`

### 2. Start the Python Analysis Service

```bash
cd python-analysis
python app.py
```

The Python service will start on `http://localhost:5001`

### 3. Start the Frontend

```bash
cd client
npm start
```

The React app will start on `http://localhost:3000`

## 📱 Usage

### 1. Registration & Login
- Visit the application and create an account
- Log in with your credentials

### 2. Interview Setup
- Choose interview type (HR, Technical, Behavioral)
- Select difficulty level
- Configure preferences (voice input, real-time feedback)
- Add your skills for personalized questions

### 3. Taking Interviews
- Answer questions using voice or text input
- Receive real-time feedback and suggestions
- Navigate through questions with progress tracking

### 4. Review Results
- View comprehensive evaluation after completion
- Analyze strengths and areas for improvement
- Track progress over time

## 🔧 Configuration

### OpenAI API Setup
1. Get an API key from [OpenAI](https://platform.openai.com/)
2. Add it to your `.env` file
3. The API is used for:
   - Generating interview questions
   - Evaluating answers
   - Providing feedback

### Google Speech API (Optional)
1. Set up Google Cloud Speech-to-Text API
2. Add credentials to your environment
3. Enable voice input features

### MongoDB Configuration
- Use MongoDB Atlas for cloud hosting
- Or run MongoDB locally
- Ensure proper connection string in `.env`

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Interviews
- `POST /api/interview/generate-questions` - Generate interview questions
- `POST /api/interview/submit-answer` - Submit answer for evaluation
- `GET /api/interview/history` - Get interview history
- `GET /api/interview/:id` - Get specific interview
- `PUT /api/interview/:id/status` - Update interview status

### Python Analysis Service
- `POST /analyze` - Analyze text
- `POST /analyze-interview-answer` - Analyze interview answer

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test
```

### Frontend Testing
```bash
cd client
npm test
```

## 📦 Deployment

### Backend Deployment
1. Set up environment variables for production
2. Use PM2 or similar process manager
3. Set up MongoDB Atlas for production database

### Frontend Deployment
1. Build the production version:
   ```bash
   npm run build
   ```
2. Deploy to Vercel, Netlify, or similar platform

### Python Service Deployment
1. Use Gunicorn for production:
   ```bash
   gunicorn app:app
   ```
2. Deploy to Heroku, AWS, or similar platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🔮 Future Enhancements

- [ ] Video interview support
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Interview scheduling
- [ ] Integration with job platforms
- [ ] Mobile app development
- [ ] AI-powered resume analysis
- [ ] Mock coding challenges
- [ ] Peer review system
- [ ] Certification system

## 🙏 Acknowledgments

- OpenAI for providing the GPT API
- MongoDB for the database
- React team for the amazing framework
- Tailwind CSS for the styling framework
- All contributors and users

---

**Note**: Make sure to replace placeholder values (API keys, URLs, etc.) with your actual configuration before running the application. 
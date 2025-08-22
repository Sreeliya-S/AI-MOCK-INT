const fs = require('fs');
const path = require('path');

const envContent = `# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb+srv://adminuser:yoursecurepassword@cluster0.noizt0y.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0


# JWT Configuration
JWT_SECRET=CfM6yEMYTkkzxp9V7qItygXbtHRE4Cp9

# OpenAI Configuration
GEMINI_API_KEY=AIzaSyDPF7lnUtAkdOTqP5Fi9pcgh1g7CXH03UI

CLIENT_URL=http://localhost:3000

# Optional: Google Speech API (for voice features)
GOOGLE_SPEECH_API_KEY=your-google-speech-api-key-here

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
`;

const envPath = path.join(__dirname, '.env');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created successfully!');
  console.log('⚠️  IMPORTANT: Please update OPENAI_API_KEY with your actual API key');
} catch (error) {
  console.error('❌ Error creating .env file:', error.message);
} 
# Clarity: AI-Powered Gamified CBT App

**Clarity** is a modern, AI-powered Gamified Cognitive Behavioral Therapy (CBT) mobile application designed to make mental health support engaging through gamification and personalized AI insights.

## Key Features

*   **CBT Mini-Games**: Interactive games like *Thought Sorter*, *Reality Detective*, and *Mindful Garden* to teach therapeutic techniques.
*   **AI Insights**: Behavioral pattern recognition and personalized emotional feedback.
*   **Gamification**: XP-based leveling, achievements, and streak tracking.
*   **Progress Tracking**: Visual data charts for mood and cognitive growth.

## Technology Stack

*   **Frontend**: React Native with Expo (TypeScript)
*   **Backend**: Flask (Python) with Google Gemini AI integration

## Getting Started

### 1. Mobile App (Frontend)
```bash
# Install dependencies
npm install

# Start the Expo development server
npx expo start
```

### 2. Backend (Python API)
```bash
cd backend
# Create virtual environment
python -m venv venv
source venv/bin/activate  # windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
python app.py
```
### 3. Android/iOS Build
```bash
# Prebuild for Android
npx expo prebuild --platform android

# Prebuild for iOS
npx expo prebuild --platform ios

# Build for Android
npx expo build:android

# Build for iOS
npx expo build:ios

# OR build with gradle
# For Android
cd android
./gradlew assembleRelease

# For iOS
cd ios
./gradlew assembleRelease
```
## License
This project is for educational purposes as part of my Final Year Project of BSCS.
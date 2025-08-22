# HerSphere Frontend

A comprehensive React Native mobile application for productivity and wellness management, built with Expo.

## Features

- **Modern Landing Page**: Beautiful onboarding experience with hero section, features, and about sections
- **Authentication**: Secure login/signup with persistent sessions
- **Education Management**: 
  - NPTEL course tracking
  - Assignment management
  - Study/sleep logs
  - Research project tracking
- **Health Tracking**:
  - Water intake monitoring
  - Exercise logging
  - Period tracking
  - Typing practice
- **Analytics Dashboard**: Real-time insights and progress tracking
- **Profile Management**: User profile and dashboard customization

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation v6
- **UI Library**: React Native Paper
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Storage**: AsyncStorage
- **Charts**: React Native Chart Kit & SVG
- **Fonts**: Custom Oswald fonts
- **Icons**: Expo Vector Icons

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd FE
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your backend API URL
```

4. Start the development server:
```bash
npm start
```

## Environment Variables

Create a `.env` file in the root directory:

```env
API_BASE_URL=http://localhost:3001
JWT_EXPIRES_IN=7d
```

For production, update `API_BASE_URL` to your deployed backend URL.

## Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run on web browser

## Project Structure

```
FE/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Auth/           # Authentication components
│   │   ├── Buttons/        # Button components
│   │   ├── Inputs/         # Input components
│   │   ├── analytics/      # Analytics components
│   │   └── charts/         # Chart components
│   ├── context/            # React Context providers
│   │   ├── AuthContext.js  # Authentication state
│   │   ├── ThemeContext.js # Theme management
│   │   └── ToastContext.js # Toast notifications
│   ├── hooks/              # Custom React hooks
│   ├── navigation/         # Navigation configuration
│   ├── screens/            # Screen components
│   │   ├── Auth/          # Authentication screens
│   │   ├── Dashboard/     # Dashboard screens
│   │   └── Profile/       # Profile screens
│   ├── services/          # API services
│   ├── utils/             # Utility functions
│   │   ├── axios.js       # Axios configuration
│   │   ├── constants.js   # App constants
│   │   └── theme.js       # Theme configuration
│   └── App.js             # Main app component
├── assets/                # Static assets
│   └── fonts/            # Custom fonts
├── .env.example          # Environment variables template
├── .gitignore           # Git ignore rules
├── app.json             # Expo configuration
├── babel.config.js      # Babel configuration
└── package.json         # Dependencies and scripts
```

## Key Features

### 🎨 Modern UI/UX
- Clean, modern design with soft color palette
- Responsive layout for phones and tablets
- Custom fonts and icons
- Smooth animations and transitions

### 🔐 Authentication
- Secure JWT-based authentication
- Persistent login sessions
- Beautiful landing page with onboarding
- Form validation and error handling

### 📚 Education Management
- Track NPTEL courses and progress
- Manage assignments with deadlines
- Log daily study and sleep hours
- Research project tracking

### 💪 Health & Wellness
- Water intake tracking with goals
- Exercise logging and progress
- Period tracking for women's health
- Typing practice with WPM tracking

### 📊 Analytics
- Real-time progress tracking
- Visual charts and insights
- Study pattern analysis
- Health trend monitoring

### 🎯 User Experience
- Offline-first approach
- Fast loading and smooth performance
- Intuitive navigation
- Comprehensive error handling

## Development Guidelines

### Code Style
- Use functional components with hooks
- Follow React Native best practices
- Implement proper error boundaries
- Use TypeScript-style JSDoc comments

### State Management
- Use React Context for global state
- Implement proper loading states
- Handle errors gracefully
- Cache data when appropriate

### Performance
- Optimize images and assets
- Implement lazy loading where needed
- Use FlatList for large datasets
- Minimize re-renders

## Building for Production

### Android
```bash
expo build:android
```

### iOS
```bash
expo build:ios
```

### Web
```bash
expo build:web
```

## Deployment

The app can be deployed using:
- **Expo Application Services (EAS)** for app stores
- **Netlify/Vercel** for web version
- **Direct APK/IPA** distribution

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Troubleshooting

### Common Issues

1. **Metro bundler issues**: Clear cache with `expo start -c`
2. **Android build issues**: Check Android SDK and emulator setup
3. **iOS build issues**: Ensure Xcode and iOS simulator are properly configured
4. **Network issues**: Check API_BASE_URL in .env file

### Debug Mode

Enable debug mode in development:
```bash
expo start --dev-client
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review common troubleshooting steps

---

Built with ❤️ using React Native and Expo
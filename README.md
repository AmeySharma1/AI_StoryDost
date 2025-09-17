# 🌟 Myseen GPT - Your StoryDost

A magical storytelling companion powered by AI that creates immersive, personalized stories with an interactive starry background.

![Myseen GPT Interface](path/to/screenshot.png)

## ✨ Features

- **Interactive Storytelling**: Generate unique stories across multiple genres including fantasy, sci-fi, mystery, history, and mythology
- **Dynamic Theme**: Toggle between dark and light modes with smooth transitions
- **Immersive Background**: Beautiful 3D starry background with interactive mouse movements
- **Story Customization**:
  - Adjustable story length (short, medium, long)
  - Multiple writing styles (descriptive, conversational, poetic, humorous)
  - Various tones (light, neutral, dark, whimsical)
- **Smart Insights**: Optional AI-generated key takeaways from each story
- **Image Integration**: Support for image uploads to enhance storytelling
- **Persistent Storage**: Saves chat history and preferences locally
- **Responsive Design**: Works seamlessly across desktop and mobile devices

## 🚀 Getting Started

### Prerequisites

- Modern web browser with JavaScript enabled
- Internet connection for API calls
- [Node.js](https://nodejs.org/) (for local development)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/myseen-gpt.git
cd myseen-gpt
```

2. Create a `.env` file in the root directory:
```env
API_KEY=your_gemini_api_key
API_URL=https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent
```

3. Open `index3.html` in your browser or serve using a local server.

## 🎨 Technologies Used

- **Frontend**:
  - HTML5 & CSS3
  - Vanilla JavaScript
  - Three.js for 3D background
  - Font Awesome icons
  - Google Fonts (Poppins)

- **APIs & Services**:
  - Google's Gemini AI API
  - Local Storage API
  - FileReader API

## 🔮 Features in Detail

### Story Generation
- Choose from predefined genres or enter custom prompts
- Adjustable story parameters:
  - Length: Short (100-150 words), Medium (300-400 words), Long (500-700 words)
  - Style: Descriptive, Conversational, Poetic, Humorous
  - Tone: Light, Neutral, Dark, Whimsical

### Visual Experience
- Animated 3D starry background with nebula effects
- Interactive mouse movement effects
- Smooth animations and transitions
- Glass-morphism UI design

### User Experience
- Real-time chat-like interface
- Story insights generation
- Theme persistence
- Chat history management
- Loading indicators
- Responsive design

## 💻 Development

### Project Structure
```
myseen-gpt/
├── index3.html      # Main HTML file
├── styles3.css      # Styles and animations
├── script3.js       # Core functionality
└── .env            # Environment variables
```

### Adding New Features

To add new story genres:
```javascript
// Add to story options in index3.html
<button class="story-option" data-prompt="Your new prompt">
    <i class="fas fa-icon"></i> Genre Name
</button>
```

## 🔑 Environment Variables

Required environment variables:
- `API_KEY`: Your Google Gemini API key
- `API_URL`: Gemini API endpoint URL

## 📱 Responsive Design

The application is fully responsive with breakpoints at:
- Desktop: > 900px
- Tablet: 600px - 900px
- Mobile: < 600px

## 🔒 Security

- API keys are stored in environment variables
- Local storage is used for user preferences and chat history
- No sensitive data is transmitted or stored

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Three.js for the amazing 3D graphics capabilities
- Google's Gemini AI for story generation
- Font Awesome for beautiful icons
- The open-source community for inspiration

## 🌟 Support

If you found this project helpful or interesting, please consider giving it a star ⭐️

---

Made with ❤️ by [Your Name]

# AntiDS - Daily Wisdom App

A personal wisdom app that delivers daily philosophical concepts and practical wisdom through an elegant, swipeable card-based interface.

## ✨ Features

- **515+ Wisdom Concepts** from diverse sources including:
  - Stoic philosophy (Marcus Aurelius, Seneca, Epictetus, Diogenes)
  - Eastern strategy (Sun Tzu, Miyamoto Musashi)
  - Islamic wisdom
  - Modern psychology (Mark Manson, Daniel Kahneman)
  - Productivity principles (Atomic Habits, Stephen Covey)
  - Historical lessons
  - And many more philosophers and thinkers

- **Daily Concept Delivery** - Get a new wisdom concept each day
- **Swipeable Slides** - Each concept has 5 slides:
  - Core concept
  - Deep explanation
  - Real-world example
  - Actionable steps
  - Memorable takeaway

- **Beautiful UI** - Dark mode, smooth animations, mobile-first design
- **Offline Ready** - Works without internet once loaded

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/AntiDS.git

# Navigate to project directory
cd AntiDS

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## 🌐 Deployment

This project is configured for easy deployment on Vercel:

1. Push your code to GitHub
2. Import the repository in Vercel
3. Vercel will auto-detect Vite and configure the build
4. Deploy!

No additional configuration needed - Vercel handles everything automatically.

## 📁 Project Structure

```
AntiDS/
├── index.html          # Entry point
├── src/
│   ├── main.js         # Main application logic
│   ├── styles.css      # Global styles
│   └── data/
│       ├── concepts.js # All wisdom content (auto-generated)
│       └── generated/  # Individual batch files
├── public/             # Static assets
└── package.json        # Dependencies and scripts
```

## 🔧 Adding New Content

1. Create a new JSON batch file in `src/data/generated/`
2. Run the merge script: `node src/data/merge-content.js`
3. The concepts will be shuffled and merged into `concepts.js`

## 📜 License

This project is for personal use.

## 🙏 Acknowledgments

Wisdom sourced from:
- Marcus Aurelius - Meditations
- Seneca - Letters from a Stoic
- Epictetus - Enchiridion & Discourses
- Sun Tzu - The Art of War
- Miyamoto Musashi - The Book of Five Rings
- Mark Manson - The Subtle Art of Not Giving a F*ck
- James Clear - Atomic Habits
- Robert Greene - The 48 Laws of Power
- And many more great thinkers throughout history

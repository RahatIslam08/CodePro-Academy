import React, { useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  Trophy,
  Lightbulb,
  UserRound,
  MessageSquare,
  Send,
} from "lucide-react";
import AIChatPage from "./AiHelp";

// Main App component that holds the entire application
const StudentDashboard = () => {
  // State to manage the current view: 'dashboard' or 'ai-help'
  const [currentView, setCurrentView] = useState("dashboard");
  const userDataFromLocalStorage = localStorage.getItem("user");
  // --- MOCK DATA (from previous dashboard component) ---
  const [userData, setUserData] = useState({
    name: JSON.parse(userDataFromLocalStorage)?.name,
    enrolledCourses: [
      {
        id: 1,
        title: "Frontend Development Roadmap",
        progress: 75,
        status: "In Progress",
      },
      {
        id: 2,
        title: "UI Development",
        progress: 40,
        status: "In Progress",
      },
      {
        id: 3,
        title: "Data Science",
        progress: 12,
        status: "Completed",
      },
    ],
    achievements: [
      {
        id: 1,
        name: "First Course Completed",
        description:
          "Successfully finished your first course at Codepro Academy.",
        icon: <Trophy size={20} />,
      },
      {
        id: 2,
        name: "Advanced Learner",
        description: "Reached 50% progress on a second course.",
        icon: <Lightbulb size={20} />,
      },
    ],
  });

  // --- DASHBOARD COMPONENTS ---
  // Helper component for the progress bar
  const ProgressBar = ({ progress }) => {
    console.log("progress=======>", progress);
    return (
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div
          className="h-2.5 rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${progress}%`,
            backgroundImage: "linear-gradient(to right, #4ade80, #16a34a)",
          }}
        ></div>
      </div>
    );
  };

  // Component for displaying a single course card
  const CourseCard = ({ course }) => {
    console.log(course);
    return (
      <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 flex flex-col justify-between h-full">
        <div className="flex-grow">
          <div className="flex items-center space-x-2 mb-2 text-gray-700">
            <GraduationCap size={20} className="text-green-500" />
            <h3 className="font-semibold text-lg">{course.title}</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">{course.status}</p>
        </div>
        <div>
          <ProgressBar progress={course.progress} />
          <p className="text-sm font-medium text-gray-600 mt-2">
            {course.progress}% Complete
          </p>
        </div>
      </div>
    );
  };

  // Component for displaying a single achievement card
  const AchievementCard = ({ achievement }) => {
    console.log("achievement ======>", achievement);
    return (
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
        <div className="flex-shrink-0 bg-green-100 text-green-600 p-2 rounded-full">
          {achievement.icon}
        </div>
        <div>
          <h4 className="font-semibold text-gray-800">{achievement.name}</h4>
          <p className="text-sm text-gray-500">{achievement.description}</p>
        </div>
      </div>
    );
  };

  // The main Dashboard view component
  const DashboardView = () => {
    console.log(userData.name);
    return (
      <div className="flex-grow">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome, {userData.name}!
            </h1>
            <p className="text-gray-500 mt-1">
              Your roadmap to programming growth starts here.
            </p>
          </div>
        </header>
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">My Courses</h2>
            <a
              href="#"
              className="text-green-600 hover:underline text-sm font-medium"
            >
              View All Courses
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userData.enrolledCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              My Achievements
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {userData.achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </div>
        </section>
      </div>
    );
  };

  // --- AI HELP COMPONENTS (from previous ai-help-chat component) ---
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // This is a placeholder function; in a real app, it would be a fetch call.
  const callGeminiApi = async (prompt) => {
    // Mock API call delay
    await new Promise((resolve) =>
      setTimeout(resolve, 1000 + Math.random() * 1000)
    );
    return `This is a mock AI response for your question: "${prompt}". In a real application, I would provide a detailed answer to help you with your course.`;
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const userMessage = { text: input, sender: "user" };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInput("");
    setIsLoading(true);
    const aiResponse = await callGeminiApi(input);
    const aiMessage = { text: aiResponse, sender: "ai" };
    setMessages((prevMessages) => [...prevMessages, aiMessage]);
    setIsLoading(false);
  };

  const Message = ({ message }) => {
    console.log("Rendering message:", message);
    const isUser = message.sender === "user";
    return (
      <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
        <div
          className={`max-w-md p-4 rounded-xl ${
            isUser
              ? "bg-green-600 text-white rounded-br-none"
              : "bg-gray-200 text-gray-800 rounded-bl-none"
          }`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {typeof message.text === "string"
              ? message.text
              : JSON.stringify(message.text)}
          </p>
        </div>
      </div>
    );
  };

  // The main AI Help view component
  const AiHelpView = () => {
    return (
      <div className="flex-grow flex flex-col h-[calc(100vh-4rem)]">
        <div className="flex-grow p-6 overflow-y-auto bg-white rounded-t-2xl shadow-md border-b border-gray-100">
          <div className="flex flex-col h-full justify-end">
            {messages.map((msg, index) => (
              <Message key={index} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-4">
                <div className="max-w-md p-4 rounded-xl bg-gray-200 text-gray-800 rounded-bl-none">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
        <form
          onSubmit={handleSendMessage}
          className="p-4 border-t border-gray-200 flex space-x-2 bg-white rounded-b-2xl shadow-md"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-grow p-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
            placeholder="Ask a question about your course..."
            disabled={isLoading}
          />
          <button
            type="submit"
            className="p-3 bg-green-600 text-white rounded-full shadow-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
            disabled={isLoading}
          >
            <Send size={24} />
          </button>
        </form>
      </div>
    );
  };

  if (!JSON.parse(userDataFromLocalStorage)?.name) {
    return <p>user not logged in</p>;
  }
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 p-4 sm:p-6 lg:p-8 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 p-6 bg-white rounded-2xl shadow-lg border border-gray-100 flex flex-col flex-shrink-0 mb-4 md:mb-0 md:mr-8">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">
            CA
          </div>
          <h2 className="text-xl font-bold">Codepro Academy</h2>
        </div>
        <nav className="flex-grow">
          <ul>
            <li className="mb-4">
              <button
                onClick={() => setCurrentView("dashboard")}
                className={`flex items-center w-full space-x-3 p-3 rounded-lg ${
                  currentView === "dashboard"
                    ? "bg-green-50 text-green-700 font-medium"
                    : "text-gray-600 hover:bg-gray-100 transition-colors"
                }`}
              >
                <LayoutDashboard size={20} />
                <span>Dashboard</span>
              </button>
            </li>
            <li className="mb-4">
              <button
                onClick={() => setCurrentView("ai-help")}
                className={`flex items-center w-full space-x-3 p-3 rounded-lg ${
                  currentView === "ai-help"
                    ? "bg-green-50 text-green-700 font-medium"
                    : "text-gray-600 hover:bg-gray-100 transition-colors"
                }`}
              >
                <MessageSquare size={20} />
                <span>AI Help</span>
              </button>
            </li>
            <li className="mb-4">
              <button className="flex items-center w-full space-x-3 p-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors">
                <GraduationCap size={20} />
                <span>My Courses</span>
              </button>
            </li>
            <li className="mb-4">
              <button className="flex items-center w-full space-x-3 p-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors">
                <Trophy size={20} />
                <span>Achievements</span>
              </button>
            </li>
            <li className="mb-4">
              <button className="flex items-center w-full space-x-3 p-3 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors">
                <UserRound size={20} />
                <span>Profile</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* Main Content Area */}
      {currentView === "dashboard" && <DashboardView />}
      {currentView === "ai-help" && <AIChatPage />}
    </div>
  );
};

export default StudentDashboard;

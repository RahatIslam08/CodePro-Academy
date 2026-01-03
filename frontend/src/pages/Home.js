import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaCode, 
  FaGraduationCap, 
  FaUsers, 
  FaRocket, 
  FaBrain, 
  FaGlobe,
  FaPlay,
  FaArrowRight
} from 'react-icons/fa';

const Home = () => {
  const features = [
    {
      icon: <FaCode className="text-4xl text-primary-600" />,
      title: "Learn Programming",
      description: "Master HTML, CSS, JavaScript, Python, Java, and more with our comprehensive courses."
    },
    {
      icon: <FaGraduationCap className="text-4xl text-primary-600" />,
      title: "Expert Teachers",
      description: "Learn from industry professionals and experienced educators in the field."
    },
    {
      icon: <FaBrain className="text-4xl text-primary-600" />,
      title: "AI-Powered Help",
      description: "Get intelligent assistance and personalized learning recommendations."
    },
    {
      icon: <FaUsers className="text-4xl text-primary-600" />,
      title: "Community",
      description: "Join a community of learners and developers to grow together."
    },
    {
      icon: <FaRocket className="text-4xl text-primary-600" />,
      title: "Fast Track",
      description: "Accelerate your learning with our structured roadmap from basic to advanced."
    },
    {
      icon: <FaGlobe className="text-4xl text-primary-600" />,
      title: "Global Access",
      description: "Learn from anywhere, anytime with our responsive web platform."
    }
  ];

  const learningPaths = [
    {
      title: "Web Development",
      description: "HTML, CSS, JavaScript, React",
      color: "from-blue-500 to-cyan-500"
    },
    {
      title: "Python Programming",
      description: "Python basics, data science, automation",
      color: "from-green-500 to-emerald-500"
    },
    {
      title: "Java Development",
      description: "Java fundamentals, enterprise apps",
      color: "from-orange-500 to-red-500"
    },
    {
      title: "Machine Learning",
      description: "AI, data analysis, algorithms",
      color: "from-purple-500 to-pink-500"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-5xl md:text-6xl font-bold mb-6"
            >
              Welcome to{' '}
              <span className="text-gradient bg-gradient-to-r from-accent-400 to-yellow-400 bg-clip-text text-transparent">
                Codepro Academy
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl md:text-2xl mb-8 text-primary-100 max-w-3xl mx-auto"
            >
              Your Roadmap to Programming Growth. Learn programming languages, software development, 
              and machine learning with proper guidance from basic to mastery level.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link 
                to="/register" 
                className="btn-primary text-lg px-8 py-3 flex items-center justify-center gap-2 hover:scale-105 transition-transform"
              >
                <FaPlay />
                Get Started Free
              </Link>
              <Link 
                to="/courses" 
                className="btn-outline text-lg px-8 py-3 flex items-center justify-center gap-2 hover:scale-105 transition-transform border-white text-white hover:bg-white hover:text-primary-700"
              >
                Explore Courses
                <FaArrowRight />
              </Link>
            </motion.div>
          </div>
        </div>
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 opacity-20">
          <div className="w-20 h-20 bg-accent-400 rounded-full animate-bounce-gentle"></div>
        </div>
        <div className="absolute bottom-20 right-10 opacity-20">
          <div className="w-16 h-16 bg-primary-400 rounded-full animate-bounce-gentle" style={{ animationDelay: '1s' }}></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose Codepro Academy?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We provide a comprehensive learning experience designed to help you succeed in your programming journey.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="card hover:shadow-soft transition-all duration-300 hover:-translate-y-2"
              >
                <div className="text-center">
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Paths Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Choose Your Learning Path
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From web development to machine learning, we have structured paths for every skill level.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {learningPaths.map((path, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <div className={`bg-gradient-to-br ${path.color} p-6 rounded-xl text-white text-center h-48 flex flex-col justify-center hover:scale-105 transition-transform duration-300`}>
                  <h3 className="text-xl font-semibold mb-2">{path.title}</h3>
                  <p className="text-sm opacity-90">{path.description}</p>
                  <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <FaArrowRight className="mx-auto text-2xl" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-6">
              Ready to Start Your Programming Journey?
            </h2>
            <p className="text-xl mb-8 text-primary-100">
              Join thousands of students who have already transformed their careers with Codepro Academy.
            </p>
            <Link 
              to="/register" 
              className="btn-primary text-lg px-8 py-3 bg-white text-primary-700 hover:bg-gray-100 hover:scale-105 transition-transform inline-flex items-center gap-2"
            >
              <FaRocket />
              Start Learning Now
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;

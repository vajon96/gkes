/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth, googleProvider, signInWithPopup, signOut, db } from './firebase';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Heart, 
  QrCode, 
  LogOut, 
  LogIn, 
  CheckCircle2, 
  Phone, 
  User as UserIcon,
  CreditCard,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  LayoutDashboard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

// --- New Components ---
import { MemberForm } from './components/MemberForm';
import { MemberProfile } from './components/MemberProfile';
import { AdminPanel } from './components/AdminPanel';

// --- Types ---
interface Registration {
  id: string;
  userId: string;
  name: string;
  phone: string;
  type: 'volunteer' | 'donor';
  amount?: number;
  status: 'pending' | 'approved';
  createdAt: any;
}

// --- Components ---

const Navbar = () => {
  const { user, userProfile } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success("Successfully logged in!");
    } catch (error) {
      toast.error("Login failed. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out.");
    } catch (error) {
      toast.error("Logout failed.");
    }
  };

  const isAdmin = userProfile?.role === 'admin';

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-orange-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden border border-orange-100">
              <img 
                src="https://i.ibb.co.com/PzhQk3qP/Beauty-Plus-IMAGE-ENHANCER-1772627025020.png" 
                alt="Logo" 
                className="w-full h-full object-contain p-1"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-orange-900 leading-tight">গণরাজ একতা সংঘ</h1>
              <p className="text-[10px] text-orange-600 uppercase tracking-widest font-semibold">গনেশ পূজা ২০২৬</p>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors">Home</Link>
            <Link to="/register" className="text-sm font-medium text-gray-600 hover:text-orange-600 transition-colors">Member Registration</Link>
            {isAdmin && (
              <Link to="/admin" className="text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors flex items-center gap-1">
                <LayoutDashboard className="h-4 w-4" /> Admin
              </Link>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <Avatar className="h-8 w-8 border border-orange-200">
                  <AvatarImage src={user.photoURL || ''} />
                  <AvatarFallback>{user.displayName?.[0]}</AvatarFallback>
                </Avatar>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-gray-600">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <Button onClick={handleLogin} className="bg-orange-600 hover:bg-orange-700 text-white">
                <LogIn className="h-4 w-4 mr-2" />
                Login
              </Button>
            )}
          </div>

          <div className="md:hidden">
            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-orange-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-orange-50 rounded-md">Home</Link>
              <Link to="/register" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-orange-50 rounded-md">Member Registration</Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-medium text-orange-600 hover:bg-orange-50 rounded-md">Admin Dashboard</Link>
              )}
              {user ? (
                <Button variant="ghost" className="w-full justify-start text-red-600" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" /> Logout
                </Button>
              ) : (
                <Button className="w-full bg-orange-600" onClick={handleLogin}>
                  <LogIn className="h-4 w-4 mr-2" /> Login
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  return (
    <section id="home" className="relative py-20 overflow-hidden bg-orange-50">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-orange-400 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-yellow-400 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center"
          >
            <div className="mb-8 relative">
              <div className="w-40 h-40 md:w-56 md:h-56 bg-white rounded-full flex items-center justify-center shadow-2xl border-8 border-orange-100 overflow-hidden relative group">
                <div className="absolute inset-0 bg-gradient-to-tr from-orange-600/10 to-yellow-400/10 group-hover:opacity-0 transition-opacity"></div>
                <img 
                  src="https://i.ibb.co.com/PzhQk3qP/Beauty-Plus-IMAGE-ENHANCER-1772627025020.png" 
                  alt="Ganesh Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-full border-[12px] border-white/30 rounded-full"></div>
                </div>
              </div>
              <motion.div 
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -bottom-2 -right-2 bg-orange-600 text-white p-3 rounded-full shadow-xl border-4 border-white"
              >
                <Users className="h-6 w-6" />
              </motion.div>
            </div>

            <Badge variant="outline" className="mb-4 border-orange-300 text-orange-700 bg-orange-100/50 px-4 py-1">
              প্রথম প্রয়াসে - ২০২৬ ইং
            </Badge>
            <h1 className="text-4xl md:text-6xl font-extrabold text-orange-900 mb-6 tracking-tight">
              শ্রী শ্রী গনেশ পূজা উদযাপন পরিষদ
            </h1>
            <h2 className="text-2xl md:text-3xl font-bold text-orange-700 mb-8">
              গণরাজ একতা সংঘ
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              বি.জি.বি ক্যাম্প বনরুপ পাড়া কক্সবাজার। আমাদের এই প্রথম প্রয়াসে আপনাদের সকলের উপস্থিতি ও সহযোগিতা একান্ত কাম্য।
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-orange-200" asChild>
                <Link to="/register">Register as Member</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-orange-200 text-orange-700 hover:bg-orange-100 px-8 py-6 text-lg rounded-xl" asChild>
                <a href="#details">View Schedule</a>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const EventDetails = () => {
  const details = [
    { icon: <Calendar className="h-6 w-6" />, title: "Date", content: "২৬শে সেপ্টেম্বর, ২০২৬" },
    { icon: <MapPin className="h-6 w-6" />, title: "Location", content: "বি.জি.বি ক্যাম্প বনরুপ পাড়া, কক্সবাজার" },
    { icon: <Users className="h-6 w-6" />, title: "Organized By", content: "গণরাজ একতা সংঘ" },
  ];

  return (
    <section id="details" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Event Details</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {details.map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5 }}
              className="p-8 bg-orange-50 rounded-2xl border border-orange-100 text-center"
            >
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-orange-600 mx-auto mb-6 shadow-sm">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-600">{item.content}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Committee = () => {
  const members = [
    { role: "সভাপতি", name: "---" },
    { role: "সহ-সভাপতি", name: "---" },
    { role: "সাধারণ সম্পাদক", name: "---" },
    { role: "সহ সাধারণ সম্পাদক", name: "---" },
    { role: "সাংগঠনিক সম্পাদক", name: "---" },
    { role: "সাংগঠনিক সম্পাদক", name: "---" },
    { role: "অর্থ সম্পাদক", name: "---" },
    { role: "সহ অর্থ সম্পাদক", name: "---" },
    { role: "প্রচার সম্পাদক", name: "---" },
    { role: "সহ প্রচার সম্পাদক", name: "---" },
    { role: "মণ্ডপ পরিচালক", name: "---" },
  ];

  return (
    <section id="committee" className="py-20 bg-orange-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">উদযাপন পরিষদ ২০২৬</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto rounded-full"></div>
          <p className="mt-4 text-gray-600">গণরাজ একতা সংঘ - বি.জি.বি ক্যাম্প বনরুপ পাড়া</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((member, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-white p-6 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-4">
                <Users className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-semibold text-orange-600 uppercase tracking-wider mb-1">{member.role}</h4>
              <p className="text-lg font-bold text-gray-900">{member.name}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-orange-950 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden">
              <img 
                src="https://i.ibb.co.com/PzhQk3qP/Beauty-Plus-IMAGE-ENHANCER-1772627025020.png" 
                alt="Logo" 
                className="w-full h-full object-contain p-1"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h3 className="text-xl font-bold">গণরাজ একতা সংঘ</h3>
              <p className="text-xs text-orange-400">বি.জি.বি ক্যাম্প বনরুপ পাড়া কক্সবাজার</p>
            </div>
          </div>
          
          <div className="text-center md:text-right">
            <p className="text-sm text-orange-200 mb-2">© ২০২৬ শ্রী শ্রী গনেশ পূজা উদযাপন পরিষদ</p>
            <p className="text-[10px] text-orange-500 uppercase tracking-widest">Designed for the 1st Celebration</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

const Home = () => (
  <>
    <Hero />
    <EventDetails />
    <Committee />
  </>
);

const RegisterPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleComplete = (keyword: string) => {
    navigate(`/member/${keyword}`);
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <Users className="h-16 w-16 text-orange-200 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
        <p className="text-gray-600 mb-8">Please login with Google to register as a member and get your dynamic profile page.</p>
        <Button onClick={() => signInWithPopup(auth, googleProvider)} className="bg-orange-600 hover:bg-orange-700">
          <LogIn className="h-4 w-4 mr-2" /> Login with Google
        </Button>
      </div>
    );
  }

  return (
    <div className="py-12 bg-orange-50/30 min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MemberForm onComplete={handleComplete} />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-white font-sans selection:bg-orange-100 selection:text-orange-900">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/member/:keyword" element={<MemberProfile />} />
                <Route path="/admin" element={<AdminPanel />} />
              </Routes>
            </main>
            <Footer />
            <Toaster position="top-center" />
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}


import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ChatPage } from './pages/ChatPage';
import { FlightStatusPage } from './pages/FlightStatusPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { RegisterPage } from './pages/RegisterPage';
import { BaggageCalculatorPage } from './pages/BaggageCalculatorPage';
import { BookingPage } from './pages/BookingPage';
import { ExplorePage } from './pages/ExplorePage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Layout>
                <HomePage />
              </Layout>
            }
          />
          <Route
            path="/chat"
            element={
              <Layout hideFooter>
                <ChatPage />
              </Layout>
            }
          />
          <Route
            path="/flight-status"
            element={
              <Layout>
                <FlightStatusPage />
              </Layout>
            }
          />
          <Route
            path="/knowledge"
            element={
              <Layout>
                <KnowledgePage />
              </Layout>
            }
          />
          <Route
            path="/register"
            element={
              <Layout>
                <RegisterPage />
              </Layout>
            }
          />
          <Route
            path="/baggage-calculator"
            element={
              <Layout>
                <BaggageCalculatorPage />
              </Layout>
            }
          />
          <Route
            path="/booking"
            element={
              <Layout>
                <BookingPage />
              </Layout>
            }
          />
          <Route
            path="/explore"
            element={
              <Layout>
                <ExplorePage />
              </Layout>
            }
          />
          <Route
            path="/contact"
            element={
              <Layout>
                <ContactPage />
              </Layout>
            }
          />
          <Route
            path="*"
            element={
              <Layout>
                <NotFoundPage />
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

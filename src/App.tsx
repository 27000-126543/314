import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import AppLayout from "@/components/layout/AppLayout";
import Home from "@/pages/Home";
import ContentDetail from "@/pages/ContentDetail";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Profile from "@/pages/Profile";
import Search from "@/pages/Search";
import CreatorCenter from "@/pages/CreatorCenter";
import CreatorUpload from "@/pages/CreatorUpload";
import CreatorColumns from "@/pages/CreatorColumns";
import CreatorAnalytics from "@/pages/CreatorAnalytics";
import CreatorCopyright from "@/pages/CreatorCopyright";
import Earnings from "@/pages/Earnings";
import EarningsWithdraw from "@/pages/EarningsWithdraw";
import ReviewCenter from "@/pages/ReviewCenter";
import AdminDashboard from "@/pages/AdminDashboard";
import { useAuthStore } from "@/stores/authStore";
import { useInteractionStore } from "@/stores/interactionStore";

function AuthSync() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const setCurrentUser = useInteractionStore((s) => s.setCurrentUser);
  useEffect(() => {
    setCurrentUser(currentUser?.id ?? null);
  }, [currentUser?.id, setCurrentUser]);
  return null;
}

export default function App() {
  return (
    <Router>
      <AuthSync />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/content/:contentId" element={<ContentDetail />} />
          <Route path="/search" element={<Search />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/creator" element={<CreatorCenter />} />
          <Route path="/creator/upload" element={<CreatorUpload />} />
          <Route path="/creator/columns" element={<CreatorColumns />} />
          <Route path="/creator/analytics" element={<CreatorAnalytics />} />
          <Route path="/creator/copyright" element={<CreatorCopyright />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/earnings/withdraw" element={<EarningsWithdraw />} />
          <Route path="/review" element={<ReviewCenter />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </Router>
  );
}

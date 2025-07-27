import React from "react";
import { useAuth } from "@/contexts/AuthContext";

const IndexPage = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  if (!user) {
    window.location.href = "/login";
    return null;
  }
  return <div>Selamat datang, {user.name}!</div>;
};

export default IndexPage;

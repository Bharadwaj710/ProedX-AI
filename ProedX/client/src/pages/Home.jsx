import React from "react";
import { useNavigate } from "react-router-dom";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import Showcase from "../components/landing/Showcase";
import AITechnology from "../components/landing/AITechnology";
import CTA from "../components/landing/CTA";
import Footer from "../components/landing/Footer";

const LandingPage = () => {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Hero handleNavigation={handleNavigation} />
      <div className="border-t border-slate-200">
        <Features />
      </div>
      <div className="border-t border-slate-200">
        <HowItWorks />
      </div>
      <div className="border-t border-slate-200">
        <Showcase />
      </div>
      <div className="border-t border-slate-200">
        <AITechnology />
      </div>
      <div className="border-t border-slate-200">
        <CTA handleNavigation={handleNavigation} />
      </div>
      <Footer />
    </div>
  );
};

export default LandingPage;

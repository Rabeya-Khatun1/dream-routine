"use client"
import React, { useState } from 'react';
import { signIn } from "next-auth/react";

export default function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [isOpen, setIsOpen] = useState(true); // লগইন ফর্ম খোলা নাকি বন্ধ
  const [isPulling, setIsPulling] = useState(false); // দড়ি টানার অ্যানিমেশন

  const handleLogin = async (e: any) => {
    e.preventDefault();

    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    if (res?.ok) {
      alert("Login success 🎉");
    } else {
      alert("Login failed ❌");
    }
  };

  // দড়িতে ক্লিক বা টান দিলে এই ফাংশন রান হবে
  const handlePullSwitch = () => {
    setIsPulling(true);
    setIsOpen(!isOpen);
    
    // দড়ি টানার ঝটকা ইফেক্ট শেষ হলে স্টেট রিসেট হবে
    setTimeout(() => {
      setIsPulling(false);
    }, 150);
  };

  return (
    <div className="relative flex items-center justify-center min-h-[450px] w-full max-w-4xl mx-auto p-8 bg-[#1a1a1a] rounded-3xl overflow-hidden shadow-2xl select-none">
      
      {/* বাম পাশের ল্যাম্প সেকশন */}
      <div className="relative flex flex-col items-center justify-center w-1/2 h-full min-h-[350px]">
        
        {/* ল্যাম্পের শেড (আলোর গ্লো ইফেক্ট) */}
        <div 
          className={`w-48 h-24 rounded-t-full transition-all duration-500 ease-in-out ${
            isOpen 
              ? "bg-white shadow-[0_0_60px_20px_rgba(253,224,71,0.6)]" 
              : "bg-gray-600 shadow-none"
          }`}
        />
        
        {/* ল্যাম্পের স্ট্যান্ড */}
        <div className="w-3 h-44 bg-gray-300 relative">
          
          {/* ইন্টারেক্টিভ সুইচ/দড়ি */}
          <div 
            onClick={handlePullSwitch}
            className="absolute left-6 top-0 flex flex-col items-center cursor-pointer group"
          >
            {/* দড়ির সুতো */}
            <div 
              className={`w-[2px] bg-gray-400 transition-all duration-150 origin-top ${
                isPulling ? "h-28" : "h-24 group-hover:h-26"
              }`} 
            />
            {/* দড়ির নিচের গোল বল */}
            <div className="w-4 h-4 bg-amber-600 rounded-full border border-amber-700 shadow-md transform -translate-y-1 active:scale-95" />
          </div>

        </div>
        
        {/* ল্যাম্পের বেস */}
        <div className="w-28 h-3 bg-gray-300 rounded-full" />
      </div>

      {/* ডান পাশের গ্লাস-মরফিজম লগইন ফর্ম */}
      <div 
        className={`w-1/2 transition-all duration-500 ease-in-out transform ${
          isOpen 
            ? "opacity-100 translate-x-0 scale-100" 
            : "opacity-0 translate-x-10 scale-95 pointer-events-none"
        }`}
      >
        <div className="bg-white/10 backdrop-blur-md border border-white/10 p-8 rounded-2xl shadow-xl w-full max-w-md">
          <h2 className="text-white text-3xl font-semibold mb-6 text-center tracking-wide">Welcome</h2>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Email</label>
              <input 
                type="email"
                placeholder="Enter email" 
                className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-amber-400 transition-colors"
                onChange={(e) => setForm({ ...form, email: e.target.value })} 
              />
            </div>
            
            <div>
              <label className="text-gray-400 text-xs block mb-1">Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-amber-400 transition-colors"
                onChange={(e) => setForm({ ...form, password: e.target.value })} 
              />
            </div>

            <button 
              type="submit" 
              className="w-full mt-4 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-500 text-gray-900 font-medium py-3 rounded-xl transition-all duration-300 shadow-[0_4px_20px_rgba(251,191,36,0.3)] active:scale-[0.98]"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
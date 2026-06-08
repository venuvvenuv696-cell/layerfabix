import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Mail, Lock, Loader2, AlertCircle, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface AuthFormProps {
  onSuccess: () => void;
  onToggleMode: () => void;
  mode: 'signin' | 'signup';
}

export default function AuthForm({ onSuccess, onToggleMode, mode }: AuthFormProps) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: ''
  });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      const msg = 'Database connection error. Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured in Settings.';
      setError(msg);
      toast.error(msg);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
        if (formData.password.length < 6) {
          throw new Error('Password must be at least 6 characters');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName,
            }
          }
        });

        if (signUpError) throw signUpError;

        if (data.user) {
          if (data.session) {
            toast.success('Registration successful! Welcome.');
            onSuccess();
          } else {
            toast.success('Account created! Please check your email and then log in.');
            onToggleMode();
          }
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (signInError) throw signInError;
        
        if (data.session) {
          toast.success('✅ Welcome Back!', {
            description: 'You are now securely logged in',
            duration: 3000
          });
          onSuccess();
        }
      }
    } catch (err: any) {
      console.warn('Auth Error:', err?.message || String(err));
      const message = err.message || 'Authentication failed';
      const isAlreadyRegistered = message.toLowerCase().includes('already registered') || 
                                  message.toLowerCase().includes('already in use') || 
                                  message.toLowerCase().includes('email_exists');
      
      if (mode === 'signup' && isAlreadyRegistered) {
        const friendlyMessage = "This email is already registered. Auto-shifting to login mode...";
        setError(friendlyMessage);
        toast.info(friendlyMessage);
        setTimeout(() => {
          onToggleMode();
          setError(null);
        }, 1500);
      } else {
        setError(message);
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Auth Toggle Buttons */}
      <div className="flex p-1 bg-gray-100 rounded-2xl mb-8">
        <button
          type="button"
          onClick={() => mode !== 'signup' && onToggleMode()}
          className={cn(
            "flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all",
            mode === 'signup' 
              ? "bg-white text-black shadow-sm" 
              : "text-gray-500 hover:text-black"
          )}
        >
          Register
        </button>
        <button
          type="button"
          onClick={() => mode !== 'signin' && onToggleMode()}
          className={cn(
            "flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all",
            mode === 'signin' 
              ? "bg-white text-black shadow-sm" 
              : "text-gray-500 hover:text-black"
          )}
        >
          Login
        </button>
      </div>

      <div className="mb-8">
        <h2 className="text-4xl font-black tracking-tighter text-gray-900 uppercase italic">
          {mode === 'signin' ? 'Access Portal' : 'Register Identity'}
        </h2>
        {mode === 'signup' && (
          <p className="inline-block px-3 py-1 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-full mt-3">
            New user? Please register first
          </p>
        )}
        <p className="text-gray-500 font-medium italic mt-2">
          {mode === 'signin' 
            ? 'Connect to the precision engineering network.' 
            : 'Initialize your professional procurement profile.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {mode === 'signup' && (
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Full Designation Name</label>
            <input
              type="text"
              required
              placeholder="e.g. John Engineering"
              className="w-full px-5 py-4 bg-gray-50 border border-gray-100 focus:bg-white focus:border-black rounded-2xl outline-none font-medium transition-all"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            />
          </div>
        )}

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Email Communication Protocol</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              required
              placeholder="engineer@domain.com"
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 focus:bg-white focus:border-black rounded-2xl outline-none font-medium transition-all"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Security Key Phrase</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="••••••••"
              className="w-full pl-12 pr-12 py-4 bg-gray-50 border border-gray-100 focus:bg-white focus:border-black rounded-2xl outline-none font-medium transition-all"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mode === 'signup' && (
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Confirm Security Key</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              className="w-full px-5 py-4 bg-gray-50 border border-gray-100 focus:bg-white focus:border-black rounded-2xl outline-none font-medium transition-all"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            />
          </div>
        )}

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-center gap-3 text-red-600 text-[10px] font-black uppercase italic"
          >
            <AlertCircle className="w-4 h-4" />
            {error}
          </motion.div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-5 bg-black text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] hover:bg-gray-800 transition-all active:scale-95 shadow-2xl shadow-black/10 flex items-center justify-center gap-3"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              {mode === 'signin' ? 'Sync Profile' : 'Initialize Account'}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button
          onClick={onToggleMode}
          className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
        >
          {mode === 'signin' ? (
            <>New to the network? <span className="text-black underline underline-offset-4 ml-1">Register Now</span></>
          ) : (
            <>Already have an account? <span className="text-black underline underline-offset-4 ml-1">Login here</span></>
          )}
        </button>
      </div>
    </div>
  );
}

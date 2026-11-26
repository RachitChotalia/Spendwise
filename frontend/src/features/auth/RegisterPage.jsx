import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './useAuth';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { WalletCards } from 'lucide-react';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register({ fullName: name, email, password });
      toast.success('Account created successfully');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f9fc] p-4">
      <div className="w-full max-w-[400px]">
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-[#000000] flex items-center justify-center shadow-sm">
              <WalletCards className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#000000]">SpendWise</span>
          </div>
        </div>
        
        <div className="halo-card p-8">
          <h1 className="text-2xl font-bold text-[#000000] mb-1">Create your account</h1>
          <p className="text-sm text-[rgba(0,0,0,0.7)] mb-6">Enter your details to get started with SpendWise.</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium text-[#000000]">Full Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-white rounded-[6px] border-[#E5E5E5] h-10 shadow-sm focus-visible:ring-[#000000] text-[#000000]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-[#000000]">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white rounded-[6px] border-[#E5E5E5] h-10 shadow-sm focus-visible:ring-[#000000] text-[#000000]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-[#000000]">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white rounded-[6px] border-[#E5E5E5] h-10 shadow-sm focus-visible:ring-[#000000] text-[#000000]"
              />
            </div>
            
            <button type="submit" className="w-full halo-button h-10 mt-2" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>
        
        <div className="mt-6 text-center text-sm text-[rgba(0,0,0,0.7)]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#000000] font-medium hover:text-[#000000] transition-colors">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

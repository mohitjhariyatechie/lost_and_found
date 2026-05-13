import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Field } from '../components/Field.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

const schema = z.object({
  rollNumber: z.string().min(2),
  password: z.string().min(8)
});

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      rollNumber: '',
      password: ''
    }
  });

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      setError('root', { message: error.message });
    }
  };

  return (
    <AuthLayout
      eyebrow="Login"
      title="Welcome back"
      description="Sign in with your roll number and password to continue inside the khojAI workspace."
      footer={
        <p className="text-sm text-muted">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-primary">
            Register here
          </Link>
        </p>
      }
    >
      <form className="space-y-5 animate-fade-up" onSubmit={handleSubmit(onSubmit)}>
        <Field label="Roll Number" error={errors.rollNumber?.message}>
          <input className="field" placeholder="Enter your roll number" {...register('rollNumber')} />
        </Field>

        <Field label="Password" hint={showPassword ? 'Visible' : 'Hidden'} error={errors.password?.message}>
          <div className="relative">
            <input
              className="field pr-24"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              {...register('password')}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary transition hover:bg-primary/10"
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </Field>

        {errors.root ? (
          <div className="rounded-2xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
            {errors.root.message}
          </div>
        ) : null}

        <button className="btn-primary w-full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  );
};

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '../components/AuthLayout.jsx';
import { Field } from '../components/Field.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

const schema = z.object({
  fullName: z.string().min(2),
  rollNumber: z.string().min(2),
  branch: z.string().min(2),
  year: z.coerce.number().min(1).max(4),
  email: z.string().email(),
  phoneNumber: z.string().min(10),
  password: z.string().min(8)
});

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      rollNumber: '',
      branch: '',
      year: 1,
      email: '',
      phoneNumber: '',
      password: ''
    }
  });

  const onSubmit = async (values) => {
    try {
      await registerUser(values);
      navigate('/login');
    } catch (error) {
      setError('root', { message: error.message });
    }
  };

  return (
    <AuthLayout
      eyebrow="Register"
      title="Create your account"
      description="Set up your campus access and start using khojAI for AI-assisted lost and found recovery."
      footer={
        <p className="text-sm text-muted">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-primary">
            Sign in
          </Link>
        </p>
      }
    >
      <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
        <Field label="Full Name" error={errors.fullName?.message}>
          <input className="field" placeholder="Your full name" {...register('fullName')} />
        </Field>
        <Field label="Roll Number" error={errors.rollNumber?.message}>
          <input className="field" placeholder="Institution roll number" {...register('rollNumber')} />
        </Field>
        <Field label="Branch" error={errors.branch?.message}>
          <input className="field" placeholder="Department or branch" {...register('branch')} />
        </Field>
        <Field label="Year" error={errors.year?.message}>
          <input className="field" type="number" min="1" max="4" {...register('year', { valueAsNumber: true })} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className="field" type="email" placeholder="name@example.com" {...register('email')} />
        </Field>
        <Field label="Phone Number" error={errors.phoneNumber?.message}>
          <input className="field" placeholder="Contact number" {...register('phoneNumber')} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Password" hint={showPassword ? 'Visible' : 'Hidden'} error={errors.password?.message}>
            <div className="relative">
              <input
                className="field pr-24"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a secure password"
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
        </div>

        {errors.root ? (
          <div className="md:col-span-2 rounded-2xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
            {errors.root.message}
          </div>
        ) : null}

        <div className="md:col-span-2">
          <button className="btn-primary w-full sm:w-auto" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

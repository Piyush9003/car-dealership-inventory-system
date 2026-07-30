import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register, authError } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = await register(name, email, password);
    setSubmitting(false);
    if (ok) navigate('/');
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6">
      <h1 className="mb-1 text-3xl text-showroom">Create an account</h1>
      <p className="mb-6 text-sm text-showroom/60">Register to browse and purchase vehicles.</p>

      {authError && (
        <p className="mb-4 rounded bg-racing/10 px-3 py-2 text-sm text-racing">{authError}</p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="text-xs uppercase tracking-wide text-showroom/60">
          Full name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded border border-line bg-panel px-3 py-2 text-sm text-showroom"
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-showroom/60">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-line bg-panel px-3 py-2 text-sm text-showroom"
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-showroom/60">
          Password
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border border-line bg-panel px-3 py-2 text-sm text-showroom"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded bg-racing py-2 font-display text-sm uppercase tracking-wide text-showroom hover:bg-racing-dark disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Register'}
        </button>
      </form>

      <p className="mt-6 text-sm text-showroom/60">
        Already have an account?{' '}
        <Link to="/login" className="text-steel hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import {
  FiArrowRight,
  FiCpu,
  FiKey,
  FiLock,
  FiMail,
  FiMoon,
  FiPhone,
  FiShield,
  FiStar,
  FiSun,
  FiUser,
  FiZap,
} from 'react-icons/fi';
import { imgurl, callApi, apibaseurl } from './lib';
import './App.css';

import ProgressBar from './components/ProgressBar.jsx';

const rolesList = [
  { role: 1, rolename: 'Participant' },
  { role: 2, rolename: 'Event Organizer' },
  { role: 3, rolename: 'Admin' },
];

const availableInterests = ['Technology', 'Sports', 'Music', 'Education', 'Business'];

const viewCopy = {
  signin: {
    eyebrow: 'Secure access node',
    title: 'Enter the event operating system',
    description: 'AI-assisted calendars, live event operations, and intelligent scheduling in one dark command center.',
    button: 'Sign In',
  },
  signup: {
    eyebrow: 'Create identity',
    title: 'Build your scheduling profile',
    description: 'Tune interests, permissions, and event intelligence so recommendations feel personal from day one.',
    button: 'Create Account',
  },
  forgot: {
    eyebrow: 'Recovery protocol',
    title: 'Recover your access',
    description: 'We will send a secure reset token to your registered email address.',
    button: 'Send Reset Token',
  },
  reset: {
    eyebrow: 'Credential refresh',
    title: 'Set a new password',
    description: 'Paste the token from your email and create a fresh secure password.',
    button: 'Change Password',
  },
};

const AuthField = ({ label, icon, error, children }) => (
  <label className={`auth-field ${error ? 'is-error' : ''}`}>
    <span className="auth-field-label">{label}</span>
    <span className="auth-field-control">
      {createElement(icon, { 'aria-hidden': true })}
      {children}
    </span>
  </label>
);

const App = () => {
  const [viewMode, setViewMode] = useState('signin');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isProgress, setIsProgress] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });
  const [errorFields, setErrorFields] = useState({});

  const emailInputRef = useRef();

  const [signupData, setSignupData] = useState({
    fullname: '',
    phone: '',
    email: '',
    password: '',
    retypepassword: '',
    role: '',
    interests: [],
  });

  const [signinData, setSigninData] = useState({
    username: '',
    password: '',
  });

  const [forgotEmail, setForgotEmail] = useState('');
  const [resetData, setResetData] = useState({
    token: '',
    password: '',
    retypepassword: '',
  });

  const activeCopy = viewCopy[viewMode];
  const telemetry = useMemo(
    () => [
      { label: 'Availability', value: '99.98%', tone: 'cyan' },
      { label: 'AI matches', value: '1.8k', tone: 'purple' },
      { label: 'Latency', value: '24ms', tone: 'lime' },
    ],
    []
  );

  useEffect(() => {
    if (viewMode === 'signin' || viewMode === 'forgot') {
      setTimeout(() => {
        emailInputRef.current?.focus();
      }, 100);
    }
  }, [viewMode]);

  const handleSwitchView = (mode) => {
    setViewMode(mode);
    setStatusMessage({ text: '', type: '' });
    setErrorFields({});
    setSigninData({ username: '', password: '' });
    setSignupData({ fullname: '', phone: '', email: '', password: '', retypepassword: '', role: '', interests: [] });
    setForgotEmail('');
    setResetData({ token: '', password: '', retypepassword: '' });
  };

  const handleSigninInput = (e) => {
    const { name, value } = e.target;
    setSigninData((prev) => ({
      ...prev,
      [name]: name === 'role' ? Number(value) : value,
    }));
    setErrorFields((prev) => ({ ...prev, [name]: false }));
  };

  const handleSignupInput = (e) => {
    const { name, value } = e.target;
    setSignupData((prev) => ({
      ...prev,
      [name]: name === 'role' ? Number(value) : value,
    }));
    setErrorFields((prev) => ({ ...prev, [name]: false }));
  };

  const handleInterestToggle = (interest) => {
    setSignupData((prev) => {
      const updated = prev.interests.includes(interest)
        ? prev.interests.filter((item) => item !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests: updated };
    });
  };

  const validateSignin = () => {
    const errors = {};
    if (!signinData.username) errors.username = true;
    if (!signinData.password) errors.password = true;
    setErrorFields(errors);
    return Object.keys(errors).length > 0;
  };

  const validateSignup = () => {
    const errors = {};
    if (!signupData.fullname.trim()) errors.fullname = true;
    if (!/^[0-9]{10}$/.test(signupData.phone)) errors.phone = true;
    if (!/\S+@\S+\.\S+/.test(signupData.email)) errors.email = true;
    if (!signupData.password) errors.password = true;
    if (!signupData.retypepassword || signupData.password !== signupData.retypepassword) errors.retypepassword = true;
    setErrorFields(errors);
    return Object.keys(errors).length > 0;
  };

  const handleSignIn = () => {
    if (validateSignin()) {
      setStatusMessage({ text: 'Please fill in all required fields.', type: 'error' });
      return;
    }
    setIsProgress(true);
    setStatusMessage({ text: '', type: '' });

    callApi('POST', apibaseurl + '/authservice/signin', signinData, null, (res) => {
      setIsProgress(false);
      if (res.code === 200) {
        if (res.jwt) {
          localStorage.setItem('token', res.jwt);
          try {
            const payload = JSON.parse(atob(res.jwt.split('.')[1]));
            localStorage.setItem('role', String(payload.role ?? 1));
          } catch {
            localStorage.setItem('role', '1');
          }
          window.location.replace('/home');
        } else {
          setStatusMessage({ text: 'Authentication token missing.', type: 'error' });
        }
      } else {
        setStatusMessage({ text: res.message || 'Login failed.', type: 'error' });
      }
    });
  };

  const handleSignUp = () => {
    if (validateSignup()) {
      setStatusMessage({ text: 'Please enter correct details in the required fields.', type: 'error' });
      return;
    }
    setIsProgress(true);
    setStatusMessage({ text: '', type: '' });

    callApi('POST', apibaseurl + '/authservice/signup', signupData, null, (res) => {
      setIsProgress(false);
      if (res.code === 200) {
        setStatusMessage({ text: res.message || 'Account created successfully. You can sign in now.', type: 'success' });
        setSignupData({ fullname: '', phone: '', email: '', password: '', retypepassword: '', role: '', interests: [] });
      } else {
        setStatusMessage({ text: res.message || 'Sign up failed.', type: 'error' });
      }
    });
  };

  const handleForgotPassword = () => {
    if (!forgotEmail || !/\S+@\S+\.\S+/.test(forgotEmail)) {
      setErrorFields({ forgotEmail: true });
      setStatusMessage({ text: 'Please enter a valid email address.', type: 'error' });
      return;
    }
    setIsProgress(true);
    setStatusMessage({ text: '', type: '' });
    setErrorFields({});

    callApi('POST', apibaseurl + '/authservice/forgot-password', { email: forgotEmail }, null, (res) => {
      setIsProgress(false);
      if (res.code === 200) {
        setStatusMessage({ text: res.message || 'Verification token sent.', type: 'success' });
        setTimeout(() => {
          setViewMode('reset');
        }, 2000);
      } else {
        setStatusMessage({ text: res.message || 'Failed to send token.', type: 'error' });
      }
    });
  };

  const handleResetPassword = () => {
    const errors = {};
    if (!resetData.token.trim()) errors.token = true;
    if (!resetData.password) errors.password = true;
    if (!resetData.retypepassword || resetData.password !== resetData.retypepassword) errors.retypepassword = true;

    if (Object.keys(errors).length > 0) {
      setErrorFields(errors);
      setStatusMessage({ text: 'Please correct the fields.', type: 'error' });
      return;
    }

    setIsProgress(true);
    setStatusMessage({ text: '', type: '' });
    setErrorFields({});

    callApi('POST', apibaseurl + '/authservice/reset-password', { token: resetData.token.trim(), password: resetData.password }, null, (res) => {
      setIsProgress(false);
      if (res.code === 200) {
        setStatusMessage({ text: res.message || 'Password reset successfully.', type: 'success' });
        setTimeout(() => {
          handleSwitchView('signin');
        }, 2000);
      } else {
        setStatusMessage({ text: res.message || 'Failed to reset password.', type: 'error' });
      }
    });
  };

  const submitCurrentView = () => {
    if (viewMode === 'signin') handleSignIn();
    if (viewMode === 'signup') handleSignUp();
    if (viewMode === 'forgot') handleForgotPassword();
    if (viewMode === 'reset') handleResetPassword();
  };

  return (
    <div className={`auth-shell ${isDarkMode ? 'theme-deep' : 'theme-midnight'}`}>
      <div className="auth-noise" aria-hidden="true" />
      <div className="auth-mesh" aria-hidden="true" />
      <div className="auth-particles" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <span key={index} style={{ '--i': index }} />
        ))}
      </div>

      <button
        className="auth-theme-toggle"
        type="button"
        onClick={() => setIsDarkMode((prev) => !prev)}
        aria-label="Toggle depth theme"
      >
        {isDarkMode ? <FiMoon /> : <FiSun />}
      </button>

      <main className="auth-stage">
        <section className="auth-hero-panel">
          <div className="auth-brand">
            <img src={imgurl + 'logo.png'} alt="Event Hub" />
            <div>
              <span>Event Hub OS</span>
              <strong>AI Calendar Intelligence</strong>
            </div>
          </div>

          <div className="auth-hero-copy">
            <span className="auth-kicker"><FiStar /> 2026 scheduling control plane</span>
            <h1>Plan, discover, and operate events at machine speed.</h1>
            <p>
              A neon-dark workspace for calendar orchestration, live event telemetry, smart recommendations, and team scheduling flows.
            </p>
          </div>

          <div className="auth-orbit-card">
            <div className="auth-orbit-topline">
              <span><FiCpu /> AI scheduler</span>
              <strong>Live</strong>
            </div>
            <div className="auth-signal-map">
              <span className="signal-node node-a" />
              <span className="signal-node node-b" />
              <span className="signal-node node-c" />
              {/* It's my own project 2500030716 */}
              <span className="signal-path path-a" />     
              <span className="signal-path path-b" />
            </div>
            <p>Smart slot found: Thursday 10:30, 92% attendance likelihood, zero room conflicts.</p>
          </div>

          <div className="auth-telemetry-grid">
            {telemetry.map((item) => (
              <div className={`auth-telemetry-card tone-${item.tone}`} key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-card-glow" aria-hidden="true" />
          <div className="auth-card-header">
            <span className="auth-eyebrow">{activeCopy.eyebrow}</span>
            <h2 id="auth-title">{activeCopy.title}</h2>
            <p>{activeCopy.description}</p>
          </div>

          <div className="auth-view-switch" aria-label="Authentication views">
            <button type="button" className={viewMode === 'signin' ? 'active' : ''} onClick={() => handleSwitchView('signin')}>
              Login
            </button>
            <button type="button" className={viewMode === 'signup' ? 'active' : ''} onClick={() => handleSwitchView('signup')}>
              Signup
            </button>
          </div>

          {statusMessage.text && (
            <div className={`auth-message ${statusMessage.type}`} role="status">
              {statusMessage.text}
            </div>
          )}

          <div className="auth-form">
            {viewMode === 'signin' && (
              <>
                <AuthField label="Email Address" icon={FiMail} error={errorFields.username}>
                  <input
                    type="email"
                    ref={emailInputRef}
                    placeholder="name@domain.com"
                    name="username"
                    value={signinData.username}
                    onChange={handleSigninInput}
                    autoComplete="email"
                  />
                </AuthField>

                <AuthField label="Password" icon={FiLock} error={errorFields.password}>
                  <input
                    type="password"
                    placeholder="Enter password"
                    name="password"
                    value={signinData.password}
                    onChange={handleSigninInput}
                    autoComplete="current-password"
                  />
                </AuthField>

                <button className="auth-inline-link" type="button" onClick={() => handleSwitchView('forgot')}>
                  Forgot password?
                </button>
              </>
            )}

            {viewMode === 'signup' && (
              <>
                <AuthField label="Full Name" icon={FiUser} error={errorFields.fullname}>
                  <input
                    type="text"
                    placeholder="Alex Morgan"
                    name="fullname"
                    value={signupData.fullname}
                    onChange={handleSignupInput}
                    autoComplete="name"
                  />
                </AuthField>

                <AuthField label="Mobile Number" icon={FiPhone} error={errorFields.phone}>
                  <input
                    type="tel"
                    placeholder="10 digit number"
                    name="phone"
                    value={signupData.phone}
                    onChange={handleSignupInput}
                    autoComplete="tel"
                  />
                </AuthField>

                <AuthField label="Email Address" icon={FiMail} error={errorFields.email}>
                  <input
                    type="email"
                    placeholder="name@domain.com"
                    name="email"
                    value={signupData.email}
                    onChange={handleSignupInput}
                    autoComplete="email"
                  />
                </AuthField>

                <div className="auth-form-grid">
                  <AuthField label="Password" icon={FiLock} error={errorFields.password}>
                    <input
                      type="password"
                      placeholder="Choose password"
                      name="password"
                      value={signupData.password}
                      onChange={handleSignupInput}
                      autoComplete="new-password"
                    />
                  </AuthField>

                  <AuthField label="Confirm" icon={FiKey} error={errorFields.retypepassword}>
                    <input
                      type="password"
                      placeholder="Repeat password"
                      name="retypepassword"
                      value={signupData.retypepassword}
                      onChange={handleSignupInput}
                      autoComplete="new-password"
                    />
                  </AuthField>
                </div>

                <div className="auth-interest-panel">
                  <span>Interest graph</span>
                  <div>
                    {availableInterests.map((interest) => {
                      const isSelected = signupData.interests.includes(interest);
                      return (
                        <button
                          type="button"
                          key={interest}
                          className={isSelected ? 'selected' : ''}
                          onClick={() => handleInterestToggle(interest)}
                        >
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {viewMode === 'forgot' && (
              <AuthField label="Email Address" icon={FiMail} error={errorFields.forgotEmail}>
                <input
                  type="email"
                  ref={emailInputRef}
                  placeholder="name@domain.com"
                  value={forgotEmail}
                  onChange={(e) => {
                    setForgotEmail(e.target.value);
                    setErrorFields((prev) => ({ ...prev, forgotEmail: false }));
                  }}
                  autoComplete="email"
                />
              </AuthField>
            )}

            {viewMode === 'reset' && (
              <>
                <AuthField label="Reset Token" icon={FiKey} error={errorFields.token}>
                  <input
                    type="text"
                    placeholder="Paste token"
                    value={resetData.token}
                    onChange={(e) => {
                      setResetData((prev) => ({ ...prev, token: e.target.value }));
                      setErrorFields((prev) => ({ ...prev, token: false }));
                    }}
                  />
                </AuthField>

                <AuthField label="New Password" icon={FiLock} error={errorFields.password}>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={resetData.password}
                    onChange={(e) => {
                      setResetData((prev) => ({ ...prev, password: e.target.value }));
                      setErrorFields((prev) => ({ ...prev, password: false }));
                    }}
                    autoComplete="new-password"
                  />
                </AuthField>

                <AuthField label="Confirm Password" icon={FiShield} error={errorFields.retypepassword}>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={resetData.retypepassword}
                    onChange={(e) => {
                      setResetData((prev) => ({ ...prev, retypepassword: e.target.value }));
                      setErrorFields((prev) => ({ ...prev, retypepassword: false }));
                    }}
                    autoComplete="new-password"
                  />
                </AuthField>
              </>
            )}
          </div>

          <button className="auth-primary-action" type="button" disabled={isProgress} onClick={submitCurrentView}>
            <span>{activeCopy.button}</span>
            <FiArrowRight />
          </button>

          <div className="auth-card-footer">
            {viewMode === 'signin' && (
              <span>
                New here? <button type="button" onClick={() => handleSwitchView('signup')}>Create an account</button>
              </span>
            )}
            {viewMode === 'signup' && (
              <span>
                Already onboarded? <button type="button" onClick={() => handleSwitchView('signin')}>Sign in</button>
              </span>
            )}
            {(viewMode === 'forgot' || viewMode === 'reset') && (
              <span>
                Return to <button type="button" onClick={() => handleSwitchView('signin')}>login</button>
              </span>
            )}
          </div>

          <div className="auth-security-strip">
            <span><FiZap /> Real-time conflict checks</span>
            <span><FiShield /> Secure role access</span>
          </div>
        </section>
      </main>

      <ProgressBar isProgress={isProgress} />
    </div>
  );
};

export default App;
